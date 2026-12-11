/* 《苏格拉底：一切皆浮云的真相》
 * Socrates: The Art of Letting Go
 *
 * Style: gilt (鎏金暗场 · 黑曜石底 · 鎏金 · 朱红)
 * Mode: silent bilingual (?lang=zh | ?lang=en), dual-line subtitles via K.subs
 * Duration: snapped to 4-bar phrases @ 112.9 BPM via VK.snapBars (100 bars = 212.58s)
 * Pure deterministic seek(t) — uses VK.hash/VK.rng only, zero cross-frame mutable state.
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rng, rgba, mix } = VK;
  const K = VKit;

  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';

  const BPM = 112.9;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 4;
  const bT = bar => bar * BAR;

  const CONTENT_END = bT(98.5);
  const T = VK.snapBars(CONTENT_END, BPM, 4);
  const DUR = T.dur; // 100 bars = 212.58s

  const PAL = {
    bg: '#0B0907',
    card: '#15110D',
    cardBorder: '#3B2F20',
    ink: '#E8E3D9',
    ivory: '#F1E8D6',
    dim: '#C4BBB1',
    mute: '#94908B',
    gold: '#DDBD74',
    goldHi: '#F4E0B7',
    goldLo: '#9E7735',
    red: '#D9583C',
    seal: '#C94027',
    emerald: '#4E9F76',
    ice: '#7CC6D9',
  };

  const SUBS = [
    /* Act I-A: Hook — Open Prison Door (Bars 0 - 7) */
    {
      a: 0.35, b: bT(3.4) - 0.08,
      zh: '监狱大门已经敞开，逃跑计划万无一失——但苏格拉底{拒绝迈出那一步}。',
      en: 'The prison doors were wide open, escape guaranteed—yet Socrates {refused to walk out}.',
    },
    {
      a: bT(3.4), b: bT(6.9),
      zh: '不是愚蠢，而是他早已看穿：在真理面前，{!五百张判他死刑的嘴}连尘埃都算不上。',
      en: 'Not out of folly, but because next to truth, the {!500 voices condemning him} were mere dust.',
    },
    /* Act I-B: Title Card (Bars 7 - 11) */
    {
      a: bT(7.1), b: bT(10.85),
      zh: '为什么你活得这么累？两千年前的雅典石匠之子，早就看透了{“他人评价”的陷阱}。',
      en: 'Why do you care so much? What Socrates knew about escaping {other people’s opinions}.',
      big: 1,
    },
    /* Act II: Stage 1 — Stone-Mason's Son & Feather vs. Boulder (Bars 11 - 31) */
    {
      a: bT(11.1), b: bT(14.5) - 0.08,
      zh: '这位石匠之子放弃稳定生计，终日在集市用{“追问”}刺痛雅典权贵。',
      en: 'The stone-mason’s son left a steady trade to {question} Athens’ elite in the marketplace.',
    },
    {
      a: bT(14.5), b: bT(18.0) - 0.08,
      zh: '面对 {!500 人陪审团}的死刑判决与朋友安排好的越狱，他选择留下来。',
      en: 'Sentenced to death by {!500 jurors} and offered a guaranteed escape, he chose to stay.',
    },
    {
      a: bT(18.2), b: bT(22.0) - 0.08,
      zh: '真正的“看淡一切”，是在拥有退路时依然选择{忠于本心}。',
      en: 'True detachment isn’t having no options—it’s choosing {integrity} when an exit exists.',
    },
    {
      a: bT(22.0), b: bT(25.8) - 0.08,
      zh: '流言与死刑票像五百根轻飘飘的鹅毛，压不翻一块名为{“自我准则”}的巨石。',
      en: '500 condemning voices are weightless feathers against a solid boulder of {principle}.',
    },
    {
      a: bT(26.0), b: bT(30.8),
      zh: '他饮下毒芹汁，用生命证明：{“一切皆浮云”}不是认命，而是把生命从别人嘴里抢回来。',
      en: 'Drinking hemlock, he proved: {“everything is fleeting”} means reclaiming life from others’ mouths.',
    },
    /* Act III: Stage 2 — Modern KPI & Dichotomy of Control (Bars 31 - 55) */
    {
      a: bT(31.2), b: bT(34.2) - 0.08,
      zh: '现代人之所以活得这么累，是因为把{!不可控的他人评价}当成了人生 KPI。',
      en: 'Modern exhaustion starts when we make {!uncontrollable opinions} our personal KPI.',
    },
    {
      a: bT(34.2), b: bT(37.0) - 0.08,
      zh: '一条差评、一次冷眼、一句议论，就能瞬间抽干你的全部精力。',
      en: 'One bad comment, one cold stare, one rumor—and your energy drains to zero.',
    },
    {
      a: bT(37.2), b: bT(41.5) - 0.08,
      zh: '斯多葛哲学家{爱比克泰德}在《手册》中点破真相：世间万物只分两类——',
      en: 'Stoic philosopher {Epictetus} revealed the law: the world divides strictly into two halves—',
    },
    {
      a: bT(41.5), b: bT(45.8) - 0.08,
      zh: '圈内是你{能控制的行动与念头}；圈外是你{!无法控制的外界评价与生死}。',
      en: 'Inside: {actions and thoughts you control}. Outside: {!judgments and fate you cannot}.',
    },
    {
      a: bT(46.0), b: bT(50.3) - 0.08,
      zh: '伸手去抓圈外的影子，精力瞬间跌进红区；',
      en: 'Reach outside the chalk circle for those shadows, and your mental energy crashes;',
    },
    {
      a: bT(50.3), b: bT(54.8),
      zh: '把双手收回圈内，{绝对的心理自由}立刻重启。',
      en: 'Pull your hands back inside the circle, and {total mental freedom} returns.',
    },
    /* Act IV: Stage 3 — Compass Filter & Hourglass Ripples (Bars 55 - 79) */
    {
      a: bT(55.2), b: bT(59.8) - 0.08,
      zh: '真正的强大不是把世界静音，而是在沙暴喧嚣中依然{握紧自己的方向盘}。',
      en: 'Real strength isn’t muting the world—it’s {gripping your steering wheel} inside the storm.',
    },
    {
      a: bT(59.8), b: bT(64.8) - 0.08,
      zh: '只放行针对具体行为、可改进的{有效反馈}；把情绪宣泄与贴标签的{!无关噪音}挡在门外。',
      en: 'Let in actionable {constructive feedback}; deflect {!emotional projection and noise} at the gate.',
    },
    {
      a: bT(65.2), b: bT(71.8) - 0.08,
      zh: '两千多年过去，投出死刑石子的{!五百人早已化作尘土}，没有一个名字被记住。',
      en: 'Two millennia later, the {!500 jurors vanished into dust}—not a single name remembered.',
    },
    {
      a: bT(71.8), b: bT(78.8),
      zh: '而那个被审判的灵魂，一滴追问激起永恒涟漪，{穿越两千年}仍在回响。',
      en: 'Yet the soul they judged sent a single drop of inquiry {echoing across two millennia}.',
    },
    /* Act V: Stage 4 — Three Bedtime Questions & Finale (Bars 79 - 100) */
    {
      a: bT(79.2), b: bT(82.4) - 0.08,
      zh: '把宏大哲学降维成每天三分钟的{睡前三问复盘法}，收回被偷走的注意力：',
      en: 'Distill grand philosophy into a 3-minute {bedtime ritual} to reclaim your focus:',
    },
    {
      a: bT(82.4), b: bT(85.3) - 0.08,
      zh: '第一问：今天我有哪些行动，是真正{忠于内心}的？',
      en: 'Question 1: Which actions today truly {aligned with my values}?',
    },
    {
      a: bT(85.3), b: bT(88.2) - 0.08,
      zh: '第二问：我把多少精力，浪费在了{!无法控制的他人看法}上？',
      en: 'Question 2: How much energy did I waste on {!opinions I cannot control}?',
    },
    {
      a: bT(88.2), b: bT(91.0) - 0.08,
      zh: '第三问：明天有什么事，即使{没人鼓掌}我也愿意去做？',
      en: 'Question 3: What will I do tomorrow even if {nobody applauds}?',
    },
    {
      a: bT(91.5), b: bT(98.5),
      zh: '凡是你控制不了的评价，{!统统归零}；凡是你做得出的行动，{才是资产}。',
      en: 'Every opinion beyond your control {!counts as zero}; every action within your power {is your asset}.',
      big: 1,
    },
  ];

  const I18N = {
    zh: {
      marks: [
        { t: 0,      no: '00', zh: '拒绝越狱',     en: 'THE OPEN DOOR · 399 BC' },
        { t: bT(11), no: '01', zh: '鹅毛与巨石',   en: 'FEATHER VS. BOULDER' },
        { t: bT(31), no: '02', zh: '控制二分法',   en: 'DICHOTOMY OF CONTROL' },
        { t: bT(55), no: '03', zh: '噪音与回声',   en: 'FILTER & 2,400-YR ECHO' },
        { t: bT(79), no: '04', zh: '睡前三问',     en: 'THREE BEDTIME QUESTIONS' },
      ],
      titleLa: "ATHENS · 399 BC · PLATO'S CRITO",
      titleMain: '一切皆浮云',
      titleSize: 164,
      titleTrack: 26,
      titleSub: '苏格拉底如何用生命刺破“他人评价”的陷阱',
      escapePath: '逃往色萨利 · 万无一失',
      prisonLabel: '雅典狱室 · 公元前 399 年',
      dustCount: '500 票死刑声浪 → 化为尘埃',
      masonTitle: '公元前 399 年 · 雅典公民法庭（500 人陪审团）',
      masonRole: '石匠之子 · 放弃安稳生计 · 在集市追问真理',
      masonSeal: '死刑',
      scaleHeader: '隐喻一：天平上的鹅毛与巨石 · FEATHER VS. BOULDER',
      panLeftTitle: '500 名陪审员与流言（轻如鹅毛）',
      panRightTitle: '自我准则与真理（重若巨石）',
      featherTags: ['异端指控', '500 票死刑', '权贵嘲讽', '世俗流言', '生死威胁'],
      boulderText: '本心准则',
      hemlockLabel: '饮下毒芹汁 · 从容赴死',
      kpiHeader: '为什么现代人活得这么累？错把“他评”当成人生 KPI',
      kpiTags: ['他人点赞', '流言蜚语', '面子焦虑', '莫名差评'],
      kpiGauge: '精神能量 · MENTAL ENERGY',
      circleHeader: '爱比克泰德《手册》1.1（公元 108 年）· 控制二分法',
      inCircleTitle: '圈内 · 100% 可控区',
      inCircleItems: ['自己的行动', '当下的念头', '坚守的选择'],
      outCircleTitle: '圈外 · 0% 不可控区',
      outCircleItems: ['他人评价', '虚无名声', '外界生死'],
      reachWarn: '伸手抓圈外影子 → 内耗归零',
      pullBackOk: '收回圈内行动 → 心理自由',
      compassHeader: '隐喻四：沙暴中的指南针 · 过滤有效反馈与无关噪音',
      compassNorth: '本心正北',
      feedbackTitle: '有效反馈 · 放行',
      feedbackDesc: '针对具体行为 + 可改进路径',
      noiseTitle: '无关噪音 · 弹开',
      noiseDesc: '情绪宣泄 + 立场标签',
      echoHeader: '隐喻三：沙漏中的石子 vs. 穿越两千年的回声',
      hourglassTitle: '500 枚死刑投票石子',
      hourglassSub: '0 个陪审员名字被记住',
      rippleTitle: '苏格拉底的一滴追问',
      rippleSub: '399 BC → 108 AD → 2026 · 永恒回响',
      bedHeader: '破局行动：每天 3 分钟「睡前三问复盘法」',
      bedGauge: '注意力回收 · FOCUS RECLAIMED',
      qCards: [
        { n: '01', t: '今天我有哪些行动，是真正忠于内心的？', sub: '锚定圈内行动 · 确认自我资产' },
        { n: '02', t: '我把多少精力，浪费在无法控制的他人看法上？', sub: '识别情绪漏斗 · 切断无谓内耗' },
        { n: '03', t: '明天有什么事，即使没人鼓掌我也愿意去做？', sub: '锁定内在罗盘 · 重掌人生方向盘' },
      ],
      endTag: 'SOCRATES (399 BC) · EPICTETUS (108 AD) · VIBE CATPEDIA',
      endTitle: '“一切都是浮云”不是认命，而是把生命从别人嘴里抢回来',
      endSub: '控制不了的评价统统归零 · 做得出的行动才是资产',
    },
    en: {
      marks: [
        { t: 0,      no: '00', zh: 'THE OPEN DOOR',       en: 'ATHENS · 399 BC' },
        { t: bT(11), no: '01', zh: 'FEATHER VS. BOULDER', en: 'INTEGRITY ON THE SCALE' },
        { t: bT(31), no: '02', zh: 'CHALK CIRCLE',        en: 'DICHOTOMY OF CONTROL' },
        { t: bT(55), no: '03', zh: 'FILTER & ECHO',       en: 'COMPASS & 2,400-YR RIPPLES' },
        { t: bT(79), no: '04', zh: 'BEDTIME RITUAL',      en: 'THREE QUESTIONS' },
      ],
      titleLa: "ATHENS · 399 BC · PLATO'S CRITO",
      titleMain: 'LET IT ALL GO',
      titleSize: 118,
      titleTrack: 10,
      titleSub: 'WHY SOCRATES REFUSED A JAILBREAK TO PROVE ONE TRUTH',
      escapePath: 'SAFE EXILE TO THESSALY',
      prisonLabel: 'ATHENS PRISON · 399 BC',
      dustCount: '500 CONDEMNING VOICES → DUST',
      masonTitle: '399 BC · ATHENIAN ASSEMBLY (500-CITIZEN JURY)',
      masonRole: "STONE-MASON'S SON · QUESTIONED ATHENS' ELITE IN THE AGORA",
      masonSeal: 'DEATH',
      scaleHeader: 'METAPHOR 1: FEATHER VS. BOULDER ON THE SCALE',
      panLeftTitle: '500 JURORS & RUMORS (FEATHERS)',
      panRightTitle: 'UNSHAKABLE PRINCIPLE (BOULDER)',
      featherTags: ['Heresy', '500 Votes', 'Mockery', 'Gossip', 'Death'],
      boulderText: 'INTEGRITY',
      hemlockLabel: 'DRANK HEMLOCK · ZERO REGRET',
      kpiHeader: 'WHY WE FEEL EXHAUSTED: TREATING OPINIONS AS OUR PERSONAL KPI',
      kpiTags: ['Likes', 'Gossip', 'Status', 'Criticism'],
      kpiGauge: 'MENTAL ENERGY',
      circleHeader: 'EPICTETUS · ENCHIRIDION 1.1 (108 AD) · DICHOTOMY OF CONTROL',
      inCircleTitle: 'INSIDE · 100% IN CONTROL',
      inCircleItems: ['Your Actions', 'Your Thoughts', 'Your Choices'],
      outCircleTitle: 'OUTSIDE · 0% IN CONTROL',
      outCircleItems: ['Others’ Views', 'Public Fame', 'External Fate'],
      reachWarn: 'GRABBING SHADOWS → ENERGY CRASHES',
      pullBackOk: 'BACK INSIDE → MENTAL FREEDOM',
      compassHeader: 'METAPHOR 4: COMPASS IN A SANDSTORM · FEEDBACK VS. NOISE',
      compassNorth: 'TRUE NORTH',
      feedbackTitle: 'CONSTRUCTIVE FEEDBACK · PASS',
      feedbackDesc: 'Actionable + Behavior-Focused',
      noiseTitle: 'IRRELEVANT NOISE · DEFLECT',
      noiseDesc: 'Emotional Projection + Labels',
      echoHeader: 'METAPHOR 3: PEBBLES IN AN HOURGLASS VS. 2,400-YEAR ECHO',
      hourglassTitle: '500 VOTING PEBBLES',
      hourglassSub: '0 JUROR NAMES REMEMBERED',
      rippleTitle: 'ONE DROP OF INQUIRY',
      rippleSub: '399 BC → 108 AD → 2026 · TIMELESS ECHO',
      bedHeader: 'DAILY ACTION: 3-MINUTE BEDTIME REFLECTION RITUAL',
      bedGauge: 'FOCUS RECLAIMED',
      qCards: [
        { n: '01', t: 'Which actions today truly aligned with my values?', sub: 'Anchor inside the circle · Claim true assets' },
        { n: '02', t: 'How much energy did I waste on opinions I cannot control?', sub: 'Spot the leak · Cut external noise' },
        { n: '03', t: 'What will I do tomorrow even if nobody applauds?', sub: 'Lock True North · Hold your steering wheel' },
      ],
      endTag: 'SOCRATES (399 BC) · EPICTETUS (108 AD) · VIBE CATPEDIA',
      endTitle: '“Everything is fleeting” isn’t surrender—it’s reclaiming your life',
      endSub: 'Uncontrollable opinions count as zero · Your actions are your true asset',
    },
  };

  const L = I18N[LANG];
  const fHead = LANG === 'en' ? 'lorab' : 'serif';
  const fBody = LANG === 'en' ? 'lora' : 'serifr';
  const fLabel = LANG === 'en' ? 'mono' : 'sansm';

  /* ---------- Shared Helper: Minimalist Classical Silhouette ---------- */
  function drawThinker(fr, cx, cy, scale, o = {}) {
    const col = o.color || PAL.goldHi;
    const a = o.a == null ? 1 : o.a;
    const reach = o.reach || 0; // 0..1 arm reaching right
    fr.g({ at: [cx, cy], s: scale, a }, () => {
      if (o.glow) fr.glow(0, -40, 85, col, 0.25 * o.glow);
      /* Head */
      fr.circle(0, -82, 17, { fill: col });
      /* Torso / Draped Cloak */
      fr.poly([[-24, -56], [24, -56], [30, 18], [-30, 18]], { fill: col, r: 8 });
      /* Legs */
      fr.line(-12, 18, -15, 68, { color: col, w: 9 });
      fr.line(12, 18, 15, 68, { color: col, w: 9 });
      /* Arm: either calm at side or reaching outward */
      const handX = lerp(28, 125, reach);
      const handY = lerp(-20, -48, reach);
      fr.line(18, -46, handX, handY, { color: col, w: 7 });
      fr.circle(handX, handY, 6, { fill: col });
      /* Left arm */
      fr.line(-18, -46, -28, -12, { color: col, w: 7 });
    });
  }

  /* ---------- Act I-A: Open Prison Door & 500 Dust Voices (Bars 0 - 7) ---------- */
  function drawActOneHook(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const doorOpen = E.out3(ss(t, 0.3, bT(2.2)));
      const dustK = ss(t, bT(3.4), bT(6.6));

      /* Top context badge */
      fr.text(L.prisonLabel, W / 2, 155, { font: fLabel, size: 22, track: 4, color: PAL.gold });

      /* Stone archway frame */
      const ax = 660, ay = 220, aw = 600, ah = 540;
      fr.rect(ax, ay, aw, ah, { r: 8, fill: '#100D0A', color: '#4A3C2C', w: 3 });

      /* Golden Escape Path outside the open door (right half) */
      const pathA = doorOpen * 0.9;
      if (pathA > 0.02) {
        fr.glow(1060, 560, 260, PAL.gold, 0.28 * pathA);
        fr.poly([[960, 740], [1140, 740], [1620, 810], [1220, 480]], {
          fill: rgba(PAL.gold, 0.16 * pathA),
        });
        fr.line(1060, 680, 1500, 620, { color: PAL.goldHi, w: 3, k: doorOpen, glow: 12, glowColor: PAL.gold });
        fr.text(L.escapePath, 1420, 565, { font: fLabel, size: 24, color: PAL.goldHi, a: pathA });
      }

      /* Swinging iron prison gate (left pivot) */
      const gateW = lerp(aw * 0.96, 86, doorOpen);
      fr.rect(ax + 12, ay + 12, gateW, ah - 24, { r: 4, fill: '#1C1611', fa: 0.72, color: PAL.goldLo, w: 2 });
      for (let i = 1; i <= 5; i++) {
        const bx = ax + 12 + (gateW / 6) * i;
        fr.line(bx, ay + 18, bx, ay + ah - 18, { color: '#6E5A42', w: 3 });
      }

      /* Calm Socrates figure seated/standing inside, unmoved */
      drawThinker(fr, 780, 600, 1.35, { color: PAL.goldHi, glow: 1.0 });

      /* 500 condemning voice particles rushing from right and turning to dust */
      if (dustK > 0.01) {
        for (let i = 0; i < 120; i++) {
          const seed = hash(i * 19 + 7);
          const seed2 = hash(i * 31 + 13);
          const startX = 1680 + seed * 180;
          const startY = 260 + seed2 * 440;
          const prog = clamp(dustK * 1.35 - seed * 0.35, 0, 1);
          const px = lerp(startX, 940 - seed * 60, prog);
          const py = startY + Math.sin(prog * 6 + seed * 10) * 28 * prog;
          const disperse = ss(prog, 0.55, 1);
          const al = (1 - disperse) * 0.85;
          if (al > 0.02) {
            fr.circle(px, py + disperse * 45, lerp(5.5, 2.0, disperse), {
              fill: disperse > 0.3 ? PAL.mute : PAL.red,
              a: al,
              glow: disperse < 0.3 ? 6 : 0,
              glowColor: PAL.red,
            });
          }
        }
        fr.text(L.dustCount, 1420, 320, { font: fLabel, size: 24, color: PAL.red, a: ss(dustK, 0.2, 0.6) });
      }
    });
  }

  /* ---------- Act II: Stage 1 — Mason, 500-Juror Trial, Feather vs. Boulder (Bars 11 - 31) ---------- */
  function drawStageOne(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const trialPhase = t < bT(18.0);
      const scaleAlpha = ss(t, bT(17.8), bT(18.6));

      if (trialPhase) {
        const pA = 1 - ss(t, bT(17.5), bT(18.0));
        fr.g({ a: pA }, () => {
          fr.text(L.masonTitle, W / 2, 165, { font: fHead, size: 32, color: PAL.goldHi });
          fr.text(L.masonRole, W / 2, 215, { font: fBody, size: 24, color: PAL.dim });

          /* Semi-circular 500-juror Athenian amphitheater arc */
          const arcProg = E.out3(ss(t, bT(11.3), bT(15.2)));
          const cx = W / 2, cy = 620;
          for (let row = 0; row < 4; row++) {
            const rad = 260 + row * 56;
            const count = 22 + row * 6;
            for (let j = 0; j < count; j++) {
              const ang = Math.PI + (j / (count - 1)) * Math.PI;
              const appear = clamp(arcProg * 1.4 - (row * 0.15 + (j / count) * 0.25), 0, 1);
              if (appear <= 0) continue;
              const jx = cx + Math.cos(ang) * rad;
              const jy = cy + Math.sin(ang) * rad * 0.68;
              fr.circle(jx, jy, 6.5 * appear, { fill: PAL.red, a: 0.72 * appear });
            }
          }
          /* Socrates standing calmly at center of arena */
          drawThinker(fr, cx, cy - 10, 1.15, { color: PAL.goldHi, glow: 0.8 });

          /* Vermilion Condemned Seal */
          const sealK = E.outBack(ss(t, bT(15.0), bT(15.8)));
          if (sealK > 0.01) {
            K.seal(fr, cx + 220, cy - 130, 44, [L.masonSeal], sealK, { rot: -0.12, s: lerp(1.4, 1, sealK) });
          }
        });
      }

      /* Metaphor 1: Balance Scale — 500 Feathers vs. 1 Carved Boulder */
      if (scaleAlpha > 0.01) {
        fr.g({ a: scaleAlpha }, () => {
          fr.text(L.scaleHeader, W / 2, 158, { font: fHead, size: 32, color: PAL.goldHi });

          const featherCountK = ss(t, bT(18.5), bT(25.2));
          const tilt = lerp(0, 0.06, ss(t, bT(22.0), bT(25.0))); // Slightly favors right boulder!
          const cx = W / 2, pivotY = 330, armLen = 370;

          /* Central Pillar */
          fr.rect(cx - 12, pivotY, 24, 390, { r: 6, fill: '#2B2217', color: PAL.goldLo, w: 2 });
          fr.rect(cx - 140, 710, 280, 24, { r: 6, fill: '#2B2217', color: PAL.goldLo, w: 2 });

          /* Tilted Balance Beam */
          const lx = cx - Math.cos(tilt) * armLen;
          const ly = pivotY - Math.sin(tilt) * armLen;
          const rx = cx + Math.cos(tilt) * armLen;
          const ry = pivotY + Math.sin(tilt) * armLen;
          fr.line(lx, ly, rx, ry, { color: PAL.goldHi, w: 6, glow: 10, glowColor: PAL.gold });
          fr.circle(cx, pivotY, 16, { fill: PAL.goldHi });

          /* Left Pan: 500 Feathers & Speech Bubbles */
          fr.line(lx, ly, lx - 120, ly + 210, { color: PAL.goldLo, w: 2 });
          fr.line(lx, ly, lx + 120, ly + 210, { color: PAL.goldLo, w: 2 });
          fr.rect(lx - 155, ly + 210, 310, 18, { r: 6, fill: PAL.card, color: PAL.red, w: 2 });
          fr.text(L.panLeftTitle, lx, ly + 265, { font: fLabel, size: 22, color: PAL.red });

          for (let i = 0; i < 28; i++) {
            const s1 = hash(i * 13 + 3), s2 = hash(i * 29 + 9);
            const drop = clamp(featherCountK * 1.5 - s1 * 0.5, 0, 1);
            if (drop <= 0) continue;
            const fx = lx + (s1 - 0.5) * 230 + Math.sin(t * 2 + i) * 10 * (1 - drop);
            const fy = lerp(ly + 30, ly + 195 - s2 * 70, drop);
            fr.ellipse(fx, fy, 18, 6, { fill: i % 3 === 0 ? PAL.red : PAL.dim, a: 0.78 * drop, rot: (s2 - 0.5) * 0.8 });
          }
          /* Floating keyword tags above left pan */
          L.featherTags.forEach((tag, idx) => {
            const tk = ss(t, bT(19.2 + idx * 0.9), bT(20.0 + idx * 0.9));
            if (tk <= 0) return;
            const tx = lx + ((idx % 2 === 0 ? -1 : 1) * (70 + (idx % 3) * 35));
            const ty = ly + 110 - idx * 34;
            fr.rect(tx - 78, ty - 18, 156, 36, { r: 18, fill: '#221412', color: PAL.red, w: 1.5, a: tk * 0.9 });
            fr.text(tag, tx, ty, { font: fLabel, size: 19, color: PAL.red, a: tk });
          });

          /* Right Pan: Solid Carved Boulder */
          fr.line(rx, ry, rx - 120, ry + 210, { color: PAL.goldLo, w: 2 });
          fr.line(rx, ry, rx + 120, ry + 210, { color: PAL.goldLo, w: 2 });
          fr.rect(rx - 155, ry + 210, 310, 18, { r: 6, fill: PAL.card, color: PAL.goldHi, w: 2 });
          fr.text(L.panRightTitle, rx, ry + 265, { font: fLabel, size: 22, color: PAL.goldHi });

          /* Carved Stone Boulder */
          fr.poly([
            [rx - 82, ry + 208], [rx - 96, ry + 135], [rx - 52, ry + 75],
            [rx + 48, ry + 72], [rx + 94, ry + 130], [rx + 80, ry + 208],
          ], { fill: '#262018', color: PAL.goldHi, w: 3, glow: 14, glowColor: PAL.gold });
          fr.text(L.boulderText, rx, ry + 145, { font: fHead, size: 30, color: PAL.goldHi });

          /* Bronze Hemlock Cup appears at Bar 26 */
          const cupK = E.out3(ss(t, bT(26.0), bT(27.5)));
          if (cupK > 0.01) {
            const hx = 1590, hy = 520;
            fr.g({ at: [hx, hy], a: cupK }, () => {
              fr.glow(0, 0, 90, PAL.gold, 0.25);
              fr.poly([[-38, -32], [38, -32], [22, 18], [-22, 18]], { fill: '#3A2B18', color: PAL.goldHi, w: 2.5 });
              fr.line(0, 18, 0, 56, { color: PAL.goldHi, w: 5 });
              fr.line(-28, 56, 28, 56, { color: PAL.goldHi, w: 5 });
              fr.text(L.hemlockLabel, 0, 96, { font: fLabel, size: 22, color: PAL.goldHi });
            });
          }
        });
      }
    });
  }

  /* ---------- Act III: Stage 2 — Modern KPI & Chalk Circle Spotlight (Bars 31 - 55) ---------- */
  function drawStageTwo(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const kpiPhase = t < bT(37.2);
      const circleAlpha = ss(t, bT(37.0), bT(37.8));

      if (kpiPhase) {
        const pA = 1 - ss(t, bT(36.7), bT(37.2));
        fr.g({ a: pA }, () => {
          fr.text(L.kpiHeader, W / 2, 165, { font: fHead, size: 32, color: PAL.red });
          const drain = ss(t, bT(31.5), bT(36.2));
          const energy = Math.round(lerp(82, 14, drain));

          drawThinker(fr, 640, 580, 1.35, { color: PAL.dim });
          /* 4 Red KPI Tethers pulling on the person */
          L.kpiTags.forEach((tag, idx) => {
            const bx = 260 + (idx % 2) * 760;
            const by = 290 + Math.floor(idx / 2) * 190;
            const pull = ss(t, bT(31.6 + idx * 0.7), bT(32.8 + idx * 0.7));
            if (pull <= 0) return;
            fr.line(640, 480, bx, by, { color: PAL.red, w: 2.5, k: pull, a: 0.75 });
            fr.rect(bx - 125, by - 34, 250, 68, { r: 12, fill: '#1E1110', color: PAL.red, w: 2, a: pull });
            fr.text(tag, bx, by, { font: fLabel, size: 24, color: PAL.red, a: pull });
          });

          K.gauge(fr, 1180, 430, 520, 130, L.kpiGauge, energy, 100, {
            dangerAt: 0, dangerColor: energy < 35 ? PAL.red : PAL.gold,
            fmt: v => `${v}%`,
          });
        });
      }

      /* Metaphor 2: The Glowing Chalk Circle Spotlight */
      if (circleAlpha > 0.01) {
        fr.g({ a: circleAlpha }, () => {
          fr.text(L.circleHeader, W / 2, 158, { font: fHead, size: 30, color: PAL.goldHi });

          const cx = 640, cy = 505, R = 235;
          const circK = E.out3(ss(t, bT(37.5), bT(40.0)));

          /* Spotlight glow inside circle */
          fr.glow(cx, cy, R * 1.15, PAL.gold, 0.24 * circK);
          fr.circle(cx, cy, R, { fill: rgba('#241B10', 0.55 * circK), color: PAL.goldHi, w: 4, glow: 14, glowColor: PAL.gold });

          /* Reach vs Pull Back Demo (Bars 46 - 55) */
          const reachOut = ss(t, bT(46.0), bT(47.8)) * (1 - ss(t, bT(50.2), bT(51.8)));
          const pullIn = ss(t, bT(50.3), bT(52.2));
          const energyVal = Math.round(
            t < bT(46.0) ? 75 :
            t < bT(50.2) ? lerp(75, 12, ss(t, bT(46.2), bT(49.2))) :
            lerp(12, 96, pullIn)
          );

          drawThinker(fr, cx, cy + 15, 1.25, { color: PAL.goldHi, reach: reachOut, glow: 0.9 - reachOut * 0.5 });

          /* Inside Label */
          fr.text(L.inCircleTitle, cx, cy - 170, { font: fLabel, size: 24, color: PAL.goldHi });
          L.inCircleItems.forEach((item, idx) => {
            const ik = ss(t, bT(41.5 + idx * 0.6), bT(42.3 + idx * 0.6));
            fr.text(`• ${item}`, cx - 135, cy + 125 + idx * 30, { font: fBody, size: 21, color: PAL.ivory, align: 'l', a: ik });
          });

          /* Outside Blurry Shadows */
          const outK = ss(t, bT(42.0), bT(44.5));
          if (outK > 0.01) {
            fr.text(L.outCircleTitle, 1140, 260, { font: fLabel, size: 24, color: PAL.red, align: 'l', a: outK });
            L.outCircleItems.forEach((item, idx) => {
              const sx = 1040 + idx * 40 + Math.sin(t * 1.8 + idx * 2) * 18;
              const sy = 340 + idx * 95;
              fr.rect(sx - 10, sy - 28, 250, 56, { r: 28, fill: '#1A1110', color: PAL.red, w: 1.6, a: 0.72 * outK });
              fr.text(item, sx + 115, sy, { font: fBody, size: 23, color: PAL.red, a: 0.85 * outK });
            });
          }

          /* Energy Gauge on Right */
          K.gauge(fr, 1340, 320, 440, 140, L.kpiGauge, energyVal, 100, {
            color: PAL.goldHi,
            dangerAt: energyVal < 40 ? 0 : 999,
            dangerColor: PAL.red,
            fmt: v => `${v}%`,
          });

          /* Status Verdict Card below Gauge */
          if (t >= bT(46.2)) {
            const isWarn = t < bT(50.3);
            const msg = isWarn ? L.reachWarn : L.pullBackOk;
            const col = isWarn ? PAL.red : PAL.emerald;
            fr.rect(1340, 500, 440, 86, { r: 14, fill: PAL.card, color: col, w: 2 });
            fr.text(msg, 1560, 543, { font: fLabel, size: 21, color: col });
          }
        });
      }
    });
  }

  /* ---------- Act IV: Stage 3 — Compass in Sandstorm & Hourglass Ripples (Bars 55 - 79) ---------- */
  function drawStageThree(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const compassPhase = t < bT(65.2);
      const echoAlpha = ss(t, bT(65.0), bT(65.8));

      if (compassPhase) {
        const cA = 1 - ss(t, bT(64.6), bT(65.2));
        fr.g({ a: cA }, () => {
          fr.text(L.compassHeader, W / 2, 158, { font: fHead, size: 30, color: PAL.goldHi });

          /* Swirling Sandstorm Grains */
          for (let i = 0; i < 85; i++) {
            const s1 = hash(i * 17 + 5), s2 = hash(i * 23 + 11);
            const sx = ((s1 * W + t * (260 + s2 * 180)) % (W + 100)) - 50;
            const sy = 230 + s2 * 580 + Math.sin(t * 3 + s1 * 12) * 16;
            fr.line(sx, sy, sx + 22, sy + 2, { color: PAL.goldLo, w: 1.5, a: 0.32 });
          }

          /* Central Steady Compass */
          const cx = W / 2, cy = 505, r = 155;
          fr.glow(cx, cy, r * 1.4, PAL.gold, 0.25);
          fr.circle(cx, cy, r, { fill: '#14100B', color: PAL.goldHi, w: 4 });
          fr.circle(cx, cy, r - 22, { color: PAL.goldLo, w: 1.5 });
          /* Locked North Needle */
          fr.poly([[cx, cy - 115], [cx + 22, cy], [cx, cy + 20], [cx - 22, cy]], {
            fill: PAL.goldHi, glow: 12, glowColor: PAL.gold,
          });
          fr.poly([[cx, cy + 115], [cx + 18, cy], [cx, cy + 20], [cx - 18, cy]], {
            fill: '#473D30',
          });
          fr.text(L.compassNorth, cx, cy - 185, { font: fLabel, size: 24, color: PAL.goldHi });

          /* Left: Constructive Feedback Passing Through */
          const fK = ss(t, bT(59.6), bT(61.5));
          if (fK > 0.01) {
            fr.rect(140, 390, 440, 170, { r: 16, fill: '#101D16', color: PAL.emerald, w: 2.2, a: fK });
            fr.text(L.feedbackTitle, 360, 442, { font: fHead, size: 26, color: PAL.emerald, a: fK });
            fr.text(L.feedbackDesc, 360, 498, { font: fBody, size: 22, color: PAL.ivory, a: fK });
            fr.line(580, 475, cx - r - 10, 475, { color: PAL.emerald, w: 4, k: fK, glow: 10, glowColor: PAL.emerald });
          }

          /* Right: Irrelevant Noise Deflected */
          const nK = ss(t, bT(61.0), bT(63.2));
          if (nK > 0.01) {
            fr.rect(1340, 390, 440, 170, { r: 16, fill: '#1F1210', color: PAL.red, w: 2.2, a: nK });
            fr.text(L.noiseTitle, 1560, 442, { font: fHead, size: 26, color: PAL.red, a: nK });
            fr.text(L.noiseDesc, 1560, 498, { font: fBody, size: 22, color: PAL.ivory, a: nK });
            /* Shield arc */
            fr.arc(cx, cy, r + 35, -0.7, 0.7, { color: PAL.goldHi, w: 4, a: nK });
            fr.line(1340, 475, cx + r + 42, 475, { color: PAL.red, w: 3, k: nK });
          }
        });
      }

      /* Metaphor 3: Hourglass Pebbles vs. 2,400-Year Echo */
      if (echoAlpha > 0.01) {
        fr.g({ a: echoAlpha }, () => {
          fr.text(L.echoHeader, W / 2, 158, { font: fHead, size: 30, color: PAL.goldHi });

          /* Left: Hourglass of 500 Voting Pebbles turning to dust */
          const hx = 520, hy = 480;
          fr.text(L.hourglassTitle, hx, 250, { font: fHead, size: 28, color: PAL.red });
          fr.poly([[hx - 110, hy - 150], [hx + 110, hy - 150], [hx + 12, hy], [hx - 12, hy]], {
            fill: '#18130E', color: PAL.goldLo, w: 2.5,
          });
          fr.poly([[hx - 12, hy], [hx + 12, hy], [hx + 110, hy + 150], [hx - 110, hy + 150]], {
            fill: '#18130E', color: PAL.goldLo, w: 2.5,
          });
          const sandProg = ss(t, bT(65.5), bT(72.0));
          for (let i = 0; i < 45; i++) {
            const s = hash(i * 19 + 4);
            const py = lerp(hy - 120 + s * 60, hy + 135, clamp(sandProg * 1.4 - s * 0.4, 0, 1));
            const drift = py > hy + 105 ? (py - (hy + 105)) * 4 * (s + 0.3) : 0;
            fr.circle(hx + (s - 0.5) * 35 + drift, py, 3.5, { fill: PAL.mute, a: 1 - clamp(drift / 120, 0, 0.9) });
          }
          fr.text(L.hourglassSub, hx, 700, { font: fLabel, size: 24, color: PAL.red, a: ss(t, bT(68.0), bT(70.0)) });

          /* Right: Single Drop of Socratic Inquiry -> Ripples */
          const rx = 1360, ry = 500;
          fr.text(L.rippleTitle, rx, 250, { font: fHead, size: 28, color: PAL.goldHi });
          const ripK = ss(t, bT(71.5), bT(78.0));
          for (let w = 0; w < 5; w++) {
            const waveP = (ripK * 1.6 + w * 0.22) % 1;
            const rad = lerp(18, 250, waveP);
            fr.ellipse(rx, ry + 20, rad, rad * 0.52, {
              color: PAL.goldHi, w: 3, a: (1 - waveP) * 0.85 * clamp(ripK * 3, 0, 1),
            });
          }
          fr.circle(rx, ry + 20, 12, { fill: PAL.goldHi, glow: 16, glowColor: PAL.gold });
          fr.text(L.rippleSub, rx, 700, { font: fLabel, size: 24, color: PAL.goldHi, a: ss(t, bT(73.0), bT(75.0)) });
        });
      }
    });
  }

  /* ---------- Act V: Stage 4 — Three Bedtime Questions & Finale (Bars 79 - 100) ---------- */
  function drawStageFourAndFinale(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const cardA = ss(t, bT(92.0), bT(93.8));
      const ritualA = 1 - cardA * 0.85;

      fr.g({ a: ritualA }, () => {
        fr.text(L.bedHeader, W / 2, 158, { font: fHead, size: 32, color: PAL.goldHi });

        /* Left: Bedside Attention Reclaimed Gauge */
        const q1 = ss(t, bT(82.2), bT(83.0));
        const q2 = ss(t, bT(85.1), bT(85.9));
        const q3 = ss(t, bT(88.0), bT(88.8));
        const focusVal = Math.round(25 + q1 * 25 + q2 * 25 + q3 * 25);

        K.gauge(fr, 140, 320, 440, 150, L.bedGauge, focusVal, 100, {
          color: PAL.goldHi,
          fmt: v => `${v}%`,
        });

        /* Warm 3-Min Hourglass Icon below gauge */
        fr.circle(360, 610, 86, { fill: '#18120B', color: PAL.goldLo, w: 2.5 });
        fr.glow(360, 610, 110, PAL.gold, 0.22);
        fr.text('3 MIN', 360, 610, { font: 'latinm', size: 38, color: PAL.goldHi });

        /* Right: 3 Illuminated Bedtime Question Cards */
        L.qCards.forEach((qc, idx) => {
          const trigger = bT(82.2 + idx * 2.9);
          const qk = E.out3(ss(t, trigger, trigger + 0.8));
          const cy = 310 + idx * 185;
          const active = t >= trigger;
          fr.rect(650, cy - 68, 1130, 136, {
            r: 16,
            fill: active ? '#1B150E' : '#120E0A',
            color: active ? PAL.goldHi : PAL.cardBorder,
            w: active ? 2.5 : 1.5,
            a: 0.35 + 0.65 * qk,
          });
          fr.text(qc.n, 715, cy, { font: 'latinm', size: 44, color: active ? PAL.goldHi : PAL.mute });
          fr.text(qc.t, 785, cy - 18, { font: fHead, size: LANG === 'en' ? 27 : 30, color: PAL.ivory, align: 'l' });
          fr.text(qc.sub, 785, cy + 28, { font: fBody, size: 22, color: PAL.gold, align: 'l', a: 0.4 + 0.6 * qk });
        });
      });

      /* Final Golden RuleCard */
      if (cardA > 0.01) {
        const borderGlow = mix(PAL.gold, PAL.goldHi, 0.35 + 0.35 * Math.sin(t * Math.PI / BEAT));
        K.ruleCard(fr, W / 2, 470, 1460, 270, L.endTitle, L.endSub, {
          tag: L.endTag,
          bg: '#0E0B08',
          border: borderGlow,
          titleColor: PAL.goldHi,
          titleSize: LANG === 'en' ? 36 : 42,
          a: cardA,
        });
      }
    });
  }

  /* ---------- Main Registration ---------- */
  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      root: 0,
      drone: 1,
      bpm: BPM,
      exportZh: '为了守住一句话他放弃越狱：苏格拉底如何诠释一切皆浮云',
      exportEn: 'He Refused a Jailbreak for One Truth: Socrates on Letting Go',
    },
    draw(fr, t) {
      fr.look.bg = 'gilt';
      fr.look.bloom = 0.36;
      fr.look.grain = 0.04;

      /* Mandatory Dual-Corner Catpedia Watermark */
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, L.marks, DUR);

      /* Act I-A: Open Prison Door Hook (Bars 0 - 7) */
      if (t < bT(7.1)) {
        drawActOneHook(fr, t, fade(t, 0, bT(7.1), 0.4, 0.4));
      }

      /* Act I-B: Gilt Title Card (Bars 7 - 11) */
      if (t >= bT(6.9) && t <= bT(11.15)) {
        const lt = t - bT(7);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.28 * (1 - Math.abs(lt) / 0.45), PAL.goldHi);
        K.titleGilt(fr, Math.max(0, lt), {
          la: L.titleLa,
          zh: L.titleMain,
          size: L.titleSize,
          track: L.titleTrack,
          tag: L.titleSub,
          tagDy: 220,
          cy: 430,
          a: fade(t, bT(7), bT(11.1), 0.3, 0.45),
        });
      }

      /* Act II: Stage 1 — Mason, 500-Juror Trial, Feather vs. Boulder (Bars 11 - 31) */
      if (t >= bT(10.9) && t <= bT(31.15)) {
        drawStageOne(fr, t, fade(t, bT(10.9), bT(31.15), 0.4, 0.4));
      }

      /* Act III: Stage 2 — Modern KPI & Chalk Circle Spotlight (Bars 31 - 55) */
      if (t >= bT(30.9) && t <= bT(55.15)) {
        drawStageTwo(fr, t, fade(t, bT(30.9), bT(55.15), 0.4, 0.4));
      }

      /* Act IV: Stage 3 — Compass in Sandstorm & Hourglass Ripples (Bars 55 - 79) */
      if (t >= bT(54.9) && t <= bT(79.15)) {
        drawStageThree(fr, t, fade(t, bT(54.9), bT(79.15), 0.4, 0.4));
      }

      /* Act V: Stage 4 — Three Bedtime Questions & Finale (Bars 79 - 100) */
      if (t >= bT(78.9)) {
        drawStageFourAndFinale(fr, t, fade(t, bT(78.9), DUR, 0.45, 0.7));
      }

      /* Beat-aligned unpitched SFX */
      fr.sfx(bT(0.4), 'chord', { root: 0, gain: 0.65 });
      fr.sfx(bT(3.5), 'tick', { pitch: 0, gain: 0.5 });
      fr.sfx(bT(7.0), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(15.0), 'stamp', { gain: 0.75 });
      fr.sfx(bT(18.2), 'thud', { gain: 0.7 });
      fr.sfx(bT(26.0), 'hush', { gain: 0.6 });
      fr.sfx(bT(37.2), 'bloom', { root: 1, gain: 0.7 });
      fr.sfx(bT(46.0), 'tock', { pitch: 0, gain: 0.65 });
      fr.sfx(bT(50.3), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(55.2), 'rise', { gain: 0.65 });
      fr.sfx(bT(71.8), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(82.2), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(85.1), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(88.0), 'tick', { pitch: 2, gain: 0.65 });
      fr.sfx(bT(92.0), 'bloom', { root: 2, gain: 0.8 });

      /* Bilingual Dual-Line Subtitles */
      K.subs(fr, t, SUBS, 'gilt', { lang: LANG });
    },
  });
})();
