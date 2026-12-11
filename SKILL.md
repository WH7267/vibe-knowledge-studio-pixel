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
6. **黄金 8 秒钩子 + 双语时长对齐 + 测试/出片流**：
   - 开场 `0–3s` 单焦点具体动作 + `<=15` 字零行话大白话，第 4 小节（`~8.5s`）破题落片名卡；
   - `VK.snapBars(CONTENT_END, 112.9, 1)` 单小节收束（片尾 3–5 秒）；
   - **双语时长对齐**：正式片在 `narration.json` 调整 `en_rate` 与句间停顿，避免英文比中文快 4 秒以上；
   - **本地测试阶段仅渲染中文**：`python engine/render.py <proj> --lang zh --jobs 4 --browser edge`（配合 `--no-export`）；
   - **正式全片默认只走云端 Modal**：`git push` 自动触发 `.github/workflows/render.yml` → `engine/modal_render.py` → GitHub Release 直链下载 `.mp4`。

---

## 标准制作命令

```bash
# 1. 新建 HD-2D 像素短片工程（默认 style=hd2d, mode=narrated）
python scripts/new_film.py "projects/中文主题_english_slug" --title "中文片名" --en-title "English Title"

# 2. 生成双语 TTS 配音与时间轴（检查 zh/en 总时长是否接近）
python engine/tts.py "projects/中文主题_english_slug"

# 3. 确定性与关键帧检查（本机先查图，确认后再出片）
python engine/render.py "projects/中文主题_english_slug" --det --browser edge
python engine/render.py "projects/中文主题_english_slug" --lang zh --browser edge --stills 2.2 8.5 16.5 25.0

# 4. 仅当需要本机 30s 试片测试时（只跑中文，不写 F 盘）：
python engine/render.py "projects/中文主题_english_slug" --lang zh --jobs 4 --browser edge
python engine/render.py "projects/中文主题_english_slug" --lang zh --events --browser edge
python engine/audio.py "projects/中文主题_english_slug" --lang zh --tts "projects/中文主题_english_slug/audio/voice_zh.wav" --no-export
python engine/qa.py "projects/中文主题_english_slug/renders/final_zh.mp4"

# 5. 正式双语全片交付（推送 GitHub 自动调度 Modal 云端并发出片）
git add projects/中文主题_english_slug && git commit -m "feat: add hd2d film" && git push origin main
```
