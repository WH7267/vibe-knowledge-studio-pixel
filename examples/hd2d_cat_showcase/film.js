/* HD-2D Cat Multi-Pose & Unified Prop Style-Lock Showcase (8s ZH Sample) */
(function () {
  'use strict';
  const { W, H, fade, ss } = VK;
  const K = VKit;
  const P = VKPix;
  const C = P.PAL;

  const DUR = 8.53; // 4 bars @ 112.9 BPM

  const CHAPTERS = [
    { t: 0,   no: '01', zh: '原创猫八种动作样本', en: '8 CAT POSES' },
    { t: 4.2, no: '02', zh: '配饰比例 & 统一道具画风锁', en: 'ACCESSORIES & PROP LOCK' },
  ];

  const POSES = [
    { pose: 'idle',  zh: '站立待机 · IDLE',  cx: 86,  cy: 112 },
    { pose: 'walk',  zh: '侧身行走 · WALK',  cx: 188, cy: 112 },
    { pose: 'wave',  zh: '高举挥手 · WAVE',  cx: 292, cy: 112 },
    { pose: 'point', zh: '前倾指点 · POINT', cx: 394, cy: 112 },
    { pose: 'think', zh: '歪头思考 · THINK', cx: 86,  cy: 214 },
    { pose: 'shock', zh: '惊讶炸毛 · SHOCK', cx: 188, cy: 214 },
    { pose: 'push',  zh: '俯身推门 · PUSH',  cx: 292, cy: 214 },
    { pose: 'sit',   zh: '乖巧坐姿 · SIT',   cx: 394, cy: 214 },
  ];

  const ACCS = [
    { acc: [],                   zh: '原态（无衣物）',   cx: 88,  cy: 118 },
    { acc: ['glasses'],          zh: '四方黑框眼镜',     cx: 188, cy: 118 },
    { acc: ['bowtie'],           zh: '颈部红金领结',     cx: 292, cy: 118 },
    { acc: ['glasses', 'bowtie'],zh: '黑框眼镜 + 领结',  cx: 392, cy: 118 },
  ];

  function drawPage1(fr, t, a) {
    P.stage(fr, p => {
      p.brickWall(0, 0, P.W, P.H, C.bg1, C.brickDk, C.brickMd);
      for (const item of POSES) {
        p.steppedBox(item.cx - 44, item.cy - 62, 88, 76, C.bg0, C.goldLo, C.woodMd, 0.85);
        P.cat(p, item.cx, item.cy, t, { scale: 1, pose: item.pose });
      }
    });

    for (const item of POSES) {
      P.spotlight(fr, item.cx * 4, (item.cy - 62) * 4, item.cx * 4, (item.cy + 12) * 4, 48, 220, C.goldHi, 0.14 * a);
      fr.text(item.zh, item.cx * 4, (item.cy + 24) * 4, {
        font: 'pixel', size: 22, track: 2, color: C.goldBright, a,
      });
    }

    fr.text('原创 HD-2D 像素猫（2×精细网格 · 整体+10% · 8种动作）', W / 2, 108, {
      font: 'pixel', size: 32, track: 4, color: C.goldBright, a,
    });
  }

  function drawPage2(fr, t, a) {
    P.stage(fr, p => {
      p.brickWall(0, 0, P.W, P.H, C.bg1, C.brickDk, C.brickMd);
      for (const item of ACCS) {
        p.steppedBox(item.cx - 44, item.cy - 62, 88, 76, C.bg0, C.goldLo, C.woodMd, 0.85);
        P.cat(p, item.cx, item.cy, t, { scale: 1, pose: 'idle', acc: item.acc });
      }
      /* Bottom row: 4 unified-shader props sharing 1px #241208 outline & 85/7.5/7.5 palette */
      p.steppedBox(36, 152, 408, 78, C.bg0, C.goldHi, C.goldLo, 0.90);
      P.props.milkTea(p, 96, 214, t, { scale: 1 });
      P.props.soda(p, 192, 214, t, { scale: 1 });
      P.props.tire(p, 288, 212, t, { scale: 1 });
      P.props.hourglass(p, 384, 214, t, { scale: 1 });
    });

    for (const item of ACCS) {
      fr.text(item.zh, item.cx * 4, (item.cy + 26) * 4, {
        font: 'pixel', size: 22, track: 2, color: C.goldBright, a,
      });
    }

    fr.text('配饰等比贴合 & 引擎统一画风锁（任意新道具自动套用同款描边与色板）', W / 2, 108, {
      font: 'pixel', size: 30, track: 3, color: C.goldBright, a,
    });

    const propLabels = [
      { x: 96,  txt: '珍珠奶茶' },
      { x: 192, txt: '易拉罐汽水' },
      { x: 288, txt: '汽车轮胎' },
      { x: 384, txt: '黄金沙漏' },
    ];
    for (const pl of propLabels) {
      fr.text(pl.txt, pl.x * 4, 222 * 4, {
        font: 'pixel', size: 24, track: 2, color: C.ivory, a,
      });
    }
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: { title: 'HD-2D 猫角色动作与道具画风锁样本', style: 'hd2d' },
    draw(fr, t) {
      fr.look.bg = 'flat';
      fr.look.bgo = { color: C.bg0 };
      fr.look.bloom = 0.22;
      fr.look.grain = 0.025;

      const p1A = fade(t, 0, 4.35, 0.25, 0.25);
      const p2A = fade(t, 4.10, DUR, 0.25, 0.55);

      if (p1A > 0.01) fr.g({ a: p1A }, () => drawPage1(fr, t, p1A));
      if (p2A > 0.01) fr.g({ a: p2A }, () => drawPage2(fr, t, p2A));

      P.vignette(fr, 0.65);
      const uiOut = 1 - ss(t, DUR - 0.5, DUR);
      P.chapterNav(fr, t, CHAPTERS, DUR, { lang: 'zh', a: uiOut });
      K.watermark(fr, null, 0.85 * uiOut, { lang: 'zh', topY: 54 });
    },
  });
})();
