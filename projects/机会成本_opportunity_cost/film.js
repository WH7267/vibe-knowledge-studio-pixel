/* 《为什么越爱贪小便宜的人，往往越难变富？—— 机会成本》(30秒 HD-2D 像素中文试片)
 *
 * Style: hd2d (480x270 4x world/props + 960x540 2x hi-res original pixel cat + 1080p lighting)
 * Palette: 85% Warm Obsidian Gold / 7.5% Night Cold Blue / 7.5% Crimson Red Alert
 * Mascot: Original 2x hi-res multi-pose ginger tabby cat (no clothes, square black glasses & bowtie)
 * UI: Top permanent horizontal chapter nav + below-nav cat watermark + large pixel editorial cards + crisp serif bilingual subs
 * Mode: narrated bilingual (?lang=zh | ?lang=en), Edge-TTS timeline-driven + 1-bar snap @ 112.9 BPM
 * Pure deterministic seek(t) — uses VK.hash only, zero cross-frame mutable state.
 */
(function () {
  'use strict';
  const { W, H, lerp, seg, ss, E, fade, hash } = VK;
  const K = VKit;
  const P = VKPix;
  const C = P.PAL;

  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';
  const BPM = 112.9;

  const FALLBACK_SUBS = [
    { id: 'B01', a: 0.35, b: 3.20, zh: '你以为{免费}的东西，其实{!最贵}。', en: 'What looks {free} often costs {!the most}.' },
    { id: 'B02', a: 3.45, b: 8.30, zh: '省五块优惠券凑单半小时，你其实亏掉一笔{!隐形巨款}。', en: 'Spending 30 minutes to save $5 loses a {!hidden fortune}.' },
    { id: 'B03', a: 8.55, b: 13.00, zh: '世上没有免费的午餐，经济学管这叫{机会成本}。', en: 'Nothing is truly free—economists call this {Opportunity Cost}.', big: 1 },
    { id: 'B04', a: 13.25, b: 18.00, zh: '周末排队两小时领零元奶茶，表面花了{零元}；', en: 'Queuing 2 hours for a free milk tea costs {$0} in cash;' },
    { id: 'B05', a: 18.25, b: 22.90, zh: '但被你放弃的休息或副业，才是{!真实标价}。', en: 'yet the rest or income you gave up is its {!real price tag}.' },
    { id: 'B06', a: 23.15, b: 26.80, zh: '所谓免费，只是用{!你的人生}买单。', en: 'Free just means you paid with {!your life} instead of cash.', big: 1 },
  ];

  const TL = VK.loadTimeline(LANG);
  const SUBS = VK.subsFromTimeline(TL, FALLBACK_SUBS);
  const BEAT_MAP = Object.fromEntries(SUBS.map((s, idx) => [s.id || `B${String(idx + 1).padStart(2, '0')}`, s]));
  const bt = id => BEAT_MAP[id] || SUBS[0];

  const LAST_BEAT_END = Math.max(0, ...SUBS.map(s => s.b), (TL && TL.total_dur) || 0);
  const CONTENT_END = LAST_BEAT_END + 1.8;
  const T = VK.snapBars(CONTENT_END, BPM, 1);
  const DUR = T.dur;

  const CHAPTERS = [
    { t: 0,           no: '01', zh: '隐形标价', en: 'HIDDEN BILL' },
    { t: bt('B03').a, no: '02', zh: '机会成本', en: 'OPPORTUNITY COST' },
    { t: bt('B04').a, no: '03', zh: '分叉之门', en: 'FORKED DOORS' },
    { t: bt('B06').a, no: '04', zh: '人生买单', en: 'TRUE PRICE' },
  ];

  function drawHourglassDissolve(p, cx, cy, shatterK, a = 1) {
    const rise = shatterK * 30;
    const fadeOut = (1 - shatterK * 0.85) * a;
    for (let i = 0; i < 64; i++) {
      const h1 = hash(i * 19 + 3), h2 = hash(i * 31 + 7);
      const px = cx + (h1 - 0.5) * (22 + shatterK * 38);
      const py = cy + (h2 - 0.5) * 36 - rise * (0.4 + h1);
      const col = i % 3 === 0 ? C.coldIce : i % 3 === 1 ? C.mute : C.coldLight;
      p.fill(px, py, 2, 2, col, fadeOut * (0.4 + 0.6 * h2));
    }
  }

  function drawCoupon(p, x, y, w, h, accent = C.goldHi, a = 1) {
    p.steppedBox(x, y, w, h, C.bg2, accent, C.goldLo, a);
    p.fill(x + 2, y + 2, 3, h - 4, accent, 0.45 * a);
  }

  /* ---------- Scene 1A: Convenience Counter & Giant Life-Bill Receipt (0..B02.a) ---------- */
  function drawScene1A(fr, t, a, b01) {
    const lt = t;
    const scanAt = b01.a + 1.15;
    const scanK = E.out2(ss(t, scanAt, scanAt + 0.65));
    const shockK = ss(t, scanAt + 0.15, scanAt + 0.45);

    const walkK = E.out2(seg(lt, 0.05, 1.0));
    const catX = lerp(74, 148, walkK);

    P.stage(fr, p => {
      p.brickWall(0, 0, P.W, 198, C.bg1, C.brickDk, C.brickMd);
      p.perspectiveFloor(198, P.H, 240, { cBase: C.bg0, cLine: C.woodDk });

      /* Night cold blue window on left wall (7.5% accent) */
      p.steppedBox(20, 40, 62, 52, C.coldDeep, C.woodMd, C.goldLo);
      p.fill(24, 44, 54, 44, C.coldDark);
      for (let i = 0; i < 8; i++) {
        p.dot(28 + Math.round(hash(i * 7) * 44), 48 + Math.round(hash(i * 11) * 32), C.coldIce, 0.85);
      }
      p.fill(50, 42, 2, 46, C.woodDk);
      p.fill(22, 65, 58, 2, C.woodDk);

      /* Hanging warm lamp */
      p.fill(259, 0, 2, 26, C.goldLo);
      p.fill(246, 26, 28, 6, C.gold);
      p.fill(252, 32, 16, 3, C.goldBright);

      /* Wooden checkout counter */
      p.fill(198, 142, 232, 56, C.woodDk);
      p.fill(194, 138, 240, 6, C.woodLt);
      p.fill(198, 144, 232, 2, C.gold);

      /* Large Pixel Cash Register */
      p.steppedBox(212, 92, 92, 46, C.bg2, C.goldHi, C.goldLo);
      p.fill(220, 100, 76, 24, shockK > 0.3 ? C.redDark : C.coldDeep);

      /* HUGE unrolling pixel bill receipt (84x130 logical px = 336x520 px!) */
      const recLen = Math.round(scanK * 130);
      if (recLen > 4) {
        p.fill(326, 76, 84, recLen, C.ivory);
        p.fill(326, 76, 2, recLen, C.mute);
        p.fill(408, 76, 2, recLen, C.mute);
        for (let z = 0; z < 84; z += 6) {
          p.fill(326 + z, 74, 3, 2, C.ivory);
        }
        if (recLen > 28) p.fill(338, 100, 58, 2, C.redBright);
        if (recLen > 42) p.fill(336, 114, 62, 1, C.mute);
      }

      /* Scanner beam flash */
      if (t >= scanAt && t < scanAt + 0.65) {
        p.line(212, 120, catX + 22, 162, C.redGlow, 0.95);
        p.circle(catX + 22, 162, 3, C.redBright, C.ivory, 0.95);
      }

      /* Multi-pose 2x Hi-Res Pixel Cat (walks in, then shocks at giant bill!) */
      const pose = shockK > 0.25 ? 'shock' : (walkK < 0.98 ? 'walk' : 'point');
      P.cat(p, catX, 208, t, {
        scale: 1,
        pose,
        acc: shockK > 0.25 ? ['glasses', 'alert'] : ['glasses'],
      });

      /* Big coupon held in front of cat before shock */
      if (shockK < 0.65) {
        drawCoupon(p, catX + 20, 156 - Math.round(shockK * 14), 42, 22, C.goldBright, 1 - shockK);
      }
    });

    /* 1080p volumetric spotlights */
    P.spotlight(fr, 260 * 4, 140, 260 * 4, 840, 76, 860, C.goldHi, 0.22 * a);
    if (shockK > 0.2) {
      P.spotlight(fr, 368 * 4, 240, 368 * 4, 860, 80, 420, C.redBright, 0.16 * shockK * a);
    }

    /* Crystal-clear 1080p pixel labels on Register, Coupon & Giant Receipt */
    fr.text(
      shockK > 0.3 ? (LANG === 'en' ? 'REAL BILL' : '实际扣款') : (LANG === 'en' ? 'SCAN: $0' : '扫码：¥0'),
      258 * 4, 112 * 4,
      { font: 'pixel', size: 30, track: 2, color: shockK > 0.3 ? C.redGlow : C.goldBright, a }
    );

    if (shockK < 0.65) {
      fr.text(
        LANG === 'en' ? 'FREE $0' : '免费 ¥0',
        (catX + 41) * 4, (167 - Math.round(shockK * 14)) * 4,
        { font: 'pixel', size: 26, color: C.goldBright, a: (1 - shockK) * a }
      );
    }

    const recLen = Math.round(scanK * 130);
    if (recLen > 28) {
      fr.text(LANG === 'en' ? 'PRICE: $0' : '标价 ¥0', 368 * 4, 100 * 4, {
        font: 'pixel', size: 28, color: C.dim, a,
      });
    }
    if (recLen > 62) {
      fr.text(LANG === 'en' ? 'CHARGED:' : '实扣代价', 368 * 4, 130 * 4, {
        font: 'pixel', size: 28, color: C.redMid, a,
      });
    }
    if (recLen > 92) {
      fr.text(LANG === 'en' ? '-30 MIN' : '-30 分钟', 368 * 4, 160 * 4, {
        font: 'pixel', size: 44, color: C.redMid, a,
      });
    }
    if (recLen > 116) {
      fr.text(LANG === 'en' ? 'OF LIFE' : '你的人生', 368 * 4, 189 * 4, {
        font: 'pixel', size: 34, color: C.redDark, a,
      });
    }
  }

  /* ---------- Scene 1B: Balance Scale — 5 RMB Coupon vs 30 Min Gold Sand (B02) ---------- */
  function drawScene1B(fr, t, a, b02) {
    const lt = t - b02.a;
    const slam = E.outBack(seg(lt, 0.95, 1.55), 0.7);
    const tilt = lerp(-0.18, 0.34, slam);
    const bounceFly = seg(lt, 1.15, 2.2);
    const sx = 204;

    P.stage(fr, p => {
      p.brickWall(0, 0, P.W, 198, C.bg1, C.brickDk, C.brickMd);
      p.perspectiveFloor(198, P.H, sx, { cBase: C.bg0, cLine: C.woodDk });

      /* Cold night blue arched niche behind scale (7.5%) */
      p.fill(sx - 54, 48, 108, 150, C.coldDeep, 0.72);
      p.outlineBox(sx - 54, 48, 108, 150, null, C.coldMid, 0.85);

      /* Pedestal & Brass Scale Stand */
      p.fill(sx - 30, 180, 60, 22, C.woodDk);
      p.fill(sx - 34, 178, 68, 4, C.woodLt);
      p.fill(sx - 3, 88, 6, 90, C.goldLo);
      p.fill(sx - 1, 88, 2, 90, C.goldHi);
      p.circle(sx, 86, 4, C.goldBright, C.goldLo);

      /* Tilted pixel scale beam */
      const arm = 54;
      const lx = sx - Math.round(Math.cos(tilt) * arm);
      const ly = 86 - Math.round(Math.sin(tilt) * arm);
      const rx = sx + Math.round(Math.cos(tilt) * arm);
      const ry = 86 + Math.round(Math.sin(tilt) * arm);
      p.line(lx, ly, rx, ry, C.goldBright);
      p.line(lx, ly + 1, rx, ry + 1, C.goldLo);

      /* Left pan (light ¥5/$5 coupons) */
      const lPanY = ly + 32;
      p.line(lx, ly, lx - 12, lPanY, C.goldLo);
      p.line(lx, ly, lx + 12, lPanY, C.goldLo);
      p.fill(lx - 18, lPanY, 36, 4, C.goldHi);
      const flyOff = Math.round(bounceFly * 20);
      drawCoupon(p, lx - 16, lPanY - 17 - flyOff, 32, 15, C.mute, 1 - bounceFly * 0.35);

      /* Right pan (ONE heavy golden time grain) */
      const rPanY = ry + 32;
      p.line(rx, ry, rx - 12, rPanY, C.goldLo);
      p.line(rx, ry, rx + 12, rPanY, C.goldLo);
      p.fill(rx - 18, rPanY, 36, 4, C.goldHi);
      const grainDrop = E.in2(seg(lt, 0.35, 0.98));
      const gy = lerp(34, rPanY - 12, grainDrop);
      p.circle(rx, gy, 8, C.goldBright, C.gold);
      p.dot(rx - 2, gy - 2, C.ivory);

      /* Cat actively pointing at the heavy scale */
      P.cat(p, 74, 212, t, { scale: 1, pose: slam > 0.5 ? 'point' : 'think', acc: 'glasses' });
    });

    const lPanY = 86 - Math.round(Math.sin(tilt) * 54) + 32;
    const lx = sx - Math.round(Math.cos(tilt) * 54);
    const flyOff = Math.round(bounceFly * 20);
    fr.text(LANG === 'en' ? '$5' : '¥5', lx * 4, (lPanY - 9 - flyOff) * 4, {
      font: 'pixel', size: 28, color: C.ivory, a: (1 - bounceFly * 0.35) * a,
    });

    P.spotlight(fr, sx * 4, 0, sx * 4, 860, 120, 740, C.goldHi, 0.22 * a);

    /* Large Crisp Pixel Editorial Comparison Card */
    const cardK = ss(lt, 0.75, 1.35);
    if (cardK > 0.01) {
      P.card(fr, 1470, 495, 680, 330, { a: cardK * a, border: C.goldHi });
      fr.text(LANG === 'en' ? 'SURFACE vs HIDDEN BILL' : '表面赚到   vs   隐形亏损', 1470, 386, {
        font: 'pixel', size: 28, track: 3, color: C.mute, a: cardK * a,
      });
      fr.text(LANG === 'en' ? '+ $5 Coupon' : '+ ¥5 优惠券', 1470, 476, {
        font: 'pixel', size: 42, track: 3, color: C.goldHi, a: cardK * a,
      });
      fr.text(LANG === 'en' ? '- 30 Min of Life' : '- 30 分钟生命', 1470, 574, {
        font: 'pixel', size: 46, track: 3, color: C.redBright, a: cardK * a,
      });
    }
  }

  /* ---------- Scene 2: Title Card — Opportunity Cost (B03) ---------- */
  function drawScene2Title(fr, t, a, b03) {
    const lt = t - b03.a;
    P.stage(fr, p => {
      p.brickWall(0, 0, P.W, 198, C.bg1, C.brickDk, C.brickMd);
      p.perspectiveFloor(198, P.H, 240, { cBase: C.bg0, cLine: C.woodDk });

      /* Cat sitting cheerfully with wave on left plinth */
      P.cat(p, 96, 214, t, { scale: 1, pose: lt < 1.6 ? 'wave' : 'sit', acc: ['glasses', 'bowtie'] });

      /* Floating pixel gold & blue motes */
      for (let i = 0; i < 20; i++) {
        const mx = Math.round(hash(i * 13) * P.W);
        const my = Math.round((hash(i * 29) * 186 - lt * 12) % 186);
        p.dot(mx, my < 0 ? my + 186 : my, i % 5 === 0 ? C.coldIce : C.goldHi, 0.75);
      }
    });

    P.bokeh(fr, t, [
      { x: 420, y: 400, r: 220, col: C.gold, a: 0.12 },
      { x: 1500, y: 420, r: 200, col: C.coldLight, a: 0.08 },
    ]);
    P.titleCard(fr, lt, {
      a,
      cy: 430,
      kicker: LANG === 'en' ? 'NO.10 · BEHAVIORAL ECONOMICS' : 'NO.10 · 经济学核心直觉',
      title: LANG === 'en' ? 'OPPORTUNITY COST' : '机会成本',
      size: LANG === 'en' ? 88 : 136,
      track: LANG === 'en' ? 6 : 18,
      sub: LANG === 'en' ? 'WHAT LOOKS FREE COSTS THE MOST' : '你以为免费的，其实最贵',
    });
  }

  /* ---------- Scene 3: 2.5D Hallway Forked Doors + Unified Boba Tea & Hourglass (B04 + B05) ---------- */
  function drawScene3Doors(fr, t, a, b04, b05) {
    const lt = t - b04.a;
    const openK = E.out3(seg(t, b04.a + 0.85, b04.a + 2.0));
    const shatterK = E.io3(seg(t, b05.a + 0.2, b05.b - 0.3));

    P.stage(fr, p => {
      p.brickWall(0, 0, P.W, 198, C.bg1, C.brickDk, C.brickMd);
      p.perspectiveFloor(198, P.H, 240, { cBase: C.bg0, cLine: C.woodDk });

      /* Left Doorframe: FREE MILK TEA (85% Warm Amber Gold) */
      p.steppedBox(66, 70, 98, 128, C.bg0, C.goldHi, C.goldLo);
      p.fill(72, 76, 86, 120, C.woodDk);
      const doorW = Math.round(lerp(86, 12, openK));
      p.fill(72, 76, doorW, 120, C.woodMd);
      p.fill(72 + doorW - 3, 76, 3, 120, C.gold);
      if (openK > 0.2) {
        p.fill(92, 174, 46, 8, C.woodLt);
        P.props.milkTea(p, 115, 174, t, { scale: 1, a: openK });
      }
      p.steppedBox(66, 46, 98, 20, C.bg1, C.goldHi, C.goldLo);

      /* Right Doorframe: 2H POTENTIAL (Golden -> 7.5% Cold Night Blue + Shatter) */
      const rightBorder = shatterK > 0.1 ? C.coldLight : C.goldHi;
      const rightBg = shatterK > 0.1 ? C.coldDeep : C.bg2;
      p.steppedBox(316, 70, 98, 128, rightBg, rightBorder, C.coldMid);
      p.fill(322, 76, 86, 120, rightBg);
      p.fill(342, 174, 46, 8, shatterK > 0.2 ? C.coldMid : C.woodLt);
      if (shatterK <= 0.05) {
        P.props.hourglass(p, 365, 174, t, { scale: 1 });
      } else {
        drawHourglassDissolve(p, 365, 146, shatterK, 1);
      }
      p.steppedBox(316, 46, 98, 20, C.bg1, rightBorder, C.coldMid);

      /* Cat pushes toward left door first, then stands shocked looking at right door */
      const catX = lerp(218, 198, E.out2(seg(lt, 0.1, 1.3)));
      const pushEnd = openK > 0.85;
      const catPose = shatterK > 0.25 ? 'shock' : (!pushEnd ? (lt < 0.8 ? 'walk' : 'push') : 'idle');
      P.cat(p, shatterK > 0.25 ? 240 : catX, 214, t, {
        scale: 1,
        flipX: shatterK <= 0.25,
        pose: catPose,
        acc: shatterK > 0.25 ? ['glasses', 'alert'] : ['glasses'],
      });
    });

    /* Dual Spotlights: warm gold left vs 7.5% cold night blue right */
    P.spotlight(fr, 115 * 4, 180, 115 * 4, 860, 100, 480, C.goldHi, 0.22 * a);
    P.spotlight(fr, 365 * 4, 180, 365 * 4, 860, 100, 480, shatterK > 0.15 ? C.coldLight : C.goldHi, 0.24 * a);

    /* Big Crisp 1080p Pixel Door Signs */
    fr.text(LANG === 'en' ? 'FREE MILK TEA $0' : '免费奶茶 ¥0', 115 * 4, 56 * 4, {
      font: 'pixel', size: 28, color: C.goldBright, a,
    });
    fr.text(LANG === 'en' ? '2H POTENTIAL' : '2 小时可能性', 365 * 4, 56 * 4, {
      font: 'pixel', size: 28, color: shatterK > 0.2 ? C.coldIce : C.goldBright, a,
    });

    /* Top editorial pixel formula card */
    const cardA = ss(lt, 0.2, 0.8) * a;
    P.card(fr, W / 2, 134, 880, 82, { a: cardA, border: C.goldHi });
    fr.text(
      LANG === 'en' ? 'OPPORTUNITY COST = BEST OPTION GIVEN UP' : '机会成本 = 你所放弃的最高价值',
      W / 2, 134,
      { font: 'pixel', size: 34, track: 3, color: C.goldBright, a: cardA }
    );

    /* Big Crimson Alert Stamp over right doorway */
    if (shatterK > 0.22) {
      const stampA = ss(shatterK, 0.22, 0.5) * a;
      P.card(fr, 365 * 4, 736, 410, 92, { a: stampA, border: C.redBright, corner: C.redDark });
      fr.text(LANG === 'en' ? 'COST: -2 HOURS' : '隐形代价：-2 小时', 365 * 4, 736, {
        font: 'pixel', size: 34, track: 2, color: C.redGlow, a: stampA,
      });
    }
  }

  /* ---------- Scene 4: Final Editorial Summary Card & Thinking Cat Closer (B06 + Outro) ---------- */
  function drawScene4Summary(fr, t, a, b06) {
    const lt = t - b06.a;
    const cardK = E.out3(seg(lt, 0, 0.65));

    P.stage(fr, p => {
      p.brickWall(0, 0, P.W, 200, C.bg1, C.brickDk, C.brickMd);
      p.perspectiveFloor(200, P.H, 240, { cBase: C.bg0, cLine: C.woodDk });

      p.fill(0, 198, P.W, 2, C.coldMid, 0.45);

      P.cat(p, 92, 214, t, {
        scale: 1,
        pose: lt < 1.8 ? 'think' : 'point',
        acc: ['glasses', 'bowtie'],
      });
    });

    P.spotlight(fr, 1180, 0, 1180, 880, 200, 1020, C.goldHi, 0.20 * a);
    P.bokeh(fr, t, [
      { x: 460, y: 480, r: 160, col: C.gold, a: 0.10 },
      { x: 1560, y: 420, r: 180, col: C.coldLight, a: 0.08 },
    ]);

    P.card(fr, 1210, 485, 1060, 390, { a: cardK * a, border: C.goldHi });
    fr.text(LANG === 'en' ? 'BEFORE YOUR NEXT "FREE" CHOICE' : '做决定前 · 先算这笔隐形账', 1210, 344, {
      font: 'pixel', size: 30, track: 4, color: C.mute, a: cardK * a,
    });

    fr.x.save();
    fr.x.globalAlpha *= cardK * a * 0.45;
    fr.x.fillStyle = C.goldLo;
    fr.x.fillRect(1208, 400, 4, 170);
    fr.x.restore();

    fr.text(LANG === 'en' ? 'CASH PRICE' : '账面价格', 950, 434, {
      font: 'pixel', size: 28, track: 3, color: C.goldHi, a: cardK * a,
    });
    fr.text(LANG === 'en' ? '$0' : '¥0', 950, 520, {
      font: 'pixel', size: 84, track: 4, color: C.goldBright, a: cardK * a,
    });

    fr.text(LANG === 'en' ? 'TRUE COST' : '真实代价', 1470, 434, {
      font: 'pixel', size: 28, track: 3, color: C.redBright, a: cardK * a,
    });
    fr.text(LANG === 'en' ? 'YOUR LIFE' : '你的人生', 1470, 520, {
      font: 'pixel', size: 62, track: 4, color: C.redGlow, a: cardK * a,
    });

    fr.text(
      LANG === 'en' ? '"What am I giving up to get this?"' : '“为了选它，我放弃了什么？”',
      1210, 628,
      { font: 'pixel', size: 32, track: 3, color: C.ivory, a: ss(lt, 0.4, 1.0) * a }
    );
  }

  /* ---------- Main Film Driver ---------- */
  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '机会成本 (30s HD-2D 像素试片)',
      enTitle: 'Opportunity Cost (30s HD-2D Pilot)',
      style: 'hd2d',
      bpm: BPM,
      bars: T.bars,
      exportZh: '机会成本_像素试片30s',
      exportEn: 'Opportunity_Cost_Pixel_Pilot30s',
    },
    draw(fr, t) {
      fr.look.bg = 'flat';
      fr.look.bgo = { color: C.bg0 };
      fr.look.bloom = 0.24;
      fr.look.grain = 0.03;

      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06');

      const s1aA = fade(t, 0, b02.a + 0.15, 0.25, 0.3);
      const s1bA = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.3);
      const s2A  = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.3);
      const s3A  = fade(t, b04.a - 0.15, b06.a + 0.15, 0.3, 0.3);
      const s4A  = fade(t, b06.a - 0.15, DUR, 0.35, 0.75);

      if (s1aA > 0.01) fr.g({ a: s1aA }, () => drawScene1A(fr, t, s1aA, b01));
      if (s1bA > 0.01) fr.g({ a: s1bA }, () => drawScene1B(fr, t, s1bA, b02));
      if (s2A  > 0.01) fr.g({ a: s2A  }, () => drawScene2Title(fr, t, s2A, b03));
      if (s3A  > 0.01) fr.g({ a: s3A  }, () => drawScene3Doors(fr, t, s3A, b04, b05));
      if (s4A  > 0.01) fr.g({ a: s4A  }, () => drawScene4Summary(fr, t, s4A, b06));

      P.vignette(fr, 0.78);

      fr.sfx(b01.a + 1.15, 'stamp', { gain: 0.75 });
      fr.sfx(b02.a + 1.00, 'thud', { gain: 0.85 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b04.a + 0.90, 'tick', { gain: 0.65 });
      fr.sfx(b05.a + 0.20, 'rise', { gain: 0.6 });
      fr.sfx(b06.a, 'chord', { gain: 0.7 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      P.chapterNav(fr, t, CHAPTERS, DUR, { lang: LANG, a: uiOut });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG, topY: 54 });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
