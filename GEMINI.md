# Vibe Video Workflow — HD-2D Pixel Edition (`vibe-knowledge-studio-pixel`)

当你在本工作区创作「猫知大赏 / Vibe Catpedia」HD-2D 像素科普/历史/财经短片时，必须严格遵循以下已锁定规范：

1. **主流程与项目命名**：先读 [SKILL.md](SKILL.md)、[references/visualization-design.md](references/visualization-design.md) 与 [references/engine-api.md](references/engine-api.md)。新建专题目录统一采用 **`projects/<中文主题>_<英文简写>`**（默认 `--style hd2d`）。
2. **双精度分层像素网格铁律（严禁 Mixels 混搭）**：
   - **世界 / 场景 / 道具**：固定 **`480×270`** 离屏画布，关闭抗锯齿（`imageSmoothingEnabled = false`），**4× 整数倍放大**至 `1920×1080`；
   - **常驻猫主角**：独享 **`960×540` 独立高精像素层（2× 整数放大）**，整体比例 +10%（约 `196px` 站高）。
   - **1080p 光影后处理**：聚光灯锥形光束（`P.spotlight`）、景深光斑（`P.bokeh`）、暗角（`P.vignette`）叠加在像素层之上。
3. **色彩锁定比例（85% / 7.5% / 7.5%）**：
   - **`85%` 暖琥珀黑金**：深炭黑底 `#060403` ~ 砖木褐 `#342214` ~ 香槟金 `#E5C67E` / `#F7E7BD`；
   - **`7.5%` 夜空冷蓝**：`#0A1624` ~ `#7DBCE6`（仅用于夜窗、冷对比、消散态）；
   - **`7.5%` 朱红警示**：`#6E1B16` ~ `#D9583C` / `#FF7A59`（仅用于真实代价、转折警示）。
4. **常驻原创像素猫主角规范**：
   - 统一调用 `P.cat(p, cx, cy, t, { pose, acc, flipX })`（支持 `idle`、`walk`、`wave`、`point`、`think`、`shock`、`push`、`sit` 8 种动作）；
   - **不穿衣服**，可佩戴**四方黑框眼镜（`glasses`）**与**红金领结（`bowtie`）**（严禁再用圆框眼镜）。
5. **通用道具统一锁风管线（`bakePixelProp`）**：
   - 所有道具最低逻辑尺寸 **`>= 28×28`**（禁止 `12×12` 小糊块）；
   - 一律通过 `P.drawBakedProp` / `P.props` 自动完成硬边二值化、85/7.5/7.5 调色板量化与统一 `1px #241208` 深褐描边。
6. **界面、字卡与双语字幕规范**：
   - **严禁 RPG 游戏 UI**（无血条、经验条、Lv、菜单选择框）；
   - **顶部常驻横向章节导航条**：`P.chapterNav(fr, t, CHAPTERS, DUR, { lang: LANG, a: uiOut })`（`y = 0..42px`）；
   - **双角猫水印避让**：`K.watermark(fr, null, 0.85 * uiOut, { lang: LANG, topY: 54 })`（左上角 `30px` 标下移至 `y=54` 避开顶部导航条，右下角 `46px` 角标不变）；
   - **中间字卡**：用 `P.card` / `P.titleCard` + **`FusionPixel12`（`font: 'pixel'`）大号清晰像素字体**（正文字卡 `26–34px`、核心词/数字 `40–84px`、片名 `88–136px`）；英文版仅放大封面大标题使其醒目，其余偏小的 `63–78px` 级舞台字体按 **+10%** 微调即可；
   - **底部双语双行字幕**：保留原有清晰衬线体（`K.subs(fr, t, SUBS, 'obsidian', { lang: LANG })`，中文主字 `48px` / 下方英译 `34px`，英文主字 `43px` / 下方中译 `31px`）。
7. **时长对齐与“给选题直推云端渲染”铁律**：
   - **黄金 8 秒开场 + 活性时长 1 小节收束**：`VK.snapBars(CONTENT_END, 112.9, 1)` 让片尾停留控制在 **3–5 秒**；
   - **中/英双语时长对齐**：正式片需通过 `narration.json` 校准 `en_rate` 与句间 `gap`（如英文放慢至 `-4% ~ -8%`），保证英文版与中文版总时长差控制在合理拍节内（禁止英文比中文快 4 秒以上）；
   - **唯一默认出片路径**：写完 `projects/<topic>/` 后，**不跑本机渲染或截帧**，直接执行 `git add projects/<topic> && git commit -m "feat: add <topic>" && git push origin main`，交由 `.github/workflows/render.yml` → `engine/modal_render.py` 在云端自动完成 `tts.py`、`--det` 校验、双语并发渲染、`qa.py` 质检并发布至 **GitHub Release**；
   - **仅当用户明确要求“本机测试 / 先看试片”时**：才允许在本机只跑中文版（`--lang zh --browser edge --no-export`），绝不顺手渲英文或污染 `F:\完整影片-*`。
8. **视觉精雕四禁令（告别简陋 PPT 感）与大纲 10% 灵动润色权**：
   - **四禁令**（在 HD-2D 像素规范之上同步追加生效）：① **去框令**：禁用大圆角粗框 PPT 卡片堆砌（数据悬浮可用 `K.nakedMetric`）；② **去装饰英文标签令**：中文画面严禁堆 `PAIN / TARGET / SYSTEM CRASH` 等大写等宽英文（仅右上保留真实斜体文献 `K.citation`）；③ **器物精雕取代火柴人**：坚持 `P.cat` + `P.drawBakedProp` 统一道具管线，金银/印章/分支可配 `K.giltCoin / stampSeal / luminaBranch`；④ **同幕逐句高亮点亮 + 渐进箭头导视 + 禁止五句话停同一死画面（中/英双版新片均须严格执行）**：单屏绝对静止不超过 2.5 秒；严禁让 3–5 句以上旁白（如 20–45 秒）停在静态多框字卡上只靠微光/猫闲置撑场。共享大舞台跨多句时，必须每句驱动一次可见状态切换——依次点亮当前讲到的环节（讲过退暗）、沿因果链用 `K.luminaBranch` 动态画箭头指过去，或切入该句的新道具/小猫动作。同时保持科普大白话因果链不跳步、比喻符合日常常识、人物名称音画严格一致。
   - **大纲与金句 10% 灵动润色权**：用户带来的选题大纲与黄金句（如来自 Gemini App）保持 **90% 主干与核心金句还原**，允许在 **10% 范围内**对字句衔接、口语节拍与前 8 秒开场切入点做灵动润色与再创作，不被原文死板限制创意。
