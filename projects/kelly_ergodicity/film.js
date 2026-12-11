/* 《凯利公式与遍历性破缺：为什么期望为正的游戏，一直玩下去也会破产？》
 * Kelly Criterion & Ergodicity Breaking: Why a Positive-EV Game Still Ruins You
 *
 * Duration: 153.06s (72 bars @ 112.9 BPM, 1 beat = 0.53144s, 1 bar = 2.12578s)
 * Language switch: ?lang=zh (default) or ?lang=en
 * Verified primary sources:
 * - John L. Kelly Jr. (1956), Bell System Technical Journal 35(4), 917-926
 * - Edward O. Thorp (1962 Beat the Dealer; 1967 Beat the Market; PNP 1969-1988 ~19%/yr)
 * - Ole Peters (2019), "The ergodicity problem in economics", Nature Physics 15, 1216-1221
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
  const DUR = +(72 * BAR).toFixed(2); // 153.06s
  const bT = bar => bar * BAR;

  const PAL = K.PAL.night; // ink #F8F9F8, gold #F8D893, ice #64E3F6, rose #E84B75, crimson #CF3655

  const I18N = {
    zh: {
      watermark: '@VibeKnowledge · 112.9 BPM',
      marks: [
        { t: 0,      no: '01', zh: '公平硬币赌局',   en: 'THE +5% EV TRAP' },
        { t: bT(12), no: '02', zh: '集合与时间平均', en: 'ENSEMBLE VS TIME' },
        { t: bT(22), no: '03', zh: '遍历性破缺',     en: 'ERGODICITY BREAKING' },
        { t: bT(36), no: '04', zh: '凯利最优比例',   en: 'KELLY CRITERION (1956)' },
        { t: bT(54), no: '05', zh: '华尔街验证与闭环', en: 'THORP TO PETERS' },
      ],
      cites: [
        { a: 0,      b: bT(8),  t1: 'Ole Peters · Nature Physics (2019)', t2: 'Coin-Toss Ergodicity Paradox' },
        { a: bT(22), b: bT(36), t1: 'Ole Peters · Nature Physics (2019)', t2: 'Vol. 15, pp. 1216–1221' },
        { a: bT(36), b: bT(54), t1: 'John L. Kelly Jr. · Bell Labs (1956)', t2: 'Bell Syst. Tech. J. 35(4), 917–926' },
        { a: bT(54), b: bT(64), t1: 'Edward O. Thorp (1962–1988)', t2: 'Beat the Dealer · Princeton Newport' },
      ],
      titleBadge: 'BELL LABS 1956 · NATURE PHYSICS 2019',
      titleMain: '凯利公式与遍历性破缺',
      titleSub: '为什么期望为正的游戏，一直玩下去也会破产？',
      titleEn: 'KELLY CRITERION & ERGODICITY BREAKING',
      titleSize: 112,
      titleTrack: 14,

      openHead: '公平硬币博弈规则（Peters 2019 经典模型）',
      coinRuleH: '正面 HEADS (50%)',
      coinRuleHVal: '+50%（× 1.50）',
      coinRuleT: '反面 TAILS (50%)',
      coinRuleTVal: '-40%（× 0.60）',
      coinEvLabel: '单轮算术期望收益',
      coinEvVal: '+5.0%',
      coinEvSub: '(1.50 + 0.60) / 2 = 1.05',
      trialTitle: '亲自试：拿 $100 全仓下场连玩两轮',
      trialStart: '初始本金',
      trialFlip1: '第 1 轮 · 正面 +50%',
      trialFlip2: '第 2 轮 · 反面 -40%',
      trialVerdict: '一正一反，手里的钱却缩水了 10%！',

      cmpHeader: '为什么“正期望”会变成“负复利”？两种完全不同的平均',
      ensTitle: '集合平均 · 平行宇宙',
      ensSub: '100 个人同时各抛 1 次的横向均值',
      ensFormula: '单轮期望 = (1.50 + 0.60) / 2 = 1.05',
      ensResTitle: '100 轮后“理论平均值”',
      ensResVal: '$13,150',
      ensResNote: '100 × 1.05¹⁰⁰ = +13,050%',

      timTitle: '时间平均 · 单人一生',
      timSub: '1 个人在时间里连续乘 100 次',
      timFormula: '一正一反 = 1.50 × 0.60 = 0.90（每轮 -5.13%）',
      timResTitle: '50 正 50 反后真实余额',
      timResVal: '$0.52',
      timResNote: '100 × 0.90⁵⁰ = -99.48%（接近归零）',

      simHeader: '100 条模拟时间线（对数坐标 · 100 轮）',
      simLegendEns: '金色：集合平均值（被少数极值拉高至 $13,150）',
      simLegendLose: '玫瑰红：低于初始 $100 的亏损路径',
      simVerdictBig: '86.4%',
      simVerdictSub: '全仓玩家 100 轮后亏钱概率（需 ≥56 次正面才回本）',
      simBadge: '遍历性破缺 · NON-ERGODIC SYSTEM',
      simCite: '注：100 条模拟轨迹（VK.rng(2019)）；理论亏损概率 P = 86.4%（二项精确解）',

      kellyHeader: '1956 贝尔实验室解法：只押本金的一部分 f',
      kellyBankroll: '总本金 $100 拆分',
      kellyAtRisk: '场内下注 f',
      kellySafe: '安全留存 1 - f',
      kellyCurveTitle: '单轮几何复合增长率 G(f) = 0.5 ln(1+0.5f) + 0.5 ln(1-0.4f)',
      kellyPeakTag: '凯利最优点 f* = 25%',
      kellyPeakVal: '+0.62% / 轮',
      kellyDoubleTag: '2倍凯利 f = 50%',
      kellyDoubleVal: '0.00%（白忙活）',
      kellyAllinTag: '全仓 f = 100%',
      kellyAllinVal: '-5.13%（必败）',
      kellyReadoutTitle: '实时仓位仪表',
      kellyWinLabel: '正面赢',
      kellyLoseLabel: '反面亏',
      kellyPairLabel: '一正一反乘积',

      raceHeader: '同样抛 1,000 次硬币（500 正 500 反典型中位路径）',
      raceLeftTitle: '100% 全仓赌徒',
      raceLeftVal: '$0.00',
      raceLeftSub: '100 × 0.90⁵⁰⁰ ≈ 1.3 × 10⁻²¹（彻底破产）',
      raceRightTitle: '25% 凯利仓位',
      raceRightVal: '$49,833',
      raceRightSub: '100 × 1.0125⁵⁰⁰ ≈ 498.3 倍复利增长',

      histHeader: '从贝尔实验室到华尔街：跨越半个世纪的实证线',
      histNodes: [
        { yr: '1956', title: 'John L. Kelly Jr.', desc: '贝尔实验室发表信息率论文，提出最优对数增长下注比例' },
        { yr: '1962', title: 'Beat the Dealer', desc: '数学家索普将凯利公式写入二十一点算牌实战，震动赌场' },
        { yr: '1969', title: 'Princeton Newport', desc: '索普创立量化对冲基金，约二十年年化 ~19% 且无一年度亏损' },
        { yr: '2019', title: 'Ole Peters · Nature', desc: '《自然·物理学》重新定名经济学中的遍历性破缺悖论' },
      ],

      shieldTag: '25% 凯利护盾已开启 · 正期望真正属于时间',
      endTag: 'CORE TAKEAWAY · 文献实证闭环',
      endTitle: '先保证自己不被淘汰出局，正期望才会站在时间这一边',
      endSub: 'Kelly (1956) Bell Labs · Thorp (1962–1988) · Peters (2019) Nature Physics',

      subs: [
        { a: 0.5,      b: bT(2) - 0.1,  zh: '给你一枚公平硬币：正面赚 {50%}，反面亏 {!40%}。' },
        { a: bT(2),    b: bT(4) - 0.1,  zh: '平均每抛一次期望收益高达 {+5%}，看起来稳赚不赔？' },
        { a: bT(4),    b: bT(6) - 0.1,  zh: '拿 100 块全仓下场试两轮：第一轮正面，变成 {150 块}。' },
        { a: bT(6),    b: bT(7.9),      zh: '第二轮反面跌掉 40%——手里竟只剩 {!90 块}。' },
        { a: bT(12.2), b: bT(14.5),     zh: '为什么期望为正，一正一反反而 {!亏了 10%}？' },
        { a: bT(14.6), b: bT(17.0),     zh: '因为传统期望算的，是 {100 个人同时各玩一次} 的平均。' },
        { a: bT(17.2), b: bT(19.6),     zh: '但现实中你只有一条命，结果是 {连续相乘} 的。' },
        { a: bT(19.8), b: bT(21.9),     zh: '50 正 50 反后，你的 100 块只剩 {!0.52 块}，跌掉 99.5%。' },
        { a: bT(22.2), b: bT(25.2),     zh: '把 100 个平行宇宙画在同一张图上：' },
        { a: bT(25.3), b: bT(28.0),     zh: '极少数暴富曲线把金色均值线拉到了 {13,150 块}。' },
        { a: bT(28.2), b: bT(31.8),     zh: '而真实世界里，{!86.4%} 的时间线在 100 轮后都在亏钱。' },
        { a: bT(32.0), b: bT(35.8),     zh: '集合平均不等于时间平均——这叫 {遍历性破缺}。' },
        { a: bT(36.2), b: bT(39.2),     zh: '1956 年，贝尔实验室的凯利给出了破解答案：' },
        { a: bT(39.3), b: bT(42.0),     zh: '永远不要全仓，每次只押总本金的 {一小部分 f}。' },
        { a: bT(42.2), b: bT(45.0),     zh: '全仓每轮亏 {!5.13%}，押 50% 则净增长归零、纯属白忙。' },
        { a: bT(45.1), b: bT(47.9),     zh: '唯有押注 {f* = 25%}，长期复合增长率才爬上最高峰。' },
        { a: bT(48.2), b: bT(51.0),     zh: '同样抛 1,000 次：全仓赌徒早已 {!归零破产}。' },
        { a: bT(51.1), b: bT(53.9),     zh: '而 25% 凯利玩家，把 100 块滚成了 {49,833 块}。' },
        { a: bT(54.2), b: bT(58.5),     zh: '数学家索普把它从二十一点赌场带进华尔街对冲基金，' },
        { a: bT(58.6), b: bT(62.9),     zh: '近二十年实现年化约 {19%} 回报，且无一年度亏损。' },
        { a: bT(63.2), b: bT(67.0),     zh: '在乘性复利的世界里，{活下去} 比单次暴赚更重要。' },
        { a: bT(67.2), b: bT(71.5),     zh: '先躲过归零的波动，{时间} 才会站在你这边。', big: 1 },
      ],
    },
    en: {
      watermark: '@VibeKnowledge · 112.9 BPM',
      marks: [
        { t: 0,      no: '01', zh: 'THE +5% EV TRAP',     en: 'COIN PARADOX' },
        { t: bT(12), no: '02', zh: 'ENSEMBLE VS TIME',   en: 'ADD vs MULTIPLY' },
        { t: bT(22), no: '03', zh: 'ERGODICITY BREAKING',en: 'PETERS (2019)' },
        { t: bT(36), no: '04', zh: 'KELLY CRITERION',    en: 'BELL LABS (1956)' },
        { t: bT(54), no: '05', zh: 'FROM CASINOS TO WALL ST', en: 'THORP TO PETERS' },
      ],
      cites: [
        { a: 0,      b: bT(8),  t1: 'Ole Peters · Nature Physics (2019)', t2: 'Coin-Toss Ergodicity Paradox' },
        { a: bT(22), b: bT(36), t1: 'Ole Peters · Nature Physics (2019)', t2: 'Vol. 15, pp. 1216–1221' },
        { a: bT(36), b: bT(54), t1: 'John L. Kelly Jr. · Bell Labs (1956)', t2: 'Bell Syst. Tech. J. 35(4), 917–926' },
        { a: bT(54), b: bT(64), t1: 'Edward O. Thorp (1962–1988)', t2: 'Beat the Dealer · Princeton Newport' },
      ],
      titleBadge: 'BELL LABS 1956 · NATURE PHYSICS 2019',
      titleMain: 'KELLY & ERGODICITY',
      titleSub: 'WHY A POSITIVE-EV GAME STILL RUINS YOU',
      titleEn: 'TIME AVERAGE VS ENSEMBLE AVERAGE',
      titleSize: 112,
      titleTrack: 8,

      openHead: 'THE FAIR COIN RULES (OLE PETERS, NATURE PHYSICS 2019)',
      coinRuleH: 'HEADS (50% CHANCE)',
      coinRuleHVal: '+50% (× 1.50)',
      coinRuleT: 'TAILS (50% CHANCE)',
      coinRuleTVal: '-40% (× 0.60)',
      coinEvLabel: 'EXPECTED RETURN PER FLIP',
      coinEvVal: '+5.0%',
      coinEvSub: '(1.50 + 0.60) / 2 = 1.05',
      trialTitle: 'TRY IT: BET ALL $100 FOR TWO FLIPS',
      trialStart: 'START',
      trialFlip1: 'FLIP 1 · HEADS +50%',
      trialFlip2: 'FLIP 2 · TAILS -40%',
      trialVerdict: '1 HEAD + 1 TAIL LEAVES YOU DOWN 10%!',

      cmpHeader: 'WHY +5% EV TURNS INTO RUIN: TWO DIFFERENT AVERAGES',
      ensTitle: 'ENSEMBLE AVERAGE · 100 PARALLEL LIVES',
      ensSub: '100 people each flip once at the same time',
      ensFormula: 'Expected factor = (1.50 + 0.60) / 2 = 1.05',
      ensResTitle: 'AVERAGE AFTER 100 ROUNDS',
      ensResVal: '$13,150',
      ensResNote: '$100 × 1.05^100 = +13,050%',

      timTitle: 'TIME AVERAGE · YOUR SINGLE TIMELINE',
      timSub: '1 person compounding 100 flips in sequence',
      timFormula: '1H + 1T = 1.50 × 0.60 = 0.90 (-5.13% / flip)',
      timResTitle: 'BALANCE AFTER 50H / 50T',
      timResVal: '$0.52',
      timResNote: '$100 × 0.90^50 = -99.48% (NEAR RUIN)',

      simHeader: '100 SIMULATED TIMELINES (LOG SCALE · 100 FLIPS)',
      simLegendEns: 'GOLD: Ensemble Mean (pulled to $13,150 by rare outliers)',
      simLegendLose: 'ROSE: Paths finishing below starting $100',
      simVerdictBig: '86.4%',
      simVerdictSub: 'PROBABILITY OF LOSS AT 100 FLIPS (NEED 56+ HEADS)',
      simBadge: 'NON-ERGODIC SYSTEM · ERGODICITY BREAKING',
      simCite: 'Note: 100 deterministic paths (VK.rng(2019)); exact binomial P(loss) = 86.4%',

      kellyHeader: 'KELLY (1956): ONLY RISK A FRACTION f OF YOUR BANKROLL',
      kellyBankroll: 'SPLIT $100 BANKROLL',
      kellyAtRisk: 'BET SIZE f',
      kellySafe: 'RESERVE 1 - f',
      kellyCurveTitle: 'COMPOUND GROWTH RATE G(f) = 0.5 ln(1+0.5f) + 0.5 ln(1-0.4f)',
      kellyPeakTag: 'KELLY OPTIMAL f* = 25%',
      kellyPeakVal: '+0.62% / FLIP',
      kellyDoubleTag: '2x KELLY f = 50%',
      kellyDoubleVal: '0.00% (ZERO GAIN)',
      kellyAllinTag: 'ALL-IN f = 100%',
      kellyAllinVal: '-5.13% (RUIN)',
      kellyReadoutTitle: 'LIVE FRACTION GAUGE',
      kellyWinLabel: 'HEADS',
      kellyLoseLabel: 'TAILS',
      kellyPairLabel: '1H + 1T PAIR',

      raceHeader: 'SAME COIN · 1,000 FLIPS (500H / 500T TYPICAL MEDIAN)',
      raceLeftTitle: '100% ALL-IN GAMBLER',
      raceLeftVal: '$0.00',
      raceLeftSub: '$100 × 0.90^500 ≈ 1.3 × 10^-21 (WIPED OUT)',
      raceRightTitle: '25% KELLY SIZING',
      raceRightVal: '$49,833',
      raceRightSub: '$100 × 1.0125^500 ≈ 498.3x GROWTH',

      histHeader: 'FROM BELL LABS TO WALL STREET: 1956–2019',
      histNodes: [
        { yr: '1956', title: 'John L. Kelly Jr.', desc: 'Bell Labs paper links Shannon info rate to optimal log-growth betting' },
        { yr: '1962', title: 'Beat the Dealer', desc: 'Ed Thorp proves blackjack card counting + Kelly sizing in practice' },
        { yr: '1969', title: 'Princeton Newport', desc: 'Thorp hedge fund compounds ~19%/yr for ~20 years with 0 down years' },
        { yr: '2019', title: 'Ole Peters · Nature', desc: 'Nature Physics formalizes ergodicity breaking in modern economics' },
      ],

      shieldTag: '25% KELLY SHIELD ACTIVE · TIME WORKS FOR YOU',
      endTag: 'VERIFIED ACADEMIC SOURCES',
      endTitle: 'SURVIVE THE PATH FIRST; ONLY THEN DOES EDGE COMPOUND',
      endSub: 'Kelly (1956) Bell Labs · Thorp (1962–1988) · Peters (2019) Nature Physics',

      subs: [
        { a: 0.5,      b: bT(2) - 0.1,  zh: 'Take a fair coin: Heads pays {+50%}, Tails loses {!40%}.' },
        { a: bT(2),    b: bT(4) - 0.1,  zh: 'Your expected return is {+5%} per flip. Sounds like free money?' },
        { a: bT(4),    b: bT(6) - 0.1,  zh: 'Bet all $100 twice: first Heads lifts you to {$150}.' },
        { a: bT(6),    b: bT(7.9),      zh: 'Then Tails cuts 40%—leaving only {!$90} in your hand.' },
        { a: bT(12.2), b: bT(14.5),     zh: 'Why does a positive-EV bet lose {!10%} after one win and one loss?' },
        { a: bT(14.6), b: bT(17.0),     zh: 'Expected value averages {100 parallel people} flipping once.' },
        { a: bT(17.2), b: bT(19.6),     zh: 'In real life, you live one timeline—returns {multiply} in series.' },
        { a: bT(19.8), b: bT(21.9),     zh: 'After 50 heads and 50 tails, $100 shrinks to {!$0.52}.' },
        { a: bT(22.2), b: bT(25.2),     zh: 'Plot 100 simulated timelines on one log-scale chart:' },
        { a: bT(25.3), b: bT(28.0),     zh: 'A few rare outliers drag the gold average up to {$13,150}.' },
        { a: bT(28.2), b: bT(31.8),     zh: 'Yet {!86.4%} of individual paths end up losing money.' },
        { a: bT(32.0), b: bT(35.8),     zh: 'Ensemble average fails time average—that is {Ergodicity Breaking}.' },
        { a: bT(36.2), b: bT(39.2),     zh: 'In 1956, Bell Labs scientist John Kelly solved the paradox:' },
        { a: bT(39.3), b: bT(42.0),     zh: 'Never go all-in. Bet only a fixed {fraction f} of your bankroll.' },
        { a: bT(42.2), b: bT(45.0),     zh: 'All-in bleeds {!-5.13%} per flip; 50% stalls flat at zero.' },
        { a: bT(45.1), b: bT(47.9),     zh: 'At {f* = 25%}, your compound growth hits its unique peak.' },
        { a: bT(48.2), b: bT(51.0),     zh: 'Over 1,000 flips: the all-in player hits {!zero}.' },
        { a: bT(51.1), b: bT(53.9),     zh: 'The 25% Kelly player compounds $100 into {$49,833}.' },
        { a: bT(54.2), b: bT(58.5),     zh: 'Mathematician Ed Thorp took Kelly from blackjack to Wall Street,' },
        { a: bT(58.6), b: bT(62.9),     zh: 'compounding {~19% a year} for two decades with zero down years.' },
        { a: bT(63.2), b: bT(67.0),     zh: 'In a multiplicative world, {survival} beats raw expected value.' },
        { a: bT(67.2), b: bT(71.5),     zh: 'Survive the drawdowns, and {time} finally works for you.', big: 1 },
      ],
    },
  };

  const L = I18N[LANG];

  /* Precompute 100 deterministic paths for Act III (Seed 2019) */
  const PATHS = (() => {
    const r = rng(2019);
    const out = [];
    for (let p = 0; p < 100; p++) {
      const pts = [100];
      let w = 100;
      for (let k = 1; k <= 100; k++) {
        w *= r() < 0.5 ? 1.5 : 0.6;
        pts.push(w);
      }
      out.push({ pts, end: w });
    }
    return out;
  })();

  /* Compound growth function G(f) = 0.5 ln(1 + 0.5f) + 0.5 ln(1 - 0.4f) */
  const growthPerFlip = f => Math.exp(0.5 * Math.log(1 + 0.5 * f) + 0.5 * Math.log(1 - 0.4 * f)) - 1;

  function drawSubtitles(fr, t) {
    const isEn = LANG === 'en';
    const baseSize = isEn ? 38 : 48;
    const bigSize = isEn ? 45 : 60;
    for (const s of L.subs) {
      if (t < s.a || t > s.b) continue;
      const cs = K.parseMark(s.zh), str = cs.map(c => c.ch).join('');
      const size = s.big ? bigSize : baseSize;
      const track = isEn ? 0.4 : size * 0.08;
      const y = 942;
      const aIn = ss(t, s.a, s.a + 0.28);
      const aOut = 1 - ss(t, s.b - 0.30, s.b);
      const a = aIn * aOut;

      /* Subtle dark caption pill so text always reads crisply over night grid */
      const mw = fr.measure(str, { font: isEn ? 'lorab' : 'serif', size, track });
      fr.rect(W / 2 - mw / 2 - 42, y - size * 0.85, mw + 84, size * 1.7, {
        r: 14, fill: '#040812', fa: 0.72 * a, color: '#64E3F6', a: 0.14 * a, w: 1,
      });

      const n = Math.max(1, cs.length), stg = Math.min(isEn ? 0.008 : 0.022, 0.32 / n);
      fr.chars(str, W / 2, y, {
        font: isEn ? 'lorab' : 'serif',
        size, track, color: PAL.ink, shadow: 0.88, shadowBlur: 14, shadowY: 2,
      }, i => {
        const k = seg(t, s.a + i * stg, s.a + i * stg + 0.16), tone = cs[i].tone;
        return {
          a: smooth(k) * aOut,
          blur: (1 - k) * 3 + (1 - aOut) * 4,
          color: tone === 'red' ? PAL.rose : tone === 'gold' ? PAL.gold : PAL.ink,
        };
      });
    }
  }

  function drawCitationHud(fr, t) {
    for (const c of L.cites) {
      if (t < c.a || t > c.b) continue;
      const a = fade(t, c.a, c.b, 0.45, 0.45);
      if (a <= 0.01) continue;
      fr.rect(1280, 44, 540, 74, { r: 12, fill: '#0A101D', fa: 0.78 * a, color: PAL.gold, a: 0.30 * a, w: 1.2 });
      fr.text(c.t1, 1800, 68, { font: 'mono', size: 19, track: 0.8, color: PAL.gold, align: 'r', a });
      fr.text(c.t2, 1800, 96, { font: 'mono', size: 17, track: 0.5, color: PAL.en, align: 'r', a: a * 0.9 });
    }
  }

  function drawCoin(fr, cx, cy, r, spinAngle, labelTop, labelBot, accent, a = 1) {
    if (a <= 0.01) return;
    const sx = Math.cos(spinAngle);
    const wScale = Math.max(0.08, Math.abs(sx));
    const isHeads = sx >= 0;
    const col = isHeads ? accent : PAL.rose;
    fr.g({ at: [cx, cy], a }, () => {
      fr.glow(0, 0, r * 1.9, col, 0.22);
      /* Edge rim for 3D coin thickness */
      const rimShift = (1 - wScale) * 14 * (sx >= 0 ? 1 : -1);
      fr.ellipse(rimShift, 0, r * wScale, r, { fill: '#1B2232', color: col, w: 2.5, a: 0.7 });
      /* Coin face */
      fr.ellipse(0, 0, r * wScale, r, {
        fill: '#0D1526', fa: 0.96, color: col, w: 3.5, glow: 14, glowColor: col, glowA: 0.45,
      });
      fr.ellipse(0, 0, r * 0.84 * wScale, r * 0.84, { color: col, w: 1.2, dash: [6, 6], a: 0.5 });
      if (wScale > 0.22) {
        fr.g({ s: [wScale, 1] }, () => {
          fr.text(isHeads ? labelTop : labelBot, 0, -14, {
            font: 'latinm', size: r * 0.46, color: col, glow: 10, glowColor: col,
          });
          fr.text(isHeads ? 'HEADS · 50%' : 'TAILS · 50%', 0, r * 0.40, {
            font: 'mono', size: 19, track: 1.5, color: PAL.ink, a: 0.85,
          });
        });
      }
    });
  }

  /* Act I: Opening Fair Coin + Hands-On $100 Two-Flip Test (Bars 0 - 8) */
  function drawActOne(fr, t, a, shieldMode = 0) {
    if (a <= 0.01) return;
    const lt = t;
    const flipPhase = lt < bT(4)
      ? lt * 2.2
      : lt < bT(5.7)
        ? lerp(lt * 2.2, 0, ss(lt, bT(4.0), bT(4.9)))
        : lerp(0, Math.PI, ss(lt, bT(5.8), bT(6.7)));

    fr.g({ a }, () => {
      fr.text(shieldMode ? L.shieldTag : L.openHead, W / 2, 185, {
        font: LANG === 'en' ? 'mono' : 'serifm', size: 32, track: 2,
        color: shieldMode ? PAL.gold : PAL.ink,
      });

      /* Left: Metallic Coin + Optional 25% Kelly Shield */
      const coinCx = shieldMode > 0 ? lerp(460, W / 2, clamp(shieldMode)) : 460;
      const coinCy = 465;
      if (shieldMode > 0) {
        const sp = 0.5 + 0.5 * Math.sin(t * Math.PI / BEAT);
        fr.circle(coinCx, coinCy, 198, {
          color: PAL.gold, w: 4, dash: [14, 8], a: (0.65 + 0.3 * sp) * shieldMode, glow: 18, glowColor: PAL.gold,
        });
        fr.text('f* = 25% SHIELD · +0.62% / FLIP', coinCx, coinCy + 235, {
          font: 'mono', size: 22, track: 2, color: PAL.gold, a: shieldMode,
        });
      }
      drawCoin(fr, coinCx, coinCy, 148, shieldMode ? 0 : flipPhase, '+50%', '-40%', PAL.gold, 1);

      /* Right Top: Rule Cards */
      if (!shieldMode && lt < bT(4.3)) {
        const ruleA = 1 - ss(lt, bT(3.8), bT(4.3));
        fr.g({ a: ruleA }, () => {
          fr.rect(790, 275, 440, 170, { r: 16, fill: '#0C1424', fa: 0.90, color: PAL.gold, w: 2, a: 0.7 });
          fr.text(L.coinRuleH, 1010, 325, { font: LANG === 'en' ? 'mono' : 'serifm', size: 26, color: PAL.gold });
          fr.text(L.coinRuleHVal, 1010, 388, { font: 'latinm', size: 46, color: PAL.ink, glow: 8, glowColor: PAL.gold });

          fr.rect(1280, 275, 440, 170, { r: 16, fill: '#150B14', fa: 0.90, color: PAL.rose, w: 2, a: 0.7 });
          fr.text(L.coinRuleT, 1500, 325, { font: LANG === 'en' ? 'mono' : 'serifm', size: 26, color: PAL.rose });
          fr.text(L.coinRuleTVal, 1500, 388, { font: 'latinm', size: 46, color: PAL.ink, glow: 8, glowColor: PAL.rose });

          const evA = ss(lt, bT(1.8), bT(2.6));
          fr.g({ a: evA }, () => {
            fr.rect(790, 485, 930, 210, { r: 18, fill: '#0A101D', fa: 0.92, color: PAL.gold, w: 2.2, a: 0.8 });
            fr.text(L.coinEvLabel, 1070, 545, { font: LANG === 'en' ? 'mono' : 'serifm', size: 30, color: PAL.sub });
            fr.text(L.coinEvSub, 1070, 610, { font: 'mono', size: 24, color: PAL.en });
            fr.text(L.coinEvVal, 1525, 585, {
              font: 'latinm', size: 96, color: PAL.gold, glow: 16, glowColor: PAL.gold, glowA: 0.45,
            });
          });
        });
      }

      /* Right: Live Hands-On $100 -> $150 -> $90 Trial (Bars 4 - 8) */
      if (!shieldMode && lt >= bT(3.8)) {
        const triA = ss(lt, bT(3.8), bT(4.3));
        const k1 = E.out3(seg(lt, bT(4.3), bT(5.3)));
        const k2 = E.out3(seg(lt, bT(6.0), bT(7.0)));
        const bal = k2 > 0 ? lerp(150, 90, k2) : lerp(100, 150, k1);
        const balCol = k2 > 0.2 ? PAL.rose : k1 > 0.1 ? PAL.gold : PAL.ice;

        fr.g({ a: triA }, () => {
          fr.rect(780, 250, 960, 500, { r: 20, fill: '#0A101D', fa: 0.92, color: balCol, w: 2, a: 0.55 });
          fr.text(L.trialTitle, 1260, 305, { font: LANG === 'en' ? 'mono' : 'serifm', size: 30, color: PAL.ink });

          /* Baseline $100 dashed reference */
          const barX0 = 860, barMaxW = 760, baseW = barMaxW * (100 / 160);
          const curW = barMaxW * (bal / 160);
          fr.rect(barX0, 410, barMaxW, 48, { r: 12, fill: '#151E30' });
          fr.rect(barX0, 410, Math.max(12, curW), 48, {
            r: 12, fill: balCol, glow: 14, glowColor: balCol,
          });
          fr.line(barX0 + baseW, 385, barX0 + baseW, 480, { color: PAL.ice, w: 2.5, dash: [6, 5], a: 0.85 });
          fr.text('$100', barX0 + baseW, 365, { font: 'mono', size: 22, color: PAL.ice });

          /* Big balance readout */
          fr.text('$' + Math.round(bal), 1260, 560, {
            font: 'latinm', size: 112, color: balCol, glow: 18, glowColor: balCol, glowA: 0.45,
          });

          /* Step badges */
          fr.text(L.trialStart + ' $100', 930, 665, { font: 'mono', size: 22, color: PAL.en });
          fr.text(L.trialFlip1, 1255, 665, { font: 'mono', size: 22, color: PAL.gold, a: ss(lt, bT(4.4), bT(5.0)) });
          fr.text(L.trialFlip2, 1585, 665, { font: 'mono', size: 22, color: PAL.rose, a: ss(lt, bT(6.0), bT(6.6)) });

          if (lt > bT(6.7)) {
            fr.text(L.trialVerdict, 1260, 718, {
              font: LANG === 'en' ? 'mono' : 'serifm', size: 26, color: PAL.rose, a: ss(lt, bT(6.7), bT(7.2)),
            });
          }
        });
      }
    });
  }

  /* Act II: Ensemble Average vs Time Average Side-by-Side (Bars 12 - 22) */
  function drawEnsembleVsTime(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(12);
    const kLeft = E.out3(seg(lt, bT(1.5), bT(4.2)));
    const kRight = E.out3(seg(lt, bT(5.2), bT(8.5)));
    const beatPulse = 0.5 + 0.5 * Math.sin(lt * Math.PI / BEAT);

    fr.g({ a }, () => {
      fr.text(L.cmpHeader, W / 2, 195, { font: LANG === 'en' ? 'mono' : 'serifm', size: 32, track: 2, color: PAL.ink });

      /* Left Card: Ensemble Average ($13,150) */
      fr.rect(160, 245, 760, 560, { r: 20, fill: '#0F131E', fa: 0.92, color: PAL.gold, a: 0.65 + 0.2 * beatPulse, w: 2 });
      fr.text(L.ensTitle, 540, 298, { font: LANG === 'en' ? 'mono' : 'serif', size: 31, color: PAL.gold });
      fr.text(L.ensSub, 540, 344, { font: LANG === 'en' ? 'sansr' : 'serifr', size: 24, color: PAL.en });
      fr.text(L.ensFormula, 540, 392, { font: 'mono', size: 22, color: PAL.ink });

      /* 10x5 grid of parallel players (50 Gold + 50 Rose) */
      for (let i = 0; i < 50; i++) {
        const col = i % 10, row = Math.floor(i / 10);
        const px = 260 + col * 62, py = 442 + row * 24;
        const win = (i + row) % 2 === 0;
        const pop = ss(kLeft, i / 70, i / 70 + 0.25);
        fr.circle(px, py, 7, { fill: win ? PAL.gold : PAL.rose, fa: (0.78 + 0.16 * beatPulse) * pop });
      }

      fr.text(L.ensResTitle, 540, 595, { font: LANG === 'en' ? 'mono' : 'serifm', size: 25, color: PAL.sub });
      const ensDisp = Math.round(lerp(100, 13150, kLeft));
      fr.text('$' + ensDisp.toLocaleString('en-US'), 540, 682, {
        font: 'latinm', size: 108, color: PAL.gold, glow: 14 + 8 * beatPulse, glowColor: PAL.gold, glowA: 0.42,
      });
      fr.text(L.ensResNote, 540, 762, { font: 'mono', size: 22, color: PAL.gold });

      /* Right Card: Time Average ($0.52) */
      const rightA = 0.28 + 0.72 * ss(lt, bT(4.8), bT(5.5));
      fr.g({ a: rightA }, () => {
        fr.rect(1000, 245, 760, 560, { r: 20, fill: '#150B12', fa: 0.92, color: PAL.rose, a: 0.65 + 0.25 * beatPulse, w: 2.2 });
        fr.text(L.timTitle, 1380, 298, { font: LANG === 'en' ? 'mono' : 'serif', size: 31, color: PAL.rose });
        fr.text(L.timSub, 1380, 344, { font: LANG === 'en' ? 'sansr' : 'serifr', size: 24, color: PAL.en });
        fr.text(L.timFormula, 1380, 392, { font: 'mono', size: 22, color: PAL.ink });

        /* Stepped decay staircase: $100 -> $90 -> $81 -> $72.9 -> ... -> $0.52 */
        const steps = 10;
        const scanIdx = (lt * 2.5) % steps;
        for (let s = 0; s < steps; s++) {
          const sx = 1070 + s * 64;
          const hFrac = Math.pow(0.86, s);
          const barH = Math.max(4, 115 * hFrac);
          const pop = ss(kRight, s / 12, s / 12 + 0.2);
          const hi = Math.max(0, 1 - Math.abs(scanIdx - s) * 0.55);
          fr.rect(sx, 548 - barH, 44, barH, {
            r: 5, fill: mix(PAL.rose, '#FDA4AF', hi * 0.55), fa: (0.85 - s * 0.05) * pop,
          });
        }
        fr.line(1065, 550, 1705, 550, { color: PAL.en, w: 1.5, a: 0.5 });

        fr.text(L.timResTitle, 1380, 595, { font: LANG === 'en' ? 'mono' : 'serifm', size: 25, color: PAL.sub });
        const timVal = 100 * Math.pow(0.90, 50 * kRight);
        fr.text('$' + timVal.toFixed(2), 1380, 682, {
          font: 'latinm', size: 108, color: PAL.rose, glow: 14 + 10 * beatPulse, glowColor: PAL.rose, glowA: 0.45,
        });
        fr.text(L.timResNote, 1380, 762, { font: 'mono', size: 22, color: '#FCA5A5' });
      });
    });
  }

  /* Act III: 100 Simulated Parallel Timelines on Log Chart (Bars 22 - 36) */
  function drawParallelUniverses(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(22);
    const drawK = E.out2(seg(lt, 0.8, bT(6.0)));
    const revealLose = ss(lt, bT(6.2), bT(7.5));

    const gx0 = 230, gx1 = 1690, gy0 = 235, gy1 = 760;
    const logMin = -2, logMax = 4.6; // $0.01 to ~$40,000
    const X = step => lerp(gx0, gx1, step / 100);
    const Y = val => {
      const lv = clamp(Math.log10(Math.max(0.01, val)), logMin, logMax);
      return lerp(gy1, gy0, (lv - logMin) / (logMax - logMin));
    };

    fr.g({ a }, () => {
      fr.text(L.simHeader, W / 2, 185, { font: LANG === 'en' ? 'mono' : 'serifm', size: 32, track: 2, color: PAL.ink });

      /* Glass chart frame */
      fr.rect(gx0, gy0, gx1 - gx0, gy1 - gy0, { r: 16, fill: '#080E1A', fa: 0.88, color: '#334155', w: 1.5 });

      /* Log Y gridlines */
      const ticks = [
        { v: 10000, lbl: '$10,000' },
        { v: 1000,  lbl: '$1,000' },
        { v: 100,   lbl: '$100', base: true },
        { v: 10,    lbl: '$10' },
        { v: 1,     lbl: '$1' },
        { v: 0.1,   lbl: '$0.10' },
      ];
      for (const tk of ticks) {
        const py = Y(tk.v);
        fr.line(gx0, py, gx1, py, {
          color: tk.base ? PAL.ice : '#334155',
          w: tk.base ? 2.2 : 1,
          dash: tk.base ? [10, 6] : [],
          a: tk.base ? 0.8 : 0.45,
        });
        fr.text(tk.lbl, gx0 - 18, py, {
          font: 'mono', size: 20, color: tk.base ? PAL.ice : PAL.en, align: 'r',
        });
      }

      /* 100 Simulated Trajectories */
      const maxStep = Math.max(1, Math.floor(drawK * 100));
      for (let p = 0; p < PATHS.length; p++) {
        const path = PATHS[p];
        const isLoser = path.end < 100;
        const pts = [];
        for (let s = 0; s <= maxStep; s++) pts.push([X(s), Y(path.pts[s])]);
        const col = isLoser
          ? mix('#475569', PAL.rose, revealLose)
          : mix('#64E3F6', PAL.gold, 0.4);
        const alpha = isLoser ? lerp(0.22, 0.36, revealLose) : 0.65;
        fr.poly(pts, { color: col, w: isLoser ? 1.5 : 2.2, a: alpha });
      }

      /* Ensemble Mean Curve (100 * 1.05^step) */
      const meanPts = [];
      for (let s = 0; s <= maxStep; s++) meanPts.push([X(s), Y(100 * Math.pow(1.05, s))]);
      fr.poly(meanPts, { color: PAL.gold, w: 4.5, glow: 14, glowColor: PAL.gold, a: 0.95 });
      if (maxStep > 20) {
        const last = meanPts[meanPts.length - 1];
        fr.spark(last[0], last[1], 7, PAL.gold, 1);
      }

      /* Legend inside top-left of chart with subtle dark backing pill */
      fr.rect(gx0 + 16, gy0 + 14, 720, 78, { r: 10, fill: '#060B18', fa: 0.84, color: '#334155', a: 0.5, w: 1 });
      fr.text(L.simLegendEns, gx0 + 32, gy0 + 36, { font: LANG === 'en' ? 'mono' : 'sansm', size: 22, color: PAL.gold, align: 'l' });
      fr.text(L.simLegendLose, gx0 + 32, gy0 + 70, { font: LANG === 'en' ? 'mono' : 'sansm', size: 22, color: PAL.rose, align: 'l', a: 0.55 + 0.45 * revealLose });

      /* 86.4% Loss Callout Card (Bars 28 - 36) */
      if (revealLose > 0.02) {
        fr.g({ a: revealLose }, () => {
          fr.rect(980, 495, 680, 235, { r: 18, fill: '#170910', fa: 0.94, color: PAL.rose, w: 2.2, glow: 16, glowColor: PAL.rose, glowA: 0.3 });
          fr.text(L.simBadge, 1320, 535, { font: 'mono', size: 20, track: 2, color: PAL.rose });
          fr.text(L.simVerdictBig, 1320, 615, { font: 'latinm', size: 96, color: PAL.rose, glow: 14, glowColor: PAL.rose });
          fr.text(L.simVerdictSub, 1320, 695, { font: LANG === 'en' ? 'mono' : 'serifm', size: LANG === 'en' ? 20 : 22, color: PAL.ink });
        });
      }

      fr.text(L.simCite, W / 2, 795, { font: 'mono', size: 20, color: PAL.en });
    });
  }

  /* Act IV-A: Kelly Fractional Sizing & Growth Curve G(f) (Bars 36 - 48) */
  function drawKellyCurve(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(36);

    /* Sweep slider f: hold 100% -> sweep to 50% -> lock onto 25% */
    let fCur = 1.0;
    if (lt < bT(5.5)) {
      fCur = lerp(1.0, 0.25, ss(lt, bT(2.5), bT(4.5)));
    } else if (lt < bT(7.8)) {
      fCur = lerp(0.25, 1.0, ss(lt, bT(5.5), bT(6.3)));
      if (lt > bT(6.6)) fCur = lerp(1.0, 0.50, ss(lt, bT(6.6), bT(7.5)));
    } else {
      fCur = lerp(0.50, 0.25, ss(lt, bT(8.2), bT(9.4)));
    }

    const gCur = growthPerFlip(fCur);
    const winMult = 1 + 0.5 * fCur;
    const loseMult = 1 - 0.4 * fCur;
    const pairMult = winMult * loseMult;
    const fCol = fCur <= 0.30 ? PAL.gold : fCur <= 0.55 ? PAL.ice : PAL.rose;
    const beatPulse = 0.5 + 0.5 * Math.sin(lt * Math.PI / BEAT);

    fr.g({ a }, () => {
      fr.text(L.kellyHeader, W / 2, 175, { font: LANG === 'en' ? 'mono' : 'serifm', size: 32, track: 2, color: PAL.ink });

      /* Top Bankroll Splitter Bar ($100 = Risk f + Reserve 1-f) */
      const bx = 220, bw = 1120, by = 228, bh = 54;
      fr.rect(bx, by, bw, bh, { r: 12, fill: '#0E1729', color: PAL.ice, w: 1.5 });
      const riskW = Math.max(16, bw * fCur);
      fr.rect(bx, by, riskW, bh, { r: 12, fill: fCol, glow: 10, glowColor: fCol });
      fr.text(`${L.kellyAtRisk}: ${Math.round(fCur * 100)}%`, bx + 20, by + 27, {
        font: 'mono', size: 22, color: '#050811', align: 'l',
      });
      if (1 - fCur > 0.16) {
        fr.text(`${L.kellySafe}: ${Math.round((1 - fCur) * 100)}%`, bx + bw - 20, by + 27, {
          font: 'mono', size: 22, color: PAL.ice, align: 'r',
        });
      }

      /* Growth Curve Plot (x: f 0%..100%, y: G(f) -6.5%..+2.8%) */
      const cx0 = 220, cx1 = 1340, cy0 = 316, cy1 = 765;
      const Xf = f => lerp(cx0, cx1, f);
      const Yg = g => lerp(cy1 - 24, cy0 + 82, (g - (-0.060)) / (0.024 - (-0.060)));

      fr.rect(cx0, cy0, cx1 - cx0, cy1 - cy0, { r: 16, fill: '#080E1A', fa: 0.90, color: '#334155', w: 1.5 });
      fr.text(L.kellyCurveTitle, (cx0 + cx1) / 2, cy0 + 28, { font: 'mono', size: 21, color: PAL.en });

      /* Zero growth line */
      const yZero = Yg(0);
      fr.line(cx0, yZero, cx1, yZero, { color: PAL.ice, w: 2, dash: [8, 6], a: 0.75 });
      fr.text('0.00%', cx0 - 14, yZero, { font: 'mono', size: 20, color: PAL.ice, align: 'r' });

      /* Curve Points */
      const curvePts = [];
      const revealCurve = E.out2(seg(lt, bT(1.5), bT(5.0)));
      const nPts = 80;
      for (let i = 0; i <= nPts; i++) {
        const f = (i / nPts);
        curvePts.push([Xf(f), Yg(growthPerFlip(f))]);
      }
      fr.poly(curvePts, { k: revealCurve, color: PAL.gold, w: 4, glow: 12, glowColor: PAL.gold });

      /* Key Milestones on Curve: f*=25%, f=50%, f=100% */
      if (revealCurve > 0.35) {
        const px25 = Xf(0.25), py25 = Yg(growthPerFlip(0.25));
        fr.circle(px25, py25, 9, { fill: PAL.gold, glow: 14, glowColor: PAL.gold });
        fr.text(L.kellyPeakTag + ' · ' + L.kellyPeakVal, px25 + 22, py25 - 32, { font: 'mono', size: 21, color: PAL.gold, align: 'l' });
      }
      if (revealCurve > 0.60) {
        const px50 = Xf(0.50), py50 = Yg(0);
        fr.circle(px50, py50, 8, { fill: PAL.ice });
        fr.text(L.kellyDoubleTag, px50 + 22, py50 - 24, { font: 'mono', size: 20, color: PAL.ice, align: 'l' });
      }
      if (revealCurve > 0.90) {
        const px100 = Xf(1.0), py100 = Yg(growthPerFlip(1.0));
        fr.circle(px100, py100, 8, { fill: PAL.rose });
        fr.text(L.kellyAllinTag + ' · ' + L.kellyAllinVal, cx1 - 42, py100 - 10, { font: 'mono', size: 20, color: PAL.rose, align: 'r' });
      }

      /* Live Moving Marker */
      const mx = Xf(fCur), my = Yg(gCur);
      fr.line(mx, cy0 + 50, mx, cy1, { color: fCol, w: 1.5, dash: [4, 5], a: 0.65 });
      fr.circle(mx, my, 14 + 7 * beatPulse, { color: fCol, w: 1.8, a: 0.35 + 0.35 * beatPulse });
      fr.spark(mx, my, 9 + 2 * beatPulse, fCol, 1);

      /* Right Side Readout Panel */
      fr.rect(1390, 228, 370, 537, { r: 18, fill: '#0A101D', fa: 0.92, color: fCol, w: 2, a: 0.62 + 0.22 * beatPulse });
      fr.text(L.kellyReadoutTitle, 1575, 275, { font: LANG === 'en' ? 'mono' : 'serifm', size: 26, color: PAL.sub });
      fr.text(`${Math.round(fCur * 100)}%`, 1575, 365, {
        font: 'latinm', size: 96, color: fCol, glow: 14 + 8 * beatPulse, glowColor: fCol,
      });
      const sign = gCur >= 0 ? '+' : '';
      fr.text(`${sign}${(gCur * 100).toFixed(2)}% / flip`, 1575, 445, { font: 'mono', size: 26, color: fCol });

      fr.line(1430, 495, 1720, 495, { color: '#334155', w: 1.2 });
      fr.text(`${L.kellyWinLabel}: × ${winMult.toFixed(3)}`, 1575, 550, { font: 'mono', size: 24, color: PAL.gold });
      fr.text(`${L.kellyLoseLabel}: × ${loseMult.toFixed(3)}`, 1575, 608, { font: 'mono', size: 24, color: PAL.rose });
      fr.text(`${L.kellyPairLabel}: × ${pairMult.toFixed(4)}`, 1575, 682, {
        font: 'mono', size: 25, color: pairMult >= 1 ? PAL.gold : PAL.rose,
      });
    });
  }

  /* Act IV-B: 1,000-Flip Comparison Race ($0.00 vs $49,833) (Bars 48 - 54) */
  function drawThousandFlipRace(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(48);
    const kLeft = E.out3(seg(lt, 0.8, 3.0));
    const kRight = E.out3(seg(lt, 3.2, 6.2));
    const pulse = 0.5 + 0.5 * Math.sin(lt * Math.PI / BEAT);

    fr.g({ a }, () => {
      fr.text(L.raceHeader, W / 2, 195, { font: LANG === 'en' ? 'mono' : 'serifm', size: 32, track: 2, color: PAL.ink });

      /* Left Card: 100% All-in -> $0.00 */
      fr.rect(180, 265, 730, 495, { r: 20, fill: '#150B12', fa: 0.92, color: PAL.rose, w: 2, a: 0.8 });
      fr.text(L.raceLeftTitle, 545, 330, { font: LANG === 'en' ? 'mono' : 'serif', size: 32, color: PAL.rose });
      fr.text(L.raceLeftVal, 545, 468, { font: 'latinm', size: 122, color: PAL.rose, glow: 16, glowColor: PAL.rose, glowA: 0.4 });
      fr.rect(280, 585, 530, 22, { r: 11, fill: '#28131D' });
      fr.rect(280, 585, Math.max(10, 530 * (1 - kLeft) * 0.4), 22, { r: 11, fill: PAL.rose });
      fr.text(L.raceLeftSub, 545, 675, { font: 'mono', size: 22, color: '#FCA5A5' });

      /* Right Card: 25% Kelly -> $49,833 */
      fr.rect(1010, 265, 730, 495, { r: 20, fill: '#0F131E', fa: 0.92, color: PAL.gold, w: 2.4, a: 0.75 + 0.2 * pulse });
      fr.text(L.raceRightTitle, 1375, 330, { font: LANG === 'en' ? 'mono' : 'serif', size: 32, color: PAL.gold });
      const dispVal = Math.round(lerp(100, 49833, kRight));
      fr.text('$' + dispVal.toLocaleString('en-US'), 1375, 468, {
        font: 'latinm', size: 118, color: PAL.gold, glow: 20 + 8 * pulse, glowColor: PAL.gold, glowA: 0.45,
      });
      fr.rect(1110, 585, 530, 22, { r: 11, fill: '#1E2433' });
      fr.rect(1110, 585, Math.max(14, 530 * 0.94 * kRight), 22, { r: 11, fill: PAL.gold, glow: 12, glowColor: PAL.gold });
      fr.text(L.raceRightSub, 1375, 675, { font: 'mono', size: 22, color: PAL.gold });
    });
  }

  /* Pixel-width line wrapper so card descriptions never overflow in zh or en */
  function wrapLines(fr, text, maxW, fontOpt) {
    const tokens = LANG === 'en' ? text.split(' ') : Array.from(text);
    const sep = LANG === 'en' ? ' ' : '';
    const lines = [];
    let cur = '';
    for (const tk of tokens) {
      const next = cur ? cur + sep + tk : tk;
      if (fr.measure(next, fontOpt) <= maxW || !cur) {
        cur = next;
      } else {
        lines.push(cur);
        cur = tk;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  /* Act V-A: Real-World Milestones 1956 - 2019 (Bars 54 - 63) */
  function drawHistoricalTimeline(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(54);
    const beatPulse = 0.5 + 0.5 * Math.sin(lt * Math.PI / BEAT);
    fr.g({ a }, () => {
      fr.text(L.histHeader, W / 2, 195, { font: LANG === 'en' ? 'mono' : 'serifm', size: 32, track: 2, color: PAL.ink });

      /* Horizontal spine line + continuous light tracer */
      const x0 = 200, x1 = 1720, yLine = 320;
      const lineK = E.out2(seg(lt, 0.4, bT(5.5)));
      const xTip = lerp(x0, x1, lineK);
      fr.line(x0, yLine, xTip, yLine, { color: PAL.gold, w: 3, a: 0.75 });
      const tracerX = lerp(x0, xTip, (lt * 0.22) % 1);
      fr.comet(tracerX, yLine, 160, 8, PAL.gold, 0.85 * lineK);

      L.histNodes.forEach((nd, i) => {
        const kx = lerp(290, 1630, i / 3);
        const pop = E.out3(seg(lt, 0.8 + i * bT(1.5), 1.8 + i * bT(1.5)));
        if (pop <= 0.01) return;
        const nodeGlow = 10 + 8 * (0.5 + 0.5 * Math.sin(lt * Math.PI / BEAT + i * 0.9));
        fr.g({ a: pop }, () => {
          fr.circle(kx, yLine, 12, { fill: PAL.gold, glow: nodeGlow, glowColor: PAL.gold });
          fr.text(nd.yr, kx, yLine - 52, { font: 'latinm', size: 52, color: PAL.gold, glow: nodeGlow, glowColor: PAL.gold });

          const cardW = 408;
          fr.rect(kx - cardW / 2, yLine + 50, cardW, 340, {
            r: 16, fill: '#0A101D', fa: 0.92, color: PAL.gold, a: 0.48 + 0.2 * beatPulse, w: 1.8,
          });
          fr.text(nd.title, kx, yLine + 108, { font: 'mono', size: 25, color: PAL.ice });

          const descOpt = { font: LANG === 'en' ? 'sansr' : 'serifr', size: LANG === 'en' ? 23 : 24 };
          const lines = wrapLines(fr, nd.desc, cardW - 44, descOpt);
          const yStart = yLine + (lines.length >= 3 ? 188 : 208);
          lines.forEach((ln, li) => {
            fr.text(ln, kx, yStart + li * 42, Object.assign({ color: PAL.ink }, descOpt));
          });
        });
      });
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: { root: 0, drone: 1, bpm: BPM },
    draw(fr, t) {
      fr.look.bg = 'night';
      fr.look.bloom = 0.40;
      fr.look.grain = 0.04;

      K.watermark(fr, L.watermark, 0.55);
      K.chapterMark(fr, t, L.marks, DUR);
      drawCitationHud(fr, t);

      /* Act I: Opening Fair Coin + $100 Two-Flip Test (Bars 0 - 8) */
      if (t < bT(8.1)) {
        drawActOne(fr, t, fade(t, 0, bT(8.1), 0.45, 0.45), 0);
      }

      /* Drop A: Title Card (Bars 8 - 12) */
      if (t >= bT(7.9) && t <= bT(12.2)) {
        const lt = t - bT(8);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.32 * (1 - Math.abs(lt) / 0.45), PAL.ice);
        K.titleNight(fr, Math.max(0, lt), {
          badge: L.titleBadge,
          zh: L.titleMain,
          sub: L.titleSub,
          en: L.titleEn,
          size: L.titleSize,
          track: L.titleTrack,
          cy: 425,
          lineY: 545,
          a: fade(t, bT(8), bT(12.1), 0.25, 0.55),
        });
      }

      /* Act II: Ensemble vs Time Side-by-Side (Bars 12 - 22) */
      if (t >= bT(11.9) && t <= bT(22.1)) {
        drawEnsembleVsTime(fr, t, fade(t, bT(11.9), bT(22.1), 0.45, 0.45));
      }

      /* Act III: 100 Parallel Universes & 86.4% Loss (Bars 22 - 36) */
      if (t >= bT(21.9) && t <= bT(36.1)) {
        drawParallelUniverses(fr, t, fade(t, bT(21.9), bT(36.1), 0.45, 0.45));
      }

      /* Act IV-A: Kelly Fraction f & Growth Curve (Bars 36 - 48) */
      if (t >= bT(35.9) && t <= bT(48.1)) {
        drawKellyCurve(fr, t, fade(t, bT(35.9), bT(48.1), 0.45, 0.45));
      }

      /* Act IV-B: 1,000-Flip Comparison Race (Bars 48 - 54) */
      if (t >= bT(47.9) && t <= bT(54.1)) {
        drawThousandFlipRace(fr, t, fade(t, bT(47.9), bT(54.1), 0.45, 0.45));
      }

      /* Act V-A: Thorp & Peters Timeline (Bars 54 - 63) */
      if (t >= bT(53.9) && t <= bT(63.1)) {
        drawHistoricalTimeline(fr, t, fade(t, bT(53.9), bT(63.1), 0.45, 0.45));
      }

      /* Act V-B: Finale Loop — Coin Protected by 25% Kelly Shield + RuleCard (Bars 63 - 72) */
      if (t >= bT(62.9)) {
        const endFade = fade(t, bT(62.9), DUR, 0.5, 0.8);
        const shieldK = ss(t, bT(63.2), bT(64.5));
        const coinFade = 1 - 0.82 * ss(t, bT(66.8), bT(67.8));
        drawActOne(fr, t, endFade * coinFade, shieldK);

        const cardA = ss(t, bT(66.8), bT(67.8)) * (1 - ss(t, DUR - 0.8, DUR));
        if (cardA > 0.01) {
          const borderGlow = mix(PAL.gold, '#FFF5D6', 0.35 + 0.35 * Math.sin(t * Math.PI / BEAT));
          K.ruleCard(fr, W / 2, 475, 1340, 240, L.endTitle, L.endSub, {
            tag: L.endTag,
            bg: '#080D19',
            border: borderGlow,
            titleColor: PAL.gold,
            titleSize: LANG === 'en' ? 38 : 44,
            a: cardA,
          });
        }
      }

      /* Unpitched beat-aligned SFX */
      fr.sfx(bT(4.3), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(6.0), 'thud', { gain: 0.75 });
      fr.sfx(bT(8.0), 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bT(13.5), 'soft', { gain: 0.65 });
      fr.sfx(bT(17.2), 'thud', { gain: 0.65 });
      fr.sfx(bT(25.3), 'shimmer', { gain: 0.65 });
      fr.sfx(bT(28.2), 'thud', { gain: 0.75 });
      fr.sfx(bT(36.2), 'soft', { gain: 0.65 });
      fr.sfx(bT(45.1), 'bloom', { root: 2, gain: 0.7 });
      fr.sfx(bT(51.1), 'shimmer', { gain: 0.7 });
      for (let i = 0; i < 4; i++) fr.sfx(bT(54.8) + i * bT(1.5), 'tock', { pitch: i % 2, gain: 0.45 });
      fr.sfx(bT(66.8), 'shimmer', { gain: 0.65 });

      drawSubtitles(fr, t);
    },
  });
})();
