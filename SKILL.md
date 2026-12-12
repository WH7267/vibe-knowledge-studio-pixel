---
name: vibe-knowledge-studio-pixel
description: >
  全流程「猫知大赏 / Vibe Catpedia」HD-2D 像素科普短片工作流（工程位于
  C:\Users\ahhao\.gemini\antigravity\scratch\vibe-knowledge-studio-pixel）。
  包含：480x270 (4x) 像素世界 + 960x540 (2x) 原创 8 动作橘猫（方框黑眼镜、无衣物）+
  85%暖琥珀黑金/7.5%夜蓝/7.5%朱红锁定色板 + 统一 1px 描边道具着色器 + 顶部章节导航条 +
  FusionPixel12 清晰像素字卡 + 衬线双语双行字幕 + 云端 Modal 并发出片。
---

# 猫知大赏 · HD-2D 像素科普工作流（Vibe Knowledge Studio Pixel）

本仓库基于 `vibe-knowledge-studio` 完整引擎升级固化，专门用于生产 **HD-2D 像素黑金风格** 的中/英双语知识短片（`1920×1080 @ 30fps`）。

---

## 核心锁定规范（全部已定稿）

1. **双精度分层像素网格**：
   - 场景、砖墙、透视地板、门框与道具：统一绘制在 **`480×270`**（`4×` 硬边整数放大，禁止糊边抗锯齿）。
   - 原创常驻猫主角：独立渲染在 **`960×540`**（`2×` 硬边整数放大，整体比例 +10%，站高约 `196px`）。
   - 顶层 `1080p` 后处理：叠加 `P.spotlight` 聚光灯锥、`P.bokeh` 景深光斑、`P.vignette` 暗角。
2. **固定色板比例（85% / 7.5% / 7.5%）**：
   - `85%` 暖琥珀黑金（`#060403` ~ `#E5C67E` / `#F7E7BD`）；
   - `7.5%` 夜空冷蓝（`#0A1624` ~ `#7DBCE6`）；
   - `7.5%` 朱红警示（`#6E1B16` ~ `#D9583C` / `#FF7A59`）。
3. **常驻像素猫主角（`P.cat`）**：
   - 内建 `idle`、`walk`、`wave`、`point`、`think`、`shock`、`push`、`sit` 8 种动作；
   - **不穿衣服**，配饰统一使用**四方黑框眼镜（`glasses`）**与可选**红金领结（`bowtie`）**（禁止圆框眼镜）。
4. **通用道具锁风管线（`P.drawBakedProp` / `P.props`）**：
   - 所有道具最低尺寸 `>= 28×28` 逻辑像素，自动经过透明阈值二值化、85/7.5/7.5 色板量化和 `1px #241208` 深褐描边，确保任何新片新道具画风零漂移。
5. **界面、字卡与字幕铁律**：
   - **禁止任何 RPG 游戏 UI**（无血条、经验条、Lv、菜单选项框）；
   - **最顶部固定横向章节导航条**：`P.chapterNav`（`y=0..42px`）；
   - **双角猫水印**：`K.watermark(fr, null, 0.85 * uiOut, { lang: LANG, topY: 54 })`；
   - **中间字卡**：使用 `FusionPixel12`（`font: 'pixel'`）大号清晰像素字体（`26–34px` / 数字 `40–84px` / 标题 `88–136px`）；
   - **底部双语双行字幕**：保留衬线体 `K.subs(fr, t, SUBS, 'obsidian', { lang: LANG })`。
6. **黄金 8 秒钩子 + 双语时长对齐 + 给选题直推云端渲染**：
   - 开场 `0–3s` 单焦点具体动作 + `<=15` 字零行话大白话，第 4 小节（`~8.5s`）破题落片名卡；
   - `VK.snapBars(CONTENT_END, 112.9, 1)` 单小节收束（片尾 3–5 秒）；
   - **双语时长对齐**：正式片在 `narration.json` 调整 `en_rate` 与句间停顿，避免英文比中文快 4 秒以上；
   - **给选题直接上云端（禁止默认本机测试/渲染）**：写完 `projects/<topic>/` 后**不在本机跑渲染或截帧**，直接 `git push origin main` 触发 `.github/workflows/render.yml` → `engine/modal_render.py`（云端自动完成 `tts.py`、`--det`、双语并发渲染、`qa.py`）→ GitHub Release 直链下载 `.mp4`；
   - **仅当用户明确要求本机测试时**：只渲染中文版（`--lang zh --jobs 4 --browser edge --no-export`）。
7. **视觉精雕四禁令 + 大纲/金句 10% 灵动润色权（追加规范）**：
   - **视觉精雕四禁令**：① **去框令**：禁用大圆角粗框 PPT 卡片堆文字（数字可用 `K.nakedMetric` 无框悬浮）；② **去装饰英文标签令**：中文画面禁塞 `PAIN / TARGET / SYSTEM CRASH` 等大写监控英文（仅右上角保留真文献斜体 `K.citation`）；③ **器物精雕取代火柴人**：禁止火柴人/单圆，道具走 `P.drawBakedProp` 或 `K.giltCoin / stampSeal / luminaBranch`；④ **同幕逐句高亮点亮 + 渐进箭头导视 + 禁止五句话停同一死画面（中/英双版均须严格执行）**：单屏静止不超 2.5 秒；严禁 3–5 句以上旁白（20–45 秒）停在同一张静态多框/字卡图上只靠微弱呼吸光撑场——共享大舞台跨多句时必须每句点亮当前步骤、退暗已讲完项、动态长出导视箭头 `K.luminaBranch` 或切入新类比道具；英文版仅放大封面大标题，其余 `63–78px` 阶段字体微调 **+10%** 即可。
   - **大纲与金句 10% 灵动润色权**：用户自带的大纲或黄金句（如 Gemini App 文案）保留 **90% 核心思想与金句灵魂**，授权对最多 **10%** 的字句衔接、口语节拍与前 8 秒开场切入画面做灵动微调与创意发挥，不被死板框架束缚。

---

## 标准制作命令

```bash
# 1. 新建 HD-2D 像素短片工程（默认 style=hd2d, mode=narrated）
python scripts/new_film.py "projects/中文主题_english_slug" --title "中文片名" --en-title "English Title"

# 2. 写完 facts.md / storyboard.md / narration.json / film.js / publish.md 后直接推送云端 Modal 出片（唯一默认路径）：
git add projects/中文主题_english_slug && git commit -m "feat: add hd2d film" && git push origin main

# 3. 仅当用户明确要求“本机测试”时（只跑中文，不写 F 盘）：
python engine/tts.py "projects/中文主题_english_slug"
python engine/render.py "projects/中文主题_english_slug" --lang zh --jobs 4 --browser edge
python engine/render.py "projects/中文主题_english_slug" --lang zh --events --browser edge
python engine/audio.py "projects/中文主题_english_slug" --lang zh --tts "projects/中文主题_english_slug/audio/voice_zh.wav" --no-export
python engine/qa.py "projects/中文主题_english_slug/renders/final_zh.mp4"
```
