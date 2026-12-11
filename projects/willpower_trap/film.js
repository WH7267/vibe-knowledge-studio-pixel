/* 《伪自律陷阱》 — style=night, mode=silent
 * The Willpower Trap
 * Bilingual independent modes: ?lang=zh (default) | ?lang=en
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, ss, E, fade, rgba, mix } = VK;
  const K = VKit;
  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';
  const PROFILE = {"id": "night", "name": "夜曲", "en_name": "Night Cinema", "world": "C", "font": "serifr", "palette": {"bg": "#03040A", "ink": "#F8F9F8", "accent": "#64E3F6", "secondary": "#F8D893", "muted": "#879399"}, "look": {"bloom": 1.0, "grain": 0.04}, "motion": {"duration": 2.4, "fps": 30, "easing": "io3"}, "signature": ["深空暗场星点", "冷冰蓝与暖金对比", "粒子聚字片名卡", "极简章节标"], "use_cases": ["信息论", "物理机制", "数学概率", "宏观科普"], "recipe": ["单一物理隐喻贯穿全片", "粒子/辉光只服务重点", "1/5 句子留白不配新图"], "avoid": ["用无意义星点连线充当配图", "同时移动两个主体"]};
  const SUBS = [
    { a: 0.5, b: 4.5, zh: '把这里替换成第一句{关键词}。', en: 'Replace with your {opening hook}.' },
  ];
  const MARKS = [
    { t: 0.4, no: '01', zh: '引', en: 'HOOK' },
  ];
  /* Content-driven adaptive timing: write all scenes first, then snap UP to 4-bar phrase @ 112.9 BPM */
  const CONTENT_END = Math.max(0.0, ...SUBS.map(s => s.b), 12) + 2.0;
  const T = VK.snapBars(CONTENT_END, 112.9, 4);
  const { bpm: BPM, beat: BEAT, bar: BAR, dur: DUR, bT } = T;

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'C',
    meta: { root: 0, drone: 1, bpm: BPM, bars: T.bars, exportZh: "伪自律陷阱", exportEn: "The Willpower Trap" },
    draw(fr, t) {
      VStyles.apply(fr, PROFILE, t);
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, MARKS, DUR);

      // Use bT(bar) to lock key scene cuts & SFX onto 112.9 BPM musical beats
      if (t >= bT(2) && t <= bT(4.5)) {
        K.titleNight(fr, t - bT(2), { badge: LANG === 'en' ? 'VIBE CATPEDIA' : '猫知大赏', zh: LANG === 'en' ? "The Willpower Trap" : "伪自律陷阱", sub: LANG === 'en' ? 'SUBTITLE' : '副标题', en: LANG === 'en' ? "伪自律陷阱" : "The Willpower Trap", a: fade(t, bT(2), bT(4.5), 0.5, 0.6) });
      }
      fr.sfx(0.4, 'chord', {});
      fr.sfx(bT(2), 'bloom', {});

      VStyles.caption(fr, t, SUBS, PROFILE, { lang: LANG });
    },
  });
})();
