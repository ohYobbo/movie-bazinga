# 电影公司模拟经营游戏 MVP 设计文档

## 1. 项目定位

- 游戏类型：模拟经营 + 员工养成 + 电影制作
- 目标平台：网页端
- 美术风格：2D 像素风
- 参考体验：《开罗游戏发展国》
- 游戏模式：无限经营

玩家经营一家电影公司，通过招聘员工、制作电影、上映收票房、扩大办公室，不断提升公司知名度和历史票房成绩。

MVP 不包含：演员系统、员工职业、员工留学、员工离职、复杂宣发、IP 续集、全球市场、办公室装修。

## 2. 核心循环

1. 玩家获得初始资金和小办公室。
2. 招募员工。
3. 创建电影项目。
4. 选择电影类型、主题和预算。
5. 分配员工参与制作。
6. 时间推进，员工每 90 天贡献一次电影点数。
7. 365 天后电影完成。
8. 系统计算电影质量。
9. 电影自动上映 8 周。
10. 根据质量、知名度、竞争和冷门爆款机制结算票房。
11. 票房转化为公司资金。
12. 公司获得知名度。
13. 玩家升级办公室，招聘更多员工，继续制作电影。

## 3. 时间系统

```text
现实 2 秒 = 游戏内 1 天
电影制作周期 = 365 天
员工贡献周期 = 每 90 天一次
电影上映周期 = 8 周
每月 1 日 = 扣除工资和办公室租金
每月 1 日 = 招聘市场刷新
每年 6 月 1 日 = 举办电影节
```

时间控制：暂停、正常速度 2 秒/天、快进速度 1 秒/天。

## 4. 公司系统

公司字段：

```text
id
name
money
reputation
officeLevel
employees
movies
```

其中 `reputation` 表示公司知名度。

初始数值：

```text
money = 1000000
reputation = 0
officeLevel = 1
```

资金用途：招聘员工、支付工资、支付办公室租金、制作电影、升级办公室。

知名度影响：招聘市场员工质量、电影首周票房、办公室解锁。

## 5. 办公室系统

办公室只影响员工上限和同时制作电影数量。

| 等级 | 名称 | 月租 | 员工上限 | 同时制作电影 | 解锁知名度 |
|---|---:|---:|---:|---:|---:|
| 1 | 小办公室 | 20000 | 3 | 1 | 0 |
| 2 | 普通办公室 | 60000 | 6 | 2 | 100 |
| 3 | 创意工作室 | 150000 | 10 | 3 | 500 |
| 4 | 电影制作基地 | 400000 | 16 | 4 | 1500 |
| 5 | 影业总部 | 1000000 | 25 | 6 | 4000 |

升级规则：只能升级到已解锁办公室；升级后立即应用新上限和新月租；如果当前员工数超过新办公室上限，不允许降级。

## 6. 员工系统

MVP 员工没有职业区分，所有员工都可以参与任何电影。

员工字段：

```text
id
name
rarity
salary
creativity
script
vfx
editing
art
inspirationRate
status
assignedMovieId
```

能力项：创意、剧本、特效、剪辑、美工。

状态：空闲 `idle`、制作中 `working`。

稀有度：

```text
普通员工：salary = 50000 - 150000，单项能力 = 10 - 50，inspirationRate = 3% - 6%
优秀员工：salary = 150000 - 500000，单项能力 = 30 - 75，inspirationRate = 5% - 10%
明星员工：salary = 500000 - 1500000，单项能力 = 50 - 95，inspirationRate = 8% - 15%
```

工资：`月工资 = salary / 12`，每月 1 日扣除。

招聘费用：`签约金 = salary * 0.5`。

## 7. 招聘系统

每月 1 日刷新招聘市场，默认每次刷新 3 名候选员工。

招聘概率：

```text
知名度 0 - 99：普通 90%，优秀 10%，明星 0%
知名度 100 - 499：普通 75%，优秀 23%，明星 2%
知名度 500 - 1499：普通 55%，优秀 40%，明星 5%
知名度 1500+：普通 35%，优秀 55%，明星 10%
```

限制：员工数量不能超过办公室员工上限；资金不足时不能招聘。

## 8. 电影制作系统

电影字段：

```text
id
name
companyId
type
theme
budgetLevel
budgetCost
budgetMultiplier
status
startDate
finishDate
releaseDate
releaseWeek
creativityPoints
scriptPoints
vfxPoints
editingPoints
artPoints
finalQuality
isCultHit
cultHitMultiplier
totalBoxOffice
weeklyBoxOffice
assignedEmployeeIds
```

电影状态：制作中 `production`、上映中 `released`、已下映 `finished`。

创建电影流程：输入电影名、选择类型、选择主题、选择预算、选择至少 1 名员工、确认开拍。

电影类型：爱情、科幻、恐怖、动作、温情、喜剧、战争、动画。

电影主题：复古、血腥、黑暗、浪漫、荒诞、热血、压抑、治愈。

制作预算：

