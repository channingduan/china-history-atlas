# Changelog

All notable changes to **China History Atlas (`china-history-atlas`)** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-13

### Added
- **真实地理底图引擎**：基于 `d3-geo` Albers 等面积圆锥投影（`geoConicEqualArea`）与 `world-atlas` 50m 真实海岸线，支持自动海岸线 `<clipPath>` 裁切及球面外环/内孔拓扑归一化。
- **五千年 28 个核心历史时期**：完整覆盖约公元前 3000 年（满天星斗·多元文明）至公元 2026 年（中华人民共和国），包含夏商周、春秋战国、秦汉、三国两晋南北朝、隋唐五代、宋辽夏金元、明清、民国与现代。
- **连续时间轴与平滑形变**：
  - `flubber` 多边形缓存插值引擎，按 `lineageId` 平滑过渡跨时期疆域与色彩。
  - 28 朝代直显色带 + 24 个精细纪年刻度尺 +「28 期目录」速查弹窗 + 悬浮年份/年号预览。
  - 实时同步五千年精确纪年、帝王年号（`reigns.ts`）与迁都动态弧线。
- **动态历史水系与长城**：内置黄河三大历史河道（1194 年前北流 / 1194–1855 夺淮南流 / 1855 至今山东入渤海）、605 年起显隐的京杭大运河及战国/秦/汉/明长城防线。
- **古今对照与现代 34 省全量标注**：
  - 支持 `古今对照 / 仅古名 / 仅今名` 三态切换、现代 34 省界透明度滑块与「历史疆域叠影对比」。
  - 收录 60+ 历史名城与现代行政中心，点击弹出历代称谓演变卡片。
  - 现代中国视图支持 34 个省级行政区 6 色邻接不重色着色、全部省名与省会/直辖市/特别行政区防重叠标注，以及右侧可筛选速查名录。
- **自动化验证**：Vitest 数据完整性与时间轴测试套件（11 项校验）、GitHub Actions CI 及 GitHub Pages 部署工作流。
