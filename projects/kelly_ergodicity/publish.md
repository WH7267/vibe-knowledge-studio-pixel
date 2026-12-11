# 发布包 · 《凯利公式与遍历性破缺：为什么期望为正的游戏，一直玩下去也会破产？》

## 标题建议
- **中文主标题**：Vibe知识大赏｜期望收益 `+5%` 的公平硬币，为什么连玩下去 86% 的人会亏钱？【凯利公式与遍历性破缺】
- **英文独立版**：Kelly Criterion & Ergodicity Breaking: Why a Positive-EV Game Still Ruins You

## 简介
一枚正面赚 `50%`、反面亏 `40%` 的公平硬币，单轮算术期望高达 `+5%`——按传统经济学，你应该把把全仓梭哈。可现实中 `$100` 经历一正一反，手里却只剩 `$90`。

2019 年《自然·物理学》（Ole Peters）用这一经典悖论揭示了“**遍历性破缺（Ergodicity Breaking）**”：在乘性复利世界里，**集合平均 ≠ 时间平均**。而早在 1956 年，贝尔实验室科学家 **John L. Kelly Jr.** 就用信息论给出了最优仓位解 `f* = 25%`——数学家 **Edward O. Thorp** 更是凭此从二十一点赌场走进华尔街，实现近二十年年化约 `19%` 且无一年度亏损的传奇战绩。

## 双语渲染命令
```bash
# 中文独立版
python engine/render.py projects/kelly_ergodicity --lang zh
python engine/render.py projects/kelly_ergodicity --events --lang zh
python engine/audio.py projects/kelly_ergodicity --lang zh
python engine/qa.py projects/kelly_ergodicity/renders/final_zh.mp4

# 英文独立版
python engine/render.py projects/kelly_ergodicity --lang en
python engine/render.py projects/kelly_ergodicity --events --lang en
python engine/audio.py projects/kelly_ergodicity --lang en
python engine/qa.py projects/kelly_ergodicity/renders/final_en.mp4
```

## 话题标签
`#vibe知识大赏 #凯利公式 #遍历性破缺 #量化投资 #数学科普 #KellyCriterion #Ergodicity`
