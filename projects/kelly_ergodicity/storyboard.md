# 《凯利公式与遍历性破缺》分镜表

- **模式**：silent（无旁白双语电影感大片 · `--lang zh` / `--lang en` 独立成片）
- **风格**：night（深空冷夜 `#060B18`，金/红/青三色严格语义绑定）
- **节奏**：112.9 BPM（1 beat = 0.5314s, 1 bar = 2.1258s），共 72 小节 = `153.06` 秒 · 30 fps

| # 时间 | 字幕 / 旁白（中 / 英） | 画法 | 屏上是什么，在干什么 | 屏上小字 | 观众明白了什么 | 声音 |
|---|---|---|---|---|---|---|
| 1 · Bar 0–4 (0.5–8.4s) | 给你一枚公平硬币：正面涨 50%，反面跌 40%。/ A fair coin: Heads +50%, Tails -40%. | 亲自试 | 金属硬币翻转定格，上方给出 `+50%`（金）与 `-40%`（红）规则卡，右下角期望仪表跳到 `+5.0% / 轮` | `FAIR 50/50 COIN · EV = +5.0% / FLIP` | 这是一个单轮期望为正的诱人赌局 | chord + tick |
| 2 · Bar 4–8 (8.5–16.9s) | 你拿 100 块全仓下场：一正一反，手里的钱却只剩 90。/ Bet all $100: one head, one tail—and you're down to $90. | 当场做一遍 | `$100` 筹码柱先涨到 `$150`，反面落下立刻砍到 `$90`，红字标出 `1.5 × 0.6 = 0.90` | `$100 → $150 → $90 (-10%)` | 为什么正期望游戏一正一反反而亏钱？ | tick + tock + thud |
| 3 · Bar 8–12 (17.0–25.5s) | （片名卡落幕） | 只上字 | `titleNight` 粒子汇聚出片名《凯利公式与遍历性破缺》，副标：为什么期望为正的游戏，一直玩下去也会破产？ | `BELL LABS 1956 · NATURE PHYSICS 2019` | 点出主题，建立悬念 | bloom |
| 4 · Bar 12–17 (25.5–36.1s) | 传统期望算的是“同时找 100 个人各玩一次”的平均值。/ Expected value averages 100 people playing once at the same time. | 并排比 | 左卡金色展开“集合平均”：`(1.5+0.6)/2 = 1.05`，100 轮后均值冲向 `$13,150` | `ENSEMBLE AVERAGE · 1.05^100 = $13,150` | 传统期望值假设你可以同时分身百人 | soft + tick |
| 5 · Bar 17–22 (36.1–46.8s) | 但现实里你只有一条命，只能把结果连乘下去——每对缩水 10%。/ In life you have one timeline—gains multiply, shrinking 10% every pair. | 当场做一遍 | 右卡玫瑰红展开“时间平均”：`$100 → $90 → $81 → $72.90... → $0.52`，50 正 50 反跌掉 99.5% | `TIME AVERAGE · 0.90^50 = $0.52 (-99.5%)` | 乘法不可逆，单人时间线每对损耗 10% | tock + thud |
| 6 · Bar 22–28 (46.8–59.5s) | 把 100 个平行宇宙画在同一张图上：极少数暴富者把均值拉上天。/ Plot 100 parallel lives: one lucky outlier drags the average sky-high. | 摆到一张图上 | 对数坐标玻璃舱内 100 条轨迹从 `$100` 同时出发，几条冲破 `$10,000` 拉起金色均值线 | `100-PATH SIMULATION · LOG SCALE` | 均值被极少数“幸存暴富宇宙”绑架了 | shimmer |
| 7 · Bar 28–36 (59.5–76.5s) | 其余 86.4% 的时间线却全部亏钱，这就是“遍历性破缺”。/ Yet 86.4% of timelines end in loss—that is Ergodicity Breaking. | 摆到一张图上 | 低于 `$100` 水平线的 86 条轨迹集体亮起玫瑰红，标出 `86.4%` 亏损比例与 Ole Peters (2019) 引文卡 | `86.4% LOSE MONEY · Peters, Nature Physics 2019` | 你只能活在一条时间线上，集合平均≠时间平均 | thud + hush |
| 8 · Bar 36–42 (76.5–89.3s) | 1956 年贝尔实验室的凯利问：如果每次只押本金的一小部分 f 呢？/ In 1956, John Kelly asked: what if you only bet a fraction f each round? | 照着句子画 | 出现物理仓位滑块 `f`（0%–100%），把 `$100` 拆分为“场内筹码 `f`”与“安全金库 `1-f`” | `JOHN L. KELLY JR. · BELL LABS 1956` | 破局关键在于不把全部身家暴露在单次乘性回撤里 | soft |
| 9 · Bar 42–48 (89.3–102.0s) | 全仓是 -5.13%，2 倍凯利归零；唯有 f* = 25% 让复利爬到最高峰。/ All-in loses 5.13%, 2× Kelly stalls at zero; f* = 25% peaks at +0.62%/flip. | 当场做一遍 | 实时绘制增长率抛物线 `G(f)`，滑块依次停在 `100% (-5.13%)`、`50% (0.00%)`，最后金色锁定峰值 `f* = 25% (+0.62%/轮)` | `OPTIMAL KELLY f* = 25% · G = +0.62%/FLIP` | 凯利比例是让长期时间复合增长率最大的唯一峰值 | tick + bloom |
| 10 · Bar 48–54 (102.0–114.8s) | 同样的硬币连抛 1000 次：全仓彻底归零，25% 凯利滚到 49,833 块。/ Flip 1,000 times: all-in hits zero, while 25% Kelly compounds to $49,833. | 并排比 | 1000 轮终点（500 正 500 反典型路径）左右对比条：`100% 全仓 → $0.00` vs `25% 凯利 → $49,833 (498×)` | `1000 FLIPS (500H/500T) · 498× GROWTH` | 同一个赌局，只改仓位比例就从破产逆转为 498 倍 | shimmer |
| 11 · Bar 54–63 (114.8–133.9s) | 索普把它从赌场带进华尔街，二十年年化近 19% 且无一年亏损。/ Thorp took Kelly from blackjack to Wall Street—~19% a year for two decades. | 照着句子画 | 里程碑时间轴依次展开：`1956 Kelly` → `1962 Beat the Dealer` → `1967 Beat the Market` → `1969–88 PNP (~19%/yr)` → `2019 Peters` | `VERIFIED MILESTONES 1956–2019` | 凯利原则在现实金融与对冲基金史上经受了长期验证 | tock |
| 12 · Bar 63–72 (133.9–153.1s) | 先保证自己不被一轮波动踢出牌桌，正期望才会站在时间这一边。/ First survive every drawdown; only then does edge compound over time. | 只上字 | 画面回到开场的金属硬币与 `$100` 仪表，外部套上 `25%` 金色护盾环，最终落出闭环结论卡 | `SURVIVE THE PATH FIRST` | 全片收束，形成头尾闭环 | chord + shimmer |