| 档位 | 成本 | 质量系数 |
|---|---:|---:|
| 低成本 | 200000 | 1.00 |
| 标准制作 | 600000 | 1.08 |
| 大制作 | 1500000 | 1.18 |

开拍时立即扣除制作成本。

## 9. 类型主题匹配系统

每个“类型 + 主题”组合有隐藏匹配系数：`matchMultiplier = 0.75 - 1.25`。

示例：

```text
动作 + 热血 = 1.25
爱情 + 浪漫 = 1.25
恐怖 + 血腥 = 1.20
温情 + 治愈 = 1.25
喜剧 + 荒诞 = 1.20
战争 + 压抑 = 1.15
动画 + 治愈 = 1.15
温情 + 血腥 = 0.75
喜剧 + 压抑 = 0.85
爱情 + 血腥 = 0.80
动画 + 黑暗 = 0.85
科幻 + 浪漫 = 0.90
```

玩家不直接看到数值，只看到提示：

```text
matchMultiplier >= 1.15：非常契合
1.00 - 1.14：比较契合
0.90 - 0.99：有些普通
0.80 - 0.89：有点奇怪
< 0.80：非常冷门
```

## 10. 员工贡献系统

每名参与电影制作的员工，每 90 天贡献一次点数。

基础贡献：

```text
employeeTotal = creativity + script + vfx + editing + art
baseContribution = employeeTotal / 10 + random(-10, 10)
baseContribution 最低为 1
```

灵感爆发：每次贡献时，按 `inspirationRate` 判断是否触发。触发时：

```text
finalContribution = baseContribution * random(2, 4)
```

否则：

```text
finalContribution = baseContribution
```

点数分配：

```text
creativityPoints += finalContribution * creativity / employeeTotal
scriptPoints += finalContribution * script / employeeTotal
vfxPoints += finalContribution * vfx / employeeTotal
editingPoints += finalContribution * editing / employeeTotal
artPoints += finalContribution * art / employeeTotal
```

贡献后生成日志：员工 X 为电影《Y》贡献了 Z 点；如果灵感爆发，显示“灵感爆发！”。

## 11. 电影质量计算

电影完成时计算最终质量。

基础质量：

```text
baseQuality =
creativityPoints * 0.20 +
scriptPoints * 0.25 +
vfxPoints * 0.20 +
editingPoints * 0.15 +
artPoints * 0.20
```

最终质量：

```text
finalQuality = baseQuality * matchMultiplier * budgetMultiplier * random(0.9, 1.1)
```

质量限制：最低 1，最高 100。

评分文案：0-30 灾难烂片，31-50 平庸之作，51-70 合格电影，71-85 佳作，86-100 神作。

## 12. 冷门爆款系统

冷门爆款是 MVP 的重点机制。

设计目的：允许不合适的类型和主题，因为制作点数特别高，而有概率变成意外爆款。让玩家愿意尝试奇怪组合，而不是永远选择最优搭配。

触发前提：

```text
matchMultiplier < 0.9
finalQuality >= 75
```

只有“类型主题不太合适”但“电影质量很高”的电影，才有资格成为冷门爆款。

冷门程度：

```text
coldness = 0.9 - matchMultiplier
```

质量溢出：

```text
qualityOverflow = finalQuality - 75
```

冷门爆款概率：

```text
cultHitChance = qualityOverflow * 0.015 + coldness * 0.8
```

概率限制：最低 0，最高 0.35。

示例：

```text
matchMultiplier = 0.80
finalQuality = 85
coldness = 0.1
qualityOverflow = 10
cultHitChance = 10 * 0.015 + 0.1 * 0.8 = 0.23
即 23% 概率成为冷门爆款
```

触发后：

```text
isCultHit = true
cultHitMultiplier = random(1.5, 2.5)
```

冷门爆款影响：

```text
首周票房 * cultHitMultiplier
票房留存率 + 0.1
总票房结算后额外知名度 + 50
电影评分文案追加：“冷门爆款”
历史榜单中显示特殊标签
```

未触发时：

```text
isCultHit = false
cultHitMultiplier = 1
```

UI 表现：电影完成时不提前告知是否冷门爆款。上映第一周结算后，如果触发，弹出事件：“观众被这部奇怪的电影迷住了！《电影名》成为冷门爆款！”

开发要求：冷门爆款判定只在电影上映首周前执行一次；不能每周重复判定；AI 公司电影也可以触发冷门爆款。

## 13. 票房系统

电影完成后自动上映，上映周期 8 周。

首周票房：

```text
firstWeekBoxOffice = baseMarket * qualityMultiplier * reputationMultiplier * budgetMultiplier * randomMultiplier * competitionMultiplier * cultHitMultiplier
```

参数：

```text
baseMarket = 300000
qualityMultiplier = 0.5 + finalQuality / 50
reputationMultiplier = 1 + company.reputation / 3000
budgetMultiplier = 电影预算系数
randomMultiplier = random(0.8, 1.2)
competitionMultiplier = 0.75 - 1.0
cultHitMultiplier = 如果冷门爆款则 1.5 - 2.5，否则 1
```

