# Vibe Video Workflow — HD-2D Pixel Edition (`vibe-knowledge-studio-pixel`)

全流程 **「猫知大赏 / Vibe Catpedia」HD-2D 像素科普短片生产工作流**（`1920×1080 @ 30fps`）：
基于 `vibe-knowledge-studio` 完整引擎打造，锁定 **`480×270`（4×）像素世界 + `960×540`（2×）原创多动作像素猫 + 1080p 聚光灯光影 + FusionPixel12 清晰像素字卡 + 衬线双语双行字幕**，无缝接入 **AGY → GitHub → Modal → GitHub Release** 云端出片管线。

---

## 一、已固化的核心资产与样本工程

| 路径 | 说明 | 状态 |
|---|---|---|
| `GEMINI.md` / `SKILL.md` | HD-2D 像素黑金工作流锁定铁律与 5 步出片指令 | ✅ 固化 |
| `engine/vk-pixel.js` | `480×270` 像素画布、`960×540` `2×` 原创 8 动作猫、`bakePixelProp` 通用道具锁风着色器、顶部章节导航条、像素字卡 | ✅ 固化 |
| `engine/styles.json` | 新增 `hd2d` 默认预设（85% 暖琥珀黑金 / 7.5% 夜空冷蓝 / 7.5% 朱红警示） | ✅ 固化 |
| `engine/fonts/FusionPixel12-zh_hans.woff2` | SIL OFL 开源中文像素字体（`get_fonts.py` 与 `modal_render.py` 已自动同步烘焙） | ✅ 固化 |
| `engine/modal_render.py` | 独立 Modal 应用 `vibe-knowledge-studio-pixel`，支持双语多容器切片并发出片 | ✅ 云端就绪 |
| `examples/hd2d_cat_showcase/` | 原创猫 8 种动作、四方黑框眼镜/领结配饰、统一描边道具样本展板 | ✅ 已验收 |
| `projects/机会成本_opportunity_cost/` | 第 1 期《机会成本》30 秒 HD-2D 像素中文试片工程 | ✅ 已验收 |
| `projects/` & `examples/` | 继承原 `vibe-knowledge-studio` 全量工程与参考模板作为底座 | ✅ 保留 |

---

## 二、快速命令（本机测试仅中文 / 正式出片走 Modal）

```bash
# 1. 新建 HD-2D 像素项目（默认 style=hd2d）
python scripts/new_film.py "projects/<中文主题>_<英文简写>" --title "中文片名" --en-title "English Title"

# 2. 生成双语旁白时间轴
python engine/tts.py "projects/<中文主题>_<英文简写>"

# 3. 确定性 & 关键帧检查（Windows 本机推荐 --browser edge）
python engine/render.py "projects/<中文主题>_<英文简写>" --det --browser edge
python engine/render.py "projects/<中文主题>_<英文简写>" --lang zh --browser edge --stills 2.2 8.5 16.5

# 4. 本机试片仅渲中文版（--no-export 不写入 F 盘归档）
python engine/render.py "projects/<中文主题>_<英文简写>" --lang zh --jobs 4 --browser edge
python engine/render.py "projects/<中文主题>_<英文简写>" --lang zh --events --browser edge
python engine/audio.py "projects/<中文主题>_<英文简写>" --lang zh --tts "projects/<中文主题>_<英文简写>/audio/voice_zh.wav" --no-export
python engine/qa.py "projects/<中文主题>_<英文简写>/renders/final_zh.mp4"

# 5. 正式双语全片交付：推送 GitHub 自动调度 Modal 云端并发出片到 GitHub Release
git add projects/<topic> && git commit -m "feat: add <topic>" && git push origin main
```
