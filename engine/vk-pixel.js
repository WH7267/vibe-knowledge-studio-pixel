/* vk-pixel.js — HD-2D Pixel Art Rendering Engine for Vibe Knowledge Studio.
 * - Fixed 480x270 logical pixel canvas upscaled 4x (1920x1080) with imageSmoothingEnabled = false
 * - Locked 85% Warm Obsidian Gold / 7.5% Night Cold Blue / 7.5% Crimson Alert palette
 * - Unified Pixelize Prop Shader (auto grid-snap + palette lock + 1px #241208 outline)
 * - Original Articulated Multi-Pose Pixel Cat Mascot (no clothes, fitted accessories)
 * - 1080p volumetric spotlights, bokeh, top horizontal chapter nav, and pixel-framed editorial cards
 */
(function (G) {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rgba } = G.VK;

  const PW = 480;
  const PH = 270;
  const SCALE = 4;

  const PAL = {
    /* 85% Warm Obsidian Black-Gold */
    bg0: '#060403',
    bg1: '#0E0906',
    bg2: '#1A120B',
    brickDk: '#1E140E',
    brickMd: '#2E2016',
    woodDk: '#342214',
    woodMd: '#573921',
    woodLt: '#7D542E',
    outline: '#241208',
    goldLo: '#8F6B32',
    gold: '#C9994A',
    goldHi: '#E5C67E',
    goldBright: '#F7E7BD',
    ivory: '#F2ECE1',
    mute: '#8F8579',
    dim: '#5A5147',
    /* 7.5% Night Cold Blue */
    coldDeep: '#0A1624',
    coldDark: '#132A42',
    coldMid: '#28547D',
    coldLight: '#4D86B8',
    coldIce: '#7DBCE6',
    /* 7.5% Crimson Red Alert */
    redDark: '#6E1B16',
    redMid: '#B33220',
    redBright: '#D9583C',
    redGlow: '#FF7A59',
  };

  /* Locked RGB Palette Ramp for automatic prop quantization */
  const LOCKED_HEX = [
    '#241208', '#342214', '#573921', '#7D542E',
    '#8F6B32', '#C9994A', '#E5C67E', '#F7E7BD', '#FFF1D6',
    '#E69645', '#B86524', '#F5BC6C',
    '#0A1624', '#132A42', '#28547D', '#4D86B8', '#7DBCE6',
    '#6E1B16', '#B33220', '#D9583C', '#FF7A59',
    '#4A423A', '#8F8579', '#CFC6B8', '#F2ECE1',
  ];
  const LOCKED_RGB = LOCKED_HEX.map(h => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ]);

  function nearestLockedRGB(r, g, b) {
    let best = LOCKED_RGB[0], bestD = 1e9;
    for (let i = 0; i < LOCKED_RGB.length; i++) {
      const c = LOCKED_RGB[i];
      const dr = r - c[0], dg = g - c[1], db = b - c[2];
      const d = dr * dr * 0.30 + dg * dg * 0.59 + db * db * 0.11;
      if (d < bestD) { bestD = d; best = c; }
    }
    return best;
  }

  /* Shared offscreen 480x270 (4x world) + 960x540 (2x hi-res cat) canvases */
  let _pc = null;
  let _px = null;
  let _cc = null;
  let _cx = null;
  function getPixelSurface() {
    if (!_pc) {
      _pc = document.createElement('canvas');
      _pc.width = PW;
      _pc.height = PH;
      _px = _pc.getContext('2d', { alpha: true });
    }
    _px.setTransform(1, 0, 0, 1, 0, 0);
    _px.imageSmoothingEnabled = false;
    _px.clearRect(0, 0, PW, PH);
    return { c: _pc, x: _px };
  }
  function getCatSurface() {
    if (!_cc) {
      _cc = document.createElement('canvas');
      _cc.width = PW * 2;  // 960
      _cc.height = PH * 2; // 540 (2x crisp blocks on 1920x1080)
      _cx = _cc.getContext('2d', { alpha: true });
    }
    _cx.setTransform(1, 0, 0, 1, 0, 0);
    _cx.imageSmoothingEnabled = false;
    _cx.clearRect(0, 0, PW * 2, PH * 2);
    return { c: _cc, x: _cx };
  }

  const BAYER2 = [[0, 2], [3, 1]];

  function createPixelAPI(ctx) {
    const api = {
      W: PW,
      H: PH,
      x: ctx,

      fill(x, y, w, h, col, a = 1) {
        if (a <= 0) return;
        const ix = Math.round(x), iy = Math.round(y);
        const iw = Math.round(w), ih = Math.round(h);
        if (iw <= 0 || ih <= 0) return;
        ctx.save();
        if (a < 1) ctx.globalAlpha *= a;
        ctx.fillStyle = col;
        ctx.fillRect(ix, iy, iw, ih);
        ctx.restore();
      },

      dot(x, y, col, a = 1) {
        api.fill(x, y, 1, 1, col, a);
      },

      outlineBox(x, y, w, h, fill, border, a = 1) {
        const ix = Math.round(x), iy = Math.round(y);
        const iw = Math.round(w), ih = Math.round(h);
        if (iw <= 0 || ih <= 0) return;
        if (fill) api.fill(ix, iy, iw, ih, fill, a);
        if (border) {
          api.fill(ix, iy, iw, 1, border, a);
          api.fill(ix, iy + ih - 1, iw, 1, border, a);
          api.fill(ix, iy, 1, ih, border, a);
          api.fill(ix + iw - 1, iy, 1, ih, border, a);
        }
      },

      steppedBox(x, y, w, h, fill, border, innerCol, a = 1) {
        const ix = Math.round(x), iy = Math.round(y);
        const iw = Math.round(w), ih = Math.round(h);
        if (iw < 6 || ih < 6 || a <= 0) return;
        if (fill) api.fill(ix + 1, iy + 1, iw - 2, ih - 2, fill, a);
        if (border) {
          api.fill(ix + 1, iy, iw - 2, 1, border, a);
          api.fill(ix + 1, iy + ih - 1, iw - 2, 1, border, a);
          api.fill(ix, iy + 1, 1, ih - 2, border, a);
          api.fill(ix + iw - 1, iy + 1, 1, ih - 2, border, a);
        }
        if (innerCol) {
          api.dot(ix + 1, iy + 1, innerCol, a);
          api.dot(ix + iw - 2, iy + 1, innerCol, a);
          api.dot(ix + 1, iy + ih - 2, innerCol, a);
          api.dot(ix + iw - 2, iy + ih - 2, innerCol, a);
        }
      },

      line(x0, y0, x1, y1, col, a = 1) {
        if (!Number.isFinite(x0) || !Number.isFinite(y0) || !Number.isFinite(x1) || !Number.isFinite(y1)) return;
        let ix0 = Math.round(x0), iy0 = Math.round(y0);
        const ix1 = Math.round(x1), iy1 = Math.round(y1);
        const dx = Math.abs(ix1 - ix0), sx = ix0 < ix1 ? 1 : -1;
        const dy = -Math.abs(iy1 - iy0), sy = iy0 < iy1 ? 1 : -1;
        let err = dx + dy;
        let steps = Math.abs(ix1 - ix0) + Math.abs(iy1 - iy0) + 4;
        ctx.save();
        if (a < 1) ctx.globalAlpha *= a;
        if (col) ctx.fillStyle = col;
        while (steps-- > 0) {
          ctx.fillRect(ix0, iy0, 1, 1);
          if (ix0 === ix1 && iy0 === iy1) break;
          const e2 = 2 * err;
          if (e2 >= dy) { err += dy; ix0 += sx; }
          if (e2 <= dx) { err += dx; iy0 += sy; }
        }
        ctx.restore();
      },

      circle(cx, cy, r, fill, border, a = 1) {
        const icx = Math.round(cx), icy = Math.round(cy), ir = Math.round(r);
        if (ir <= 0 || a <= 0) return;
        ctx.save();
        if (a < 1) ctx.globalAlpha *= a;
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dx = -ir; dx <= ir; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 <= ir * ir) {
              const isEdge = border && d2 > (ir - 1) * (ir - 1);
              ctx.fillStyle = isEdge ? border : (fill || border);
              ctx.fillRect(icx + dx, icy + dy, 1, 1);
            }
          }
        }
        ctx.restore();
      },

      ditherGrad(x, y, w, h, colA, colB, vertical = true, a = 1) {
        const ix = Math.round(x), iy = Math.round(y);
        const iw = Math.round(w), ih = Math.round(h);
        if (iw <= 0 || ih <= 0 || a <= 0) return;
        ctx.save();
        if (a < 1) ctx.globalAlpha *= a;
        for (let py = 0; py < ih; py++) {
          for (let px = 0; px < iw; px++) {
            const u = vertical ? py / Math.max(1, ih - 1) : px / Math.max(1, iw - 1);
            const th = (BAYER2[py & 1][px & 1] + 0.5) / 4;
            ctx.fillStyle = u > th ? colB : colA;
            ctx.fillRect(ix + px, iy + py, 1, 1);
          }
        }
        ctx.restore();
      },

      brickWall(x, y, w, h, cBase = PAL.bg1, cBrick = PAL.brickDk, cHi = PAL.brickMd) {
        const ix = Math.round(x), iy = Math.round(y), iw = Math.round(w), ih = Math.round(h);
        api.fill(ix, iy, iw, ih, cBase);
        const bh = 8, bw = 16;
        for (let r = 0; r * bh < ih; r++) {
          const yy = iy + r * bh;
          const off = (r & 1) ? 8 : 0;
          for (let cx = -bw + off; cx < iw; cx += bw) {
            const bx = ix + cx;
            const clipX0 = Math.max(ix, bx + 1);
            const clipX1 = Math.min(ix + iw, bx + bw - 1);
            const curH = Math.min(bh - 1, iy + ih - yy);
            if (clipX1 > clipX0 && curH > 1) {
              const vary = hash(r * 37 + cx * 13);
              api.fill(clipX0, yy + 1, clipX1 - clipX0, curH - 1, vary > 0.6 ? cHi : cBrick);
            }
          }
        }
      },

      perspectiveFloor(y0, y1, vpX = PW / 2, opts = {}) {
        const cBase = opts.cBase || PAL.bg1;
        const cLine = opts.cLine || PAL.woodDk;
        const cPlank = opts.cPlank || '#20150E';
        const scroll = opts.scroll || 0;
        const h = Math.round(y1 - y0);
        if (h <= 0) return;
        api.fill(0, y0, PW, h, cBase);
        const rows = opts.rows || 10;
        for (let i = 0; i <= rows; i++) {
          const u = ((i / rows) + (scroll % 1)) % 1;
          const depth = u * u;
          const py = Math.round(lerp(y0, y1, depth));
          if (i % 2 === 0 && py + 2 < y1) {
            api.fill(0, py, PW, Math.max(1, Math.round(depth * 3)), cPlank, 0.55);
          }
          api.fill(0, py, PW, 1, cLine, 0.45 + 0.45 * depth);
        }
        const cols = opts.cols || 12;
        for (let c = -cols; c <= cols; c++) {
          const bx = vpX + c * (opts.spread || 52);
          const tx = vpX + c * (opts.topSpread || 11);
          api.line(tx, y0, bx, y1, cLine, 0.65);
        }
      },

      sprite(rows, map, x, y, opts = {}) {
        const ix = Math.round(x), iy = Math.round(y);
        const flipX = !!opts.flipX;
        const sc = opts.scale || 1;
        const a = opts.a == null ? 1 : opts.a;
        if (a <= 0) return;
        const h = rows.length;
        const w = rows[0] ? rows[0].length : 0;
        ctx.save();
        if (a < 1) ctx.globalAlpha *= a;
        for (let r = 0; r < h; r++) {
          const row = rows[r];
          for (let c = 0; c < row.length; c++) {
            const ch = row[c];
            if (ch === '.' || ch === ' ') continue;
            const col = map[ch];
            if (!col) continue;
            const dx = flipX ? (w - 1 - c) : c;
            ctx.fillStyle = col;
            ctx.fillRect(ix + dx * sc, iy + r * sc, sc, sc);
          }
        }
        ctx.restore();
      },

      text(str, x, y, opts = {}) {
        const size = opts.size || 10;
        ctx.save();
        if (opts.a != null) ctx.globalAlpha *= clamp(opts.a);
        ctx.font = `${opts.bold ? '700 ' : ''}${size}px "VK Pixel", "Fusion Pixel 12px Proportional zh_hans", monospace`;
        ctx.textAlign = opts.align || 'center';
        ctx.textBaseline = opts.baseline || 'middle';
        if (opts.shadow) {
          ctx.fillStyle = PAL.bg0;
          ctx.fillText(str, Math.round(x) + 1, Math.round(y) + 1);
        }
        ctx.fillStyle = opts.color || PAL.ivory;
        ctx.fillText(str, Math.round(x), Math.round(y));
        ctx.restore();
      },
    };
    return api;
  }

  /* =========================================================================
   * Unified Pixelize Prop Shader (Style-Lock for ANY Object!)
   * Renders clean vector geometry onto a w x h grid (min >= 24px),
   * hard-thresholds alpha, quantizes colors to LOCKED_RGB (85/7.5/7.5),
   * and stamps a uniform 1px #241208 pixel outline so EVERY prop shares one art style.
   * ========================================================================= */
  const _propCache = {};
  function bakePixelProp(key, w, h, drawVecFn) {
    if (_propCache[key]) return _propCache[key];
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.clearRect(0, 0, w, h);
    drawVecFn(g, w, h);

    const img = g.getImageData(0, 0, w, h);
    const d = img.data;
    const solid = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const a = d[i * 4 + 3];
      if (a >= 105) {
        solid[i] = 1;
        const [qr, qg, qb] = nearestLockedRGB(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
        d[i * 4] = qr;
        d[i * 4 + 1] = qg;
        d[i * 4 + 2] = qb;
        d[i * 4 + 3] = 255;
      } else {
        d[i * 4 + 3] = 0;
      }
    }

    /* Uniform 1px #241208 pixel outline around solid silhouette */
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (solid[idx]) continue;
        const hasNeighbor =
          (x > 0 && solid[idx - 1]) ||
          (x < w - 1 && solid[idx + 1]) ||
          (y > 0 && solid[idx - w]) ||
          (y < h - 1 && solid[idx + w]);
        if (hasNeighbor) {
          d[idx * 4] = 36;
          d[idx * 4 + 1] = 18;
          d[idx * 4 + 2] = 8;
          d[idx * 4 + 3] = 255;
        }
      }
    }

    g.putImageData(img, 0, 0);
    _propCache[key] = c;
    return c;
  }

  function drawBakedProp(p, key, cx, bottomY, w, h, drawVecFn, opts = {}) {
    const spr = bakePixelProp(key, w, h, drawVecFn);
    const sc = opts.scale || 1;
    const a = opts.a == null ? 1 : opts.a;
    if (a <= 0.01) return;
    const dx = Math.round(cx - (w * sc) / 2);
    const dy = Math.round(bottomY - h * sc);
    const ctx = p.x;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.imageSmoothingEnabled = false;
    if (opts.flipX) {
      ctx.translate(dx + w * sc, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(spr, 0, 0, w * sc, h * sc);
    } else {
      ctx.drawImage(spr, dx, dy, w * sc, h * sc);
    }
    ctx.restore();
  }

  /* Reusable Built-in Style-Locked Prop Library (all >= 28px, unified outline + palette) */
  const props = {
    milkTea(p, cx, bottomY, t, opts = {}) {
      drawBakedProp(p, 'prop_milk_tea_v2', cx, bottomY, 34, 46, (g) => {
        /* Striped angled straw */
        g.save();
        g.translate(21, 12);
        g.rotate(0.28);
        g.fillStyle = '#F7E7BD';
        g.fillRect(-2, -10, 4, 15);
        g.fillStyle = '#D9583C';
        for (let sy = -9; sy < 4; sy += 4) g.fillRect(-2, sy, 4, 2);
        g.restore();

        /* Domed translucent lid */
        g.fillStyle = '#F2ECE1';
        g.beginPath();
        g.arc(17, 17, 9, Math.PI, 0);
        g.fill();
        g.fillStyle = '#E5C67E';
        g.fillRect(6, 17, 22, 3);

        /* Tapered milk tea body */
        g.fillStyle = '#C9994A';
        g.beginPath();
        g.moveTo(8, 20); g.lineTo(26, 20);
        g.lineTo(23, 43); g.lineTo(11, 43);
        g.closePath();
        g.fill();

        /* Cream cheese foam top layer */
        g.fillStyle = '#FFF1D6';
        g.fillRect(9, 20, 16, 4);

        /* Darker tea gradient bottom */
        g.fillStyle = '#8F6B32';
        g.fillRect(11, 35, 12, 8);

        /* Boba pearls */
        g.fillStyle = '#241208';
        for (const [bx, by] of [[13, 39], [17, 40], [21, 39], [15, 37], [19, 36]]) {
          g.beginPath(); g.arc(bx, by, 1.8, 0, Math.PI * 2); g.fill();
        }
        /* Cup highlight */
        g.fillStyle = '#FFF1D6';
        g.fillRect(10, 24, 2, 14);
      }, opts);

      /* Animated rising steam pixels */
      const a = opts.a == null ? 1 : opts.a;
      for (let s = 0; s < 3; s++) {
        const ph = (t * 1.4 + s * 0.35) % 1;
        const sx = cx - 5 + s * 5 + Math.round(Math.sin(t * 3 + s) * 2);
        const sy = bottomY - 46 - Math.round(ph * 10);
        p.fill(sx, sy, 2, 2, PAL.ivory, (1 - ph) * 0.75 * a);
      }
    },

    soda(p, cx, bottomY, t, opts = {}) {
      drawBakedProp(p, 'prop_soda_v1', cx, bottomY, 28, 40, (g) => {
        /* Can body (red + gold band) */
        g.fillStyle = '#B33220';
        g.fillRect(7, 8, 14, 29);
        g.fillStyle = '#D9583C';
        g.fillRect(8, 10, 8, 25);
        g.fillStyle = '#E5C67E';
        g.fillRect(7, 17, 14, 7);
        /* Silver/ivory top & bottom rim */
        g.fillStyle = '#CFC6B8';
        g.fillRect(8, 6, 12, 3);
        g.fillRect(8, 36, 12, 2);
        /* Pull tab */
        g.fillStyle = '#F2ECE1';
        g.fillRect(13, 4, 4, 2);
        /* Specular strip */
        g.fillStyle = '#FFF1D6';
        g.fillRect(9, 10, 2, 24);
      }, opts);
    },

    tire(p, cx, bottomY, t, opts = {}) {
      drawBakedProp(p, 'prop_tire_v1', cx, bottomY, 38, 38, (g) => {
        /* Heavy dark rubber outer wheel */
        g.fillStyle = '#4A423A';
        g.beginPath(); g.arc(19, 19, 16, 0, Math.PI * 2); g.fill();
        /* Inner rim */
        g.fillStyle = '#8F8579';
        g.beginPath(); g.arc(19, 19, 9, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#241208';
        g.beginPath(); g.arc(19, 19, 4, 0, Math.PI * 2); g.fill();
        /* Gold highlight arc */
        g.fillStyle = '#CFC6B8';
        g.fillRect(11, 6, 8, 2);
        g.fillRect(18, 14, 2, 10);
        g.fillRect(14, 18, 10, 2);
      }, opts);
    },

    hourglass(p, cx, bottomY, t, opts = {}) {
      drawBakedProp(p, 'prop_hourglass_v1', cx, bottomY, 32, 44, (g) => {
        g.fillStyle = '#8F6B32';
        g.fillRect(5, 3, 22, 4);
        g.fillRect(5, 37, 22, 4);
        g.fillStyle = '#E5C67E';
        g.fillRect(6, 4, 20, 2);
        g.fillRect(6, 38, 20, 2);
        /* Glass bulbs */
        g.fillStyle = '#132A42';
        g.beginPath();
        g.moveTo(7, 7); g.lineTo(25, 7); g.lineTo(17, 22); g.lineTo(25, 37); g.lineTo(7, 37); g.lineTo(15, 22);
        g.closePath();
        g.fill();
        /* Gold sand */
        g.fillStyle = '#F7E7BD';
        g.beginPath(); g.moveTo(10, 12); g.lineTo(22, 12); g.lineTo(16, 20); g.closePath(); g.fill();
        g.fillStyle = '#C9994A';
        g.beginPath(); g.moveTo(9, 36); g.lineTo(23, 36); g.lineTo(16, 29); g.closePath(); g.fill();
      }, opts);
    },
  };

  /* =========================================================================
   * Original Articulated Multi-Pose Hi-Res Pixel Cat (960x540 grid -> 2x on 1080p)
   * While background/props stay 4x (480x270), the cat renders at 2x pixel density
   * and +10% larger overall height (~98px on 960x540 = ~196px tall on 1080p).
   * ========================================================================= */
  const CAT_PAL_RGB = [
    [36, 18, 8],     // #241208 unified outline
    [138, 69, 24],   // #8A4518 deep ginger stripe
    [184, 101, 36],  // #B86524 tabby stripe
    [230, 150, 69],  // #E69645 warm ginger fur
    [245, 188, 108], // #F5BC6C amber highlight
    [255, 241, 214], // #FFF1D6 cream belly/muzzle/paws
    [223, 199, 162], // #DFC7A2 cream shadow
    [217, 124, 110], // #D97C6E inner ear / nose / toe beans
    [247, 231, 189], // #F7E7BD golden iris
    [26, 13, 6],     // #1A0D06 pupil
    [255, 255, 255], // #FFFFFF eye sparkle
    [229, 198, 126], // #E5C67E gold glasses rim
    [125, 188, 230], // #7DBCE6 glass glint
    [217, 88, 60],   // #D9583C crimson bowtie
  ];

  function nearestCatRGB(r, g, b) {
    let best = CAT_PAL_RGB[0], bestD = 1e9;
    for (let i = 0; i < CAT_PAL_RGB.length; i++) {
      const c = CAT_PAL_RGB[i];
      const dr = r - c[0], dg = g - c[1], db = b - c[2];
      const d = dr * dr * 0.30 + dg * dg * 0.59 + db * db * 0.11;
      if (d < bestD) { bestD = d; best = c; }
    }
    return best;
  }

  const _catCache = {};
  function bakeHiResCat(key, w, h, drawFn) {
    if (_catCache[key]) return _catCache[key];
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.clearRect(0, 0, w, h);
    drawFn(g, w, h);

    const img = g.getImageData(0, 0, w, h);
    const d = img.data;
    const solid = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (d[i * 4 + 3] >= 108) {
        solid[i] = 1;
        const [qr, qg, qb] = nearestCatRGB(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
        d[i * 4] = qr;
        d[i * 4 + 1] = qg;
        d[i * 4 + 2] = qb;
        d[i * 4 + 3] = 255;
      } else {
        d[i * 4 + 3] = 0;
      }
    }
    /* Crisp 1px #241208 pixel outline */
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (solid[idx]) continue;
        if (
          (x > 0 && solid[idx - 1]) ||
          (x < w - 1 && solid[idx + 1]) ||
          (y > 0 && solid[idx - w]) ||
          (y < h - 1 && solid[idx + w])
        ) {
          d[idx * 4] = 36;
          d[idx * 4 + 1] = 18;
          d[idx * 4 + 2] = 8;
          d[idx * 4 + 3] = 255;
        }
      }
    }
    g.putImageData(img, 0, 0);
    _catCache[key] = c;
    return c;
  }

  function drawLimbCapsule(g, x0, y0, x1, y1, r, col, tipCol) {
    g.strokeStyle = col;
    g.lineWidth = r * 2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    if (tipCol) {
      g.fillStyle = tipCol;
      g.beginPath();
      g.arc(x1, y1, r * 0.92, 0, Math.PI * 2);
      g.fill();
    }
  }

  function drawTailHiRes(g, bx, by, pose, frameIdx) {
    const sw = frameIdx ? 3 : -3;
    const pts = pose === 'sit'
      ? [[bx + 9, by - 4], [bx + 20, by - 6], [bx + 24, by - 16], [bx + 21 + sw * 0.5, by - 26]]
      : pose === 'push' || pose === 'point'
        ? [[bx - 8, by - 4], [bx - 20, by - 10], [bx - 25, by - 22], [bx - 22 + sw * 0.5, by - 32]]
        : [[bx + 8, by - 4], [bx + 20, by - 10], [bx + 25, by - 23], [bx + 23 + sw, by - 35]];
    g.strokeStyle = '#E69645';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(bx, by);
    for (const [px, py] of pts) g.lineTo(px, py);
    g.stroke();
    /* Tabby tail stripes */
    g.fillStyle = '#B86524';
    for (let i = 0; i < pts.length - 1; i++) {
      g.beginPath();
      g.arc((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, 3.2, 0, Math.PI * 2);
      g.fill();
    }
    /* Cream tail tip */
    const tip = pts[pts.length - 1];
    g.fillStyle = '#FFF1D6';
    g.beginPath();
    g.arc(tip[0], tip[1], 3.8, 0, Math.PI * 2);
    g.fill();
  }

  function renderCatPoseCanvas(pose, frameIdx, blink, accKey) {
    /* 100x112 logical buffer on 960x540 grid -> ~98px tall standing cat (+14% taller & 2x crisp pixel detail!) */
    const Wc = 100, Hc = 112;
    const key = `cat2x_${pose}_${frameIdx}_${blink ? 1 : 0}_${accKey}`;
    return bakeHiResCat(key, Wc, Hc, g => {
      const cx = 48;
      const footY = pose === 'shock' ? 100 : 104;
      const isSit = pose === 'sit';
      const bob = (pose === 'walk' && frameIdx === 1) ? -2 : 0;

      /* Torso anchor & lean */
      const leanRad = pose === 'push' ? 0.24 : pose === 'walk' ? 0.07 : pose === 'point' ? 0.08 : 0;
      const hipY = (isSit ? footY - 12 : footY - 22) + bob;
      const torsoCY = isSit ? footY - 18 : footY - 34 + bob;
      const torsoCX = cx + (pose === 'push' ? 3 : 0);

      /* Tail behind body */
      drawTailHiRes(g, torsoCX + (pose === 'push' || pose === 'point' ? -8 : 8), hipY + 2, pose, frameIdx);

      /* Hind Legs */
      if (isSit) {
        g.fillStyle = '#E69645';
        g.beginPath(); g.ellipse(cx - 10, footY - 10, 9, 10, -0.2, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(cx + 10, footY - 10, 9, 10, 0.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFF1D6';
        g.beginPath(); g.ellipse(cx - 8, footY - 3, 6, 3.5, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(cx + 8, footY - 3, 6, 3.5, 0, 0, Math.PI * 2); g.fill();
      } else if (pose === 'walk') {
        const s = frameIdx === 0 ? 1 : 0;
        drawLimbCapsule(g, cx - 7, hipY - 1, cx - 12 + s * 4, footY - (s ? 6 : 3), 5.2, '#B86524', '#FFF1D6');
        drawLimbCapsule(g, cx + 7, hipY - 1, cx + 13 - s * 4, footY - (s ? 3 : 6), 5.2, '#E69645', '#FFF1D6');
      } else if (pose === 'push') {
        drawLimbCapsule(g, torsoCX - 7, hipY, torsoCX - 17, footY - 3, 5.2, '#B86524', '#FFF1D6');
        drawLimbCapsule(g, torsoCX + 6, hipY, torsoCX + 13, footY - 3, 5.2, '#E69645', '#FFF1D6');
      } else {
        drawLimbCapsule(g, cx - 8, hipY - 2, cx - 9, footY - 3, 5.4, '#E69645', '#FFF1D6');
        drawLimbCapsule(g, cx + 8, hipY - 2, cx + 9, footY - 3, 5.4, '#E69645', '#FFF1D6');
      }

      /* Torso + Cream Belly */
      g.save();
      g.translate(torsoCX, torsoCY);
      g.rotate(leanRad);
      g.fillStyle = '#E69645';
      g.beginPath();
      g.ellipse(0, 0, isSit ? 17 : 15, isSit ? 16 : 19, 0, 0, Math.PI * 2);
      g.fill();
      /* Side tabby stripes on torso */
      g.fillStyle = '#B86524';
      g.fillRect(-14, -7, 6, 3); g.fillRect(-15, 1, 6, 3);
      g.fillRect(8, -7, 6, 3);  g.fillRect(9, 1, 6, 3);
      /* Cream Belly */
      g.fillStyle = '#FFF1D6';
      g.beginPath();
      g.ellipse(0, 2, isSit ? 10 : 9.5, isSit ? 12 : 14.5, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();

      /* Head Position & Tilt */
      const shY = torsoCY - (isSit ? 13 : 16);
      const headCX = torsoCX + (pose === 'push' ? 6 : pose === 'point' ? 3 : pose === 'think' ? -1 : 0);
      const headCY = shY - 17;
      const headRot = pose === 'think' ? 0.12 : pose === 'wave' ? -0.07 : pose === 'push' ? 0.10 : 0;

      /* Back Arm (behind/side) */
      if (pose === 'idle') {
        drawLimbCapsule(g, torsoCX - 12, shY + 4, torsoCX - 14, shY + 18, 4.4, '#E69645', '#FFF1D6');
      } else if (pose === 'walk') {
        const s = frameIdx === 0 ? 1 : -1;
        drawLimbCapsule(g, torsoCX - 12, shY + 4, torsoCX - 12 - s * 8, shY + 17, 4.3, '#E69645', '#FFF1D6');
      } else if (pose === 'sit') {
        drawLimbCapsule(g, torsoCX - 11, shY + 6, torsoCX - 5, shY + 21, 4.2, '#E69645', '#FFF1D6');
        drawLimbCapsule(g, torsoCX + 11, shY + 6, torsoCX + 5, shY + 21, 4.2, '#E69645', '#FFF1D6');
      } else if (pose === 'wave') {
        drawLimbCapsule(g, torsoCX - 12, shY + 4, torsoCX - 15, shY + 18, 4.3, '#E69645', '#FFF1D6');
      } else if (pose === 'point') {
        drawLimbCapsule(g, torsoCX - 12, shY + 4, torsoCX - 15, shY + 17, 4.3, '#E69645', '#FFF1D6');
      } else if (pose === 'think') {
        drawLimbCapsule(g, torsoCX - 12, shY + 5, torsoCX - 2, shY + 13, 4.2, '#E69645', '#FFF1D6');
      } else if (pose === 'shock') {
        drawLimbCapsule(g, torsoCX - 13, shY + 3, torsoCX - 25, shY - 12, 4.4, '#E69645', '#FFF1D6');
        drawLimbCapsule(g, torsoCX + 13, shY + 3, torsoCX + 25, shY - 12, 4.4, '#E69645', '#FFF1D6');
        /* Pink paw pads on raised shocked paws */
        g.fillStyle = '#D97C6E';
        g.beginPath(); g.arc(torsoCX - 25, shY - 12, 2.1, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(torsoCX + 25, shY - 12, 2.1, 0, Math.PI * 2); g.fill();
      } else if (pose === 'push') {
        drawLimbCapsule(g, torsoCX + 10, shY + 3, torsoCX + 28, shY + 1, 4.3, '#B86524', '#FFF1D6');
      }

      /* Draw Head */
      g.save();
      g.translate(headCX, headCY);
      g.rotate(headRot);

      /* Ears (taller in shock) */
      const earH = pose === 'shock' ? -30 : -26;
      const earSpread = pose === 'shock' ? 22 : 20;
      for (const s of [-1, 1]) {
        g.fillStyle = '#E69645';
        g.beginPath();
        g.moveTo(s * 6, -12);
        g.lineTo(s * earSpread, earH);
        g.lineTo(s * 20, -4);
        g.closePath();
        g.fill();
        /* Pink inner ear */
        g.fillStyle = '#D97C6E';
        g.beginPath();
        g.moveTo(s * 9, -11);
        g.lineTo(s * (earSpread - 2), earH + 5);
        g.lineTo(s * 17, -7);
        g.closePath();
        g.fill();
      }

      /* Round Cat Head */
      g.fillStyle = '#E69645';
      g.beginPath();
      g.ellipse(0, 0, 22, 18, 0, 0, Math.PI * 2);
      g.fill();

      /* Top Amber Highlight & Forehead Tabby 'M' Stripes */
      g.fillStyle = '#F5BC6C';
      g.beginPath();
      g.ellipse(0, -10, 12, 4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#B86524';
      g.fillRect(-5, -16, 2, 7);
      g.fillRect(-1, -17, 2, 8);
      g.fillRect(3, -16, 2, 7);
      /* Cheek tabby stripes */
      g.fillRect(-20, -2, 6, 2); g.fillRect(-21, 2, 7, 2);
      g.fillRect(14, -2, 6, 2);  g.fillRect(14, 2, 7, 2);

      /* Cream Muzzle & Chin */
      g.fillStyle = '#FFF1D6';
      g.beginPath();
      g.ellipse(-4, 7, 6, 4.5, 0, 0, Math.PI * 2);
      g.ellipse(4, 7, 6, 4.5, 0, 0, Math.PI * 2);
      g.ellipse(0, 11, 7, 4, 0, 0, Math.PI * 2);
      g.fill();

      /* Cute Pink Nose & Mouth */
      g.fillStyle = '#D97C6E';
      g.beginPath();
      g.moveTo(-2.5, 3.5); g.lineTo(2.5, 3.5); g.lineTo(0, 6);
      g.closePath();
      g.fill();
      g.fillStyle = '#241208';
      if (pose === 'shock') {
        g.beginPath(); g.arc(0, 10, 2.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#D97C6E';
        g.beginPath(); g.arc(0, 10, 1.4, 0, Math.PI * 2); g.fill();
      } else {
        g.fillRect(-4, 8, 3, 1.5);
        g.fillRect(-1, 7, 2, 1.5);
        g.fillRect(1, 8, 3, 1.5);
      }

      /* Expressive Eyes */
      for (const s of [-1, 1]) {
        const ex = s * 9.5;
        const ey = -2;
        if (blink) {
          g.fillStyle = '#241208';
          g.fillRect(ex - 4, ey, 8, 2);
        } else if (pose === 'shock') {
          g.fillStyle = '#FFF1D6';
          g.beginPath(); g.arc(ex, ey, 5.2, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#F7E7BD';
          g.beginPath(); g.arc(ex, ey, 3.8, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#1A0D06';
          g.beginPath(); g.arc(ex, ey, 1.8, 0, Math.PI * 2); g.fill();
        } else if (pose === 'think') {
          g.fillStyle = '#F7E7BD';
          g.beginPath(); g.ellipse(ex, ey, 4.4, 3.4, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#1A0D06';
          g.beginPath(); g.arc(ex + 1.2, ey - 0.8, 2.1, 0, Math.PI * 2); g.fill();
          /* Thoughtful half-eyelid */
          g.fillStyle = '#E69645';
          g.fillRect(ex - 5, ey - 5, 10, 3);
        } else {
          g.fillStyle = '#F7E7BD';
          g.beginPath(); g.ellipse(ex, ey, 4.6, 4.8, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#1A0D06';
          g.beginPath(); g.ellipse(ex + (pose === 'point' || pose === 'push' ? 1 : 0), ey, 2.7, 3.4, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#FFFFFF';
          g.fillRect(ex - 2, ey - 2.5, 2, 2);
        }
      }

      /* Fitted Accessories on Head (Square Black Glasses) */
      if (accKey.includes('glasses')) {
        g.fillStyle = '#1A0D06';
        /* Left rectangular frame */
        g.fillRect(-16, -8, 13, 2);
        g.fillRect(-16, 2, 13, 2);
        g.fillRect(-16, -8, 2, 12);
        g.fillRect(-5, -8, 2, 12);
        /* Right rectangular frame */
        g.fillRect(3, -8, 13, 2);
        g.fillRect(3, 2, 13, 2);
        g.fillRect(3, -8, 2, 12);
        g.fillRect(14, -8, 2, 12);
        /* Flat bridge & side temples */
        g.fillRect(-3, -7, 6, 2);
        g.fillRect(-19, -7, 3, 2);
        g.fillRect(16, -7, 3, 2);
        /* Subtle diagonal glass glint inside corner */
        g.fillStyle = '#7DBCE6';
        g.fillRect(-13, -5, 2, 2);
        g.fillRect(6, -5, 2, 2);
      }
      g.restore();

      /* Fitted Bowtie at Neck Seam */
      if (accKey.includes('bowtie')) {
        const bx = torsoCX + (pose === 'push' ? 4 : 0);
        const by = shY - 1;
        g.fillStyle = '#D9583C';
        g.beginPath();
        g.moveTo(bx, by); g.lineTo(bx - 8, by - 4); g.lineTo(bx - 8, by + 4); g.closePath();
        g.moveTo(bx, by); g.lineTo(bx + 8, by - 4); g.lineTo(bx + 8, by + 4); g.closePath();
        g.fill();
        g.fillStyle = '#E5C67E';
        g.fillRect(bx - 2, by - 2, 4, 4);
      }

      /* Front / Action Arm (drawn OVER torso & cheek for clear 3D overlap!) */
      if (pose === 'idle') {
        drawLimbCapsule(g, torsoCX + 11, shY + 5, torsoCX + 8, shY + 13, 4.4, '#E69645', '#FFF1D6');
        g.fillStyle = '#D97C6E';
        g.beginPath(); g.arc(torsoCX + 8, shY + 13, 2.1, 0, Math.PI * 2); g.fill();
      } else if (pose === 'walk') {
        const s = frameIdx === 0 ? 1 : -1;
        drawLimbCapsule(g, torsoCX + 11, shY + 4, torsoCX + 12 + s * 8, shY + 17, 4.4, '#E69645', '#FFF1D6');
      } else if (pose === 'wave') {
        const wy = frameIdx === 0 ? -15 : -19;
        drawLimbCapsule(g, torsoCX + 12, shY + 4, torsoCX + 26, shY + wy, 4.5, '#E69645', '#FFF1D6');
        g.fillStyle = '#D97C6E';
        g.beginPath(); g.arc(torsoCX + 26, shY + wy, 2.2, 0, Math.PI * 2); g.fill();
      } else if (pose === 'point') {
        drawLimbCapsule(g, torsoCX + 10, shY + 5, torsoCX + 33, shY + 2, 4.3, '#E69645', '#FFF1D6');
        g.fillStyle = '#D97C6E';
        g.beginPath(); g.arc(torsoCX + 32, shY + 2, 1.8, 0, Math.PI * 2); g.fill();
      } else if (pose === 'think') {
        drawLimbCapsule(g, torsoCX + 12, shY + 6, torsoCX + 6, shY - 2, 4.3, '#E69645', '#FFF1D6');
        g.fillStyle = '#D97C6E';
        g.beginPath(); g.arc(torsoCX + 6, shY - 2, 1.8, 0, Math.PI * 2); g.fill();
      } else if (pose === 'push') {
        drawLimbCapsule(g, torsoCX + 4, shY + 6, torsoCX + 28, shY + 8, 4.4, '#E69645', '#FFF1D6');
      }
    });
  }

  let _catQueue = null;

  function cat(p, cx, cy, t, opts = {}) {
    const entry = { cx, cy, t, opts };
    if (_catQueue) {
      _catQueue.push(entry);
    } else {
      const cSurf = getCatSurface();
      drawCatToHiResSurface(cSurf.x, cx * 2, cy * 2, t, opts);
    }
  }

  function drawCatToHiResSurface(ctx, cx2, cy2, t, opts = {}) {
    const sc = opts.scale || 1;
    const flipX = !!opts.flipX;
    const pose = opts.pose || 'idle';
    const a = opts.a == null ? 1 : opts.a;
    if (a <= 0) return;

    const frameIdx = (pose === 'walk' || pose === 'wave')
      ? (Math.floor(t * 7) % 2)
      : (Math.sin(t * 3.8) > 0 ? 1 : 0);
    const blinkCycle = (t * 0.9) % 3.6;
    const blink = blinkCycle > 3.43 && pose !== 'shock' && pose !== 'think';
    const acc = Array.isArray(opts.acc) ? opts.acc : (opts.acc ? [opts.acc] : []);
    const accKey = acc.slice().sort().join(',');

    const spr = renderCatPoseCanvas(pose, frameIdx, blink, accKey);
    const sw = spr.width;   // 100
    const sh = spr.height;  // 112
    const anchorX = 48;
    const anchorY = 104;

    const bob = pose === 'idle' || pose === 'sit'
      ? (Math.sin(t * 2.8) > 0.72 ? -1 : 0)
      : pose === 'shock' ? Math.round(Math.abs(Math.sin(t * 14)) * -3) : 0;

    /* Ground contact shadow on 960x540 grid */
    ctx.save();
    ctx.globalAlpha *= 0.62 * a;
    ctx.fillStyle = '#040201';
    ctx.fillRect(Math.round(cx2 - 22 * sc), Math.round(cy2 - 2 * sc), Math.round(44 * sc), Math.round(5 * sc));
    ctx.restore();

    const drawY = Math.round(cy2 - anchorY * sc + bob * sc);
    const drawX = flipX
      ? Math.round(cx2 - (sw - anchorX) * sc)
      : Math.round(cx2 - anchorX * sc);

    ctx.save();
    ctx.globalAlpha *= a;
    ctx.imageSmoothingEnabled = false;
    if (flipX) {
      ctx.translate(drawX + sw * sc, drawY);
      ctx.scale(-1, 1);
      ctx.drawImage(spr, 0, 0, sw * sc, sh * sc);
    } else {
      ctx.drawImage(spr, drawX, drawY, sw * sc, sh * sc);
    }
    ctx.restore();

    /* Whiskers (delicate 2x pixel hairs aligned to head center) */
    const dir = flipX ? -1 : 1;
    const headTop2 = drawY + (pose === 'sit' ? 28 : 14) * sc;
    const headOffX2 = (pose === 'push' ? 6 : pose === 'point' ? 3 : pose === 'think' ? -1 : 0) * dir * sc;
    ctx.save();
    ctx.globalAlpha *= 0.85 * a;
    ctx.fillStyle = '#FFF1D6';
    for (const wy of [19, 23]) {
      ctx.fillRect(Math.round(cx2 + headOffX2 - 26 * sc), Math.round(headTop2 + wy * sc), Math.round(5 * sc), Math.round(1 * sc));
      ctx.fillRect(Math.round(cx2 + headOffX2 + 21 * sc), Math.round(headTop2 + wy * sc), Math.round(5 * sc), Math.round(1 * sc));
    }
    ctx.restore();

    if (acc.includes('alert') || pose === 'shock') {
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.fillStyle = PAL.redBright;
      ctx.fillRect(Math.round(cx2 - 2 * sc), Math.round(headTop2 - 14 * sc), Math.round(4 * sc), Math.round(9 * sc));
      ctx.fillRect(Math.round(cx2 - 2 * sc), Math.round(headTop2 - 3 * sc), Math.round(4 * sc), Math.round(3 * sc));
      ctx.restore();
    }
    if (pose === 'think') {
      const qx = Math.round(cx2 + dir * 24 * sc);
      const qy = Math.round(headTop2 - 12 * sc);
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.fillStyle = PAL.goldBright;
      ctx.fillRect(qx, qy, 6 * sc, 2 * sc);
      ctx.fillRect(qx + 4 * sc, qy + 2 * sc, 2 * sc, 3 * sc);
      ctx.fillRect(qx + 2 * sc, qy + 5 * sc, 2 * sc, 3 * sc);
      ctx.fillRect(qx + 2 * sc, qy + 10 * sc, 2 * sc, 2 * sc);
      ctx.restore();
    }
  }

  /* =========================================================================
   * Stage Driver (4x 480x270 world + 2x 960x540 Hi-Res Cat Layer)
   * ========================================================================= */
  function stage(fr, drawPixelFn) {
    const { c, x } = getPixelSurface();
    const p = createPixelAPI(x);
    const cats = [];
    _catQueue = cats;
    try {
      drawPixelFn(p);
    } finally {
      _catQueue = null;
    }

    const out = fr.x;
    out.save();
    out.imageSmoothingEnabled = false;
    out.drawImage(c, 0, 0, W, H);
    out.restore();

    if (cats.length) {
      const { c: cc, x: cx } = getCatSurface();
      for (const item of cats) {
        drawCatToHiResSurface(cx, item.cx * 2, item.cy * 2, item.t, item.opts);
      }
      out.save();
      out.imageSmoothingEnabled = false;
      out.drawImage(cc, 0, 0, W, H);
      out.restore();
    }
  }

  function spotlight(fr, tx, ty, bx, by, tw, bw, color = PAL.goldHi, a = 0.22) {
    if (a <= 0.005) return;
    const x = fr.x;
    x.save();
    x.globalCompositeOperation = 'lighter';
    const gr = x.createLinearGradient(tx, ty, bx, by);
    gr.addColorStop(0, rgba(color, a * 1.15));
    gr.addColorStop(0.55, rgba(color, a * 0.42));
    gr.addColorStop(1, rgba(color, 0));
    x.fillStyle = gr;
    x.beginPath();
    x.moveTo(tx - tw / 2, ty);
    x.lineTo(tx + tw / 2, ty);
    x.lineTo(bx + bw / 2, by);
    x.lineTo(bx - bw / 2, by);
    x.closePath();
    x.fill();
    x.restore();
    fr.glow(bx, by - 14, bw * 0.52, color, a * 0.36);
  }

  function bokeh(fr, t, orbs) {
    for (const o of orbs) {
      const ox = o.x + Math.sin(t * (o.sp || 0.3) + (o.ph || 0)) * (o.dx || 18);
      const oy = o.y + Math.cos(t * (o.sp || 0.25) + (o.ph || 0)) * (o.dy || 10);
      fr.glow(ox, oy, o.r, o.col || PAL.gold, o.a || 0.08);
    }
  }

  function vignette(fr, strength = 0.72) {
    const x = fr.x;
    x.save();
    const g = x.createRadialGradient(W / 2, H * 0.48, 340, W / 2, H * 0.5, 1140);
    g.addColorStop(0, 'rgba(6,4,3,0)');
    g.addColorStop(0.65, `rgba(6,4,3,${0.25 * strength})`);
    g.addColorStop(1, `rgba(4,2,1,${0.86 * strength})`);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.restore();
  }

  /* Top Permanent Horizontal Chapter Navigation Bar (42px tall at top edge) */
  function chapterNav(fr, t, marks, end = 1e9, opts = {}) {
    if (!marks || !marks.length) return;
    const isEn = opts.lang === 'en';
    const barH = 42;
    const outAlpha = opts.a == null ? 1 : opts.a;
    if (outAlpha <= 0.01) return;

    let activeIdx = 0;
    for (let i = 0; i < marks.length; i++) {
      if (t >= marks[i].t) activeIdx = i;
    }

    const x = fr.x;
    x.save();
    x.globalAlpha *= outAlpha;
    x.fillStyle = 'rgba(6,4,3,0.92)';
    x.fillRect(0, 0, W, barH);
    x.fillStyle = PAL.goldLo;
    x.fillRect(0, barH - 4, W, 4);

    const padX = 80;
    const usableW = W - padX * 2;
    const segW = usableW / marks.length;

    for (let i = 0; i < marks.length; i++) {
      const m = marks[i];
      const sx = padX + i * segW;
      const cx = sx + segW / 2;
      const isActive = i === activeIdx;
      const isPast = i < activeIdx;
      const nx = marks[i + 1] ? marks[i + 1].t : end;
      const prog = isActive ? clamp((t - m.t) / Math.max(0.2, nx - m.t)) : (isPast ? 1 : 0);

      if (isActive) {
        x.fillStyle = 'rgba(229,198,126,0.10)';
        x.fillRect(Math.round(sx + 4), 0, Math.round(segW - 8), barH - 4);
        x.fillStyle = PAL.goldBright;
        x.fillRect(Math.round(sx + 4), barH - 4, Math.round((segW - 8) * prog), 4);
      }

      if (i > 0) {
        x.fillStyle = 'rgba(143,107,50,0.45)';
        x.fillRect(Math.round(sx), 10, 4, 20);
      }

      const label = isEn ? (m.en || m.zh) : (m.zh || m.en);
      const fullText = m.no ? `${m.no} ${label}` : label;
      fr.text(fullText, cx, 20, {
        font: 'pixel',
        size: isEn ? 17 : 19,
        track: isEn ? 1 : 2,
        color: isActive ? PAL.goldBright : isPast ? PAL.mute : PAL.dim,
        a: isActive ? 1 : 0.85,
      });
    }
    x.restore();
  }

  /* Editorial Pixel-Framed Middle Cards */
  function card(fr, cx, cy, w, h, opts = {}) {
    const a = opts.a == null ? 1 : opts.a;
    if (a <= 0.01) return;
    const x0 = Math.round((cx - w / 2) / SCALE) * SCALE;
    const y0 = Math.round((cy - h / 2) / SCALE) * SCALE;
    const bw = Math.round(w / SCALE) * SCALE;
    const bh = Math.round(h / SCALE) * SCALE;
    const border = opts.border || PAL.goldHi;
    const bg = opts.bg || '#0D0805';
    const x = fr.x;

    x.save();
    x.globalAlpha *= a;
    x.fillStyle = rgba(bg, opts.bgAlpha == null ? 0.92 : opts.bgAlpha);
    x.fillRect(x0 + SCALE, y0 + SCALE, bw - SCALE * 2, bh - SCALE * 2);

    x.fillStyle = border;
    x.fillRect(x0 + SCALE, y0, bw - SCALE * 2, SCALE);
    x.fillRect(x0 + SCALE, y0 + bh - SCALE, bw - SCALE * 2, SCALE);
    x.fillRect(x0, y0 + SCALE, SCALE, bh - SCALE * 2);
    x.fillRect(x0 + bw - SCALE, y0 + SCALE, SCALE, bh - SCALE * 2);

    x.fillStyle = opts.corner || PAL.goldLo;
    x.fillRect(x0 + SCALE, y0 + SCALE, SCALE, SCALE);
    x.fillRect(x0 + bw - SCALE * 2, y0 + SCALE, SCALE, SCALE);
    x.fillRect(x0 + SCALE, y0 + bh - SCALE * 2, SCALE, SCALE);
    x.fillRect(x0 + bw - SCALE * 2, y0 + bh - SCALE * 2, SCALE, SCALE);
    x.restore();
  }

  function titleCard(fr, lt, opts = {}) {
    const a = opts.a == null ? 1 : opts.a;
    if (a <= 0.01) return;
    const cy = opts.cy || 470;
    const kIn = E.out3(seg(lt, 0, 0.55));
    const raysAlpha = ss(lt, 0.05, 0.9) * a * 0.35;
    G.VKit.rays(fr, W / 2, cy + 10, lt, raysAlpha, 40, PAL.goldHi);

    const lineHalf = Math.round(420 * kIn / SCALE) * SCALE;
    fr.x.save();
    fr.x.globalAlpha *= a * kIn;
    fr.x.fillStyle = PAL.goldLo;
    fr.x.fillRect(W / 2 - lineHalf, cy - 118, lineHalf * 2, SCALE);
    fr.x.fillRect(W / 2 - lineHalf, cy + 116, lineHalf * 2, SCALE);
    fr.x.restore();

    if (opts.kicker) {
      fr.text(opts.kicker, W / 2, cy - 156, {
        font: 'pixel', size: 24, track: 4, color: PAL.goldHi, a: ss(lt, 0.1, 0.55) * a,
      });
    }
    fr.text(opts.title, W / 2, cy - 6, {
      font: 'pixel', size: opts.size || 108, track: opts.track == null ? 14 : opts.track,
      color: PAL.goldBright, glow: 22, glowColor: PAL.gold, glowA: 0.38, a: kIn * a,
      shadow: 0.85, shadowBlur: 0, shadowY: 6,
    });
    if (opts.sub) {
      fr.text(opts.sub, W / 2, cy + 160, {
        font: 'pixel', size: 32, track: 6, color: PAL.ivory, a: ss(lt, 0.35, 0.85) * a,
      });
    }
  }

  G.VKPix = {
    PW, PH, SCALE, PAL, CAT_PAL_RGB,
    stage, cat, props, bakePixelProp, drawBakedProp,
    spotlight, bokeh, vignette, chapterNav, card, titleCard,
  };
})(window);