每周票房递减：

```text
retentionRate = 0.45 + finalQuality / 250 + (matchMultiplier - 1) * 0.15
```

如果是冷门爆款：`retentionRate += 0.1`。

留存率限制：最低 0.35，最高 0.8。

后续每周票房：

```text
currentWeekBoxOffice = previousWeekBoxOffice * retentionRate
```

公司票房分成：

```text
companyIncome = totalBoxOffice * 0.5
```

知名度增长：

```text
reputationGain = totalBoxOffice / 500000
```

额外奖励：如果 `finalQuality >= 85`，`reputationGain += 20`；如果 `isCultHit = true`，`reputationGain += 50`。

## 14. 竞争公司系统

MVP 包含 6 家 AI 电影公司：华不纳、派大蒙、迪土尼、米低梅、哥伦迪亚、豹门。

每家公司每年自动制作 2 部电影。

公司偏好：

```text
华不纳：动作、战争
派大蒙：科幻、动作
迪土尼：动画、温情
米低梅：爱情、温情
哥伦迪亚：喜剧、爱情
豹门：恐怖、黑暗
```

AI 电影生成规则：随机片名；根据公司偏好选择类型；随机主题；随机质量 40-90；随机上映日期；参与票房榜和电影节。

竞争影响：

```text
玩家电影上映首周，如果同期有 AI 电影上映：
每有一部同期电影，competitionMultiplier 减少 0.05
如果类型相同，额外减少 0.10
competitionMultiplier 最低为 0.75
```

## 15. 电影节系统

每年 6 月 1 日举行。

参赛范围：上一年上映并下映的所有电影，包括玩家电影和 AI 电影。

奖项：最佳剧本、最佳特效、最佳美术、最佳电影。

规则：

```text
最佳剧本：scriptPoints 最高
最佳特效：vfxPoints 最高
最佳美术：artPoints 最高
最佳电影：finalQuality 最高
```

奖励：

```text
单项奖：玩家公司 reputation + 50，money + 100000
最佳电影：玩家公司 reputation + 150，money + 500000
```

如果 AI 获奖，只记录结果，不影响玩家数值。

## 16. 榜单系统

当前上映榜：显示所有正在上映电影，按累计票房排序，显示排名、电影名、公司名、类型、累计票房、上映第几周。

历史票房榜：显示历史总票房前 10，显示排名、电影名、公司名、类型、总票房、上映年份。如果是冷门爆款，显示“冷门爆款”标签。

## 17. 资金为负规则

MVP 不做强制 Game Over。

当资金小于 0：不能招聘员工、不能开拍新电影、不能升级办公室；已有电影继续制作；正在上映电影继续产生收入。

救济贷款：

```text
如果资金连续 90 天小于 0：
触发贷款
money += 500000
reputation -= 20
最多触发 3 次
```

## 18. 页面设计

主界面：日期、资金、知名度、办公室等级、员工数量、正在制作电影数量、正在上映电影数量、时间控制按钮、像素办公室画面。

招聘页面：候选员工列表、姓名、稀有度、年薪、签约金、五项能力、灵感率、招聘按钮。

员工页面：员工列表、能力值、年薪、状态、当前参与电影、解雇按钮。

电影制作页面：创建电影、选择类型、选择主题、选择预算、选择员工、查看制作进度、查看电影点数、查看贡献日志。

票房页面：正在上映电影、每周票房、累计票房、历史票房榜、冷门爆款标签。

电影节页面：本届获奖结果、历史获奖记录、玩家获得的奖励。

## 19. 开发优先级

第一阶段：时间系统、公司资金和知名度、办公室限制、员工招聘、电影创建、员工分配、电影制作进度、员工贡献、电影质量计算、电影上映、票房结算。

第二阶段：冷门爆款机制、AI 竞争电影、当前上映榜、历史票房榜、电影节。

第三阶段：像素办公室动画、员工工作动画、电影完成弹窗、冷门爆款弹窗、电影节颁奖弹窗、票房数字滚动效果。

## 20. MVP 验收标准

开发完成后，游戏至少应满足：

```text
玩家可以从初始资金开始经营
玩家可以招聘员工
玩家可以创建电影并分配员工
电影会随时间推进完成
员工会周期性贡献点数
电影完成后会自动上映
票房会按周结算
票房会增加资金
电影会增加知名度
玩家可以升级办公室
AI 公司会生成电影
榜单会显示玩家和 AI 的电影
电影节会每年举办
不合适但高质量的电影有概率成为冷门爆款
冷门爆款会显著提升票房和知名度
```

## 21. 核心设计总结

MVP 的核心是：简单经营循环、员工数值成长、电影组合实验、票房反馈、冷门爆款惊喜、无限经营。

玩家主要乐趣来自：招聘不同能力的员工；尝试不同类型和主题组合；看到电影点数逐步成长；等待上映票房反馈；意外触发冷门爆款；用赚到的钱扩大公司规模。
