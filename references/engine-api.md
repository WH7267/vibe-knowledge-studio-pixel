# 引擎 API 与 CLI 速查

## 一、`VK` 核心 API（`engine/vk.js`）

- `VK.film({ dur, fps, world, meta, draw(fr, t) })`：注册影片，暴露 `window.seek(t)`、`window.END`、`window.FPS`、`window.events()`。
- 时间与缓动：`clamp(x, a, b)`、`lerp(a, b, k)`、`seg(t, a, b)`、`smooth(x)`、`ss(t, a, b)`、`fade(t, a, b, fin, fout)`、`E.{lin, in2, out2, in3, out3, io3, out5, outExpo, outBack}`、`VK.snapBars(contentSec, bpm=112.9, unitBars=1)`（按内容时长向上对齐 1 小节 `2.13s`，让片尾收束落在 3–5 秒）。
- 旁白与时间轴：`VK.loadTimeline(lang)`（同步读取 `audio/timeline_<lang>.json`）、`VK.subsFromTimeline(tl, fallbackSubs)`（将 `tts.py` 真实时长绑定字幕/转场）。
- 确定性随机：`VK.hash(n)`、`VK.rng(seed)`、`VK.noise1(x)`。
- 颜色与品牌：`VK.rgba(hex, a)`、`VK.mix(c1, c2, k)`、`VK.brandLogo()`（预解码完成的 `cat_logo.png`）。
- `fr`（`Frame` 实例）常用绘图方法：
  - `fr.g(o, fn)`：带 `{ a, at: [x,y], rot, s, blur, clip, add }` 的上下文包装
  - `fr.layer(o, fn)`：离屏临时画布整体透明/缩放/模糊合成
  - `fr.glow(x, y, r, color, a)`、`fr.spark(x, y, r, color, a)`、`fr.comet(x, y, len, r, color, a, ang)`、`fr.flash(a, color)`
  - `fr.line(x1, y1, x2, y2, o)`、`fr.poly(pts, o)`（`o.k` 控制 0..1 生长进度）、`fr.along(pts, k)`（取路径前沿位置与切线角）、`fr.circle`、`fr.ellipse`、`fr.arc`、`fr.rect`、`fr.path`
  - `fr.text(str, x, y, o)`、`fr.chars(str, x, y, o, perFn)`
  - `fr.sfx(t, name, params)`：在 `draw` 中声明事件音效（`tick`, `soft`, `chord`, `bloom`, `rise`, `thud`, `tock`, `stamp`, `shimmer`, `hush`）
  - `fr.look.under(ctx, t)` / `fr.look.post(ctx, t)`：跳过中间辉光层，直接画在背景之后或画面最顶层

## 二、`VKit` 语法组件（`engine/vk-kit.js`）

- `VKit.subs(fr, t, SUBS, 'obsidian'|'gilt'|'flat'|'night', { lang })`（双语双行字幕：中文版上中/下英 **`34px`**，英文版上英/下中 **`31px`**）
- `VKit.watermark(fr, handle, a, opts)`（固定绘制「猫知大赏 / Vibe Catpedia」左上 + 放大 10% 右下双角猫 Logo 水印；`opts.lang` 支持 `'zh'|'en'`，HD-2D 版传 `topY: 54`）
- `VKit.chapterMark(fr, t, MARKS, end, { theme: 'obsidian' })`
- `VKit.hudYear(fr, t, CHAPTERS, end)`（带滚动里程表、文献出处与朱红印章）
- `VKit.titleNight(fr, lt, { badge, zh, sub, en, a })` / `VKit.titleGilt(fr, lt, { la, zh, tag, tagDy, size, track, a })`
- **黑金精雕无框补充组件**（适配非全像素数据对比与文献层）：
  - `VKit.giltCoin(fr, cx, cy, r, o)`、`VKit.nakedMetric(fr, cx, cy, valueText, label, o)`、`VKit.stampSeal(fr, cx, cy, chs, progress, o)`、`VKit.luminaBranch(fr, pts, k, o)`、`VKit.citation(fr, originalTitle, zhTitle, byline, a)`
- `VKit.gauge(fr, x, y, w, h, title, val, maxVal, o)` / `VKit.ruleCard(fr, cx, cy, w, h, title, body, o)`（默认暖黑金去框排版）
- `VKit.numberLine(fr, x0, x1, y, o)`、`VKit.footnote(fr, text, a)`

## 三、`VStyles` 风格系统（`engine/vk-styles.js`）

- `VStyles.apply(fr, profile, t)`：设置背景、粒子/网格底纹、辉光与颗粒强度（含 `obsidian`）
- `VStyles.caption(fr, t, SUBS, profile, { lang })`（自适应渲染双语双行字幕，中文版下方英文 `34px`，英文版下方中文 `31px`）

## 四、`VKPix` HD-2D 像素引擎（`engine/vk-pixel.js`）

- `VKPix.stage(fr, p => { ... })`：在 `480×270` 世界画布绘制背景/道具（`4×` 硬边放大），同时将 `P.cat` 队列自动渲染到独立 `960×540`（`2×`）高精猫图层
- `VKPix.cat(p, cx, cy, t, { pose, acc, flipX, scale })`：常驻原创 8 动作像素猫（`idle | walk | wave | point | think | shock | push | sit`，无衣物，支持 `glasses` 四方黑框眼镜、`bowtie` 红金领结、`alert`）
- `VKPix.drawBakedProp(p, key, cx, bottomY, w, h, drawVecFn, opts)` & `VKPix.props.{milkTea, soda, tire, hourglass}`：通用像素道具着色器（硬边二值化 + `85/7.5/7.5` 色板量化 + `1px #241208` 描边）
- `VKPix.spotlight` / `VKPix.bokeh` / `VKPix.vignette`：1080p 聚光灯锥、景深光斑与暗角
- `VKPix.chapterNav(fr, t, CHAPTERS, DUR, { lang, a })`：顶部常驻 `42px` 横向章节导航条（搭配 `K.watermark(..., { lang, topY: 54 })`）
- `VKPix.card` / `VKPix.titleCard`：像素边框大字号信息卡与片名卡（`font: 'pixel'`）
