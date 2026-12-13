<div align="center">

# 华夏五千年 · 动态历史地理图册 (`China History Atlas`)

**在真实中国地理底图上，动态演绎从公元前 3000 年至今五千年华夏疆域变迁、政权分合、水系改道与古今名城对照**

简体中文 | [English](./README.en.md)

[![CI](https://img.shields.io/badge/CI-TypeScript%20%2B%20Vitest-2E7D67?style=flat-square)](./.github/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19-3A7CA5?style=flat-square)](https://react.dev/)
[![D3-geo](https://img.shields.io/badge/D3--geo-Albers%20Equal--Area-D67D29?style=flat-square)](https://d3js.org/d3-geo)
[![License: MIT](https://img.shields.io/badge/License-MIT-B92B27?style=flat-square)](./LICENSE)

</div>

> 🌐 **在线体验（GitHub Pages）**：推送代码并在仓库 `Settings → Pages` 中启用 GitHub Actions 后，即可通过 `https://channingduan.github.io/china-history-atlas/` 访问（本地运行详见下方「快速开始」）。

---

## 界面预览

| 盛唐全盛（公元 648 年 · 28 段色带与精细年表） | 现代中国 34 省级行政区与省会全量标注 |
| :---: | :---: |
| ![盛唐全盛疆域与动态时间轴](./docs/images/high-tang.png) | ![中华人民共和国 34 省与省会全景](./docs/images/prc-34-provinces.png) |

| 28 时期编年目录一键直达 | 南宋·金·西夏·西辽（1194 年后黄河夺淮） |
| :---: | :---: |
| ![华夏五千年 28 时期编年目录](./docs/images/timeline-catalog.png) | ![南宋金西夏对峙与黄河夺淮南流](./docs/images/song-jin-confrontation.png) |

---

## 核心特性

### 1. 真实地理底图与海岸线精准裁切
- **Albers 等面积圆锥投影**：采用中国地图标准双标准纬线圆锥投影（`25°N` / `47°N`，中央经线 `104°E`），历史政权边界与现代版图严格处于同一真实空间坐标系。
- **零外部瓦片依赖**：内置 `world-atlas`（1:50m）东亚/中亚真实海岸线与邻国轮廓，并通过 SVG `<clipPath>` 将所有朝代版图自动裁切至真实海岸线内。
- **自然地形与历史水系演进**：分层晕染高原、盆地、平原与十大山脉，内置长江、珠江、淮河、黑龙江及 **黄河三大历史河道**（1194 年前北流入渤海 / 1194–1855 夺淮入黄海 / 1855 至今山东入渤海）、**京杭大运河**（605 年隋代起显隐）与 **战国/秦/汉/明四代长城防线**。

### 2. 五千年 28 时期连续时间轴与平滑形变
- **覆盖五千年 28 个核心历史时期**：从公元前 3000 年「满天星斗·多元文明」（仰韶/良渚/红山/陶寺/石家河）到夏、商、周、春秋战国、秦汉、三国两晋南北朝、隋唐五代、宋辽夏金元、明清、民国直至现代中国。
- **疆域平滑形变（`flubber`）**：跨时期延续政权按 `lineageId` 自动匹配并执行多边形边界插值形变，配合政权分合淡入淡出与迁都动态弧线（盘庚迁殷、光武中兴、孝文帝迁都、永乐迁都等）。
- **细粒度时间轴与帝王年号同步**：底部 28 朝代直显色带 + 24 个关键纪年刻度尺 +「28 期目录」速查面板；连续播放或拖动游标时，顶部抬头实时滚动精确纪年、帝王年号与重大历史事件提示。

### 3. 古今对照工具箱与 34 省全量标注
- **地名三态一键切换**：支持 `古今对照`（如 `长安·今西安`、`逻些·今拉萨`）、`仅古名`、`仅今名` 实时切换。
- **现代 34 省界叠层**：可随时叠加现代中国 34 个省级行政区真实轮廓并自由调节 `10%–100%` 透明度。
- **历史疆域叠影对比**：可将任意朝代（如盛唐、盛清、现代中国）以虚线轮廓叠印到当前时期地图上直观比较消长。
- **名城古今演变卡片**：收录 60+ 历史都城与现代省会，点击任意城市即可查看其从先秦至今的历代称谓演变链并跳转对应时期。
- **中华人民共和国 34 省及省会全量标注**：现代视图采用 6 色邻接不重色地图着色，完整标注 23 省、5 自治区、4 直辖市、2 特别行政区与全部行政中心，并提供右侧关键词筛选名录点击飞越聚焦。

---

## 交互与快捷键

| 操作 / 快捷键 | 功能说明 |
|---|---|
| `Space` | 播放 / 暂停五千年历史演进 |
| `←` / `→` | 切换上一时期 / 下一时期 |
| `Esc` | 关闭城市详情卡片与政权高亮 |
| 鼠标滚轮 / 拖拽 | 无级缩放与平移地图（支持反缩放清晰排版） |
| 区域预设按钮 | 一键平滑飞越至 `全景` / `中原` / `西域` / `江南` / `东北` |
| 点击城市或现代省份 | 弹出古今称谓演变链卡片，点击演变阶段可跳转到对应年代 |

---

## 快速开始

### 环境要求
- Node.js `>= 18`（推荐 `20+` 或 `22+`）
- npm `>= 9`

### 本地开发与测试

```bash
# 1. 克隆仓库并安装依赖
git clone https://github.com/channingduan/china-history-atlas.git
cd china-history-atlas
npm install

# 2. 启动本地开发服务器（默认 http://localhost:5173）
npm run dev

# 3. 类型检查、自动化测试与生产构建
npm run typecheck
npm test
npm run build
```

> 如需重新拉取并精简现代中国 34 省 GeoJSON（已本地化打包在 `src/data/geo/china-provinces.json`，日常运行无需执行）：
> ```bash
> node scripts/fetch-china-geo.mjs
> ```

---

## 项目结构与技术文档

```text
china-history-atlas/
├── docs/
│   ├── ARCHITECTURE.md      # 投影、球面拓扑归一化、flubber 形变与防重叠架构详解
│   ├── DATA_GUIDE.md        # 朝代、疆域多边形、古今名城与年号数据扩展指南
│   └── images/              # README 与文档实机预览图
├── scripts/
│   └── fetch-china-geo.mjs  # 现代中国 34 省 GeoJSON 拉取与抽稀本地化脚本
├── src/
│   ├── components/          # MapCanvas / HeaderHud / TimelineDock / InfoDrawer / CityPopover / MapControls
│   ├── data/
│   │   ├── epochs/          # 28 个历史时期分期模块（ancient ~ ming-modern）
│   │   ├── geo/             # china-provinces.json / prc-admin.ts / terrain.ts / rivers.ts / great-wall.ts
│   │   ├── cities.ts        # 60+ 历史名城与 34 省级行政中心演变数据
│   │   └── reigns.ts        # 五千年精确年份 → 帝王与年号检索表
│   ├── engine/              # projection.ts / timeline.ts / morph.ts
│   └── __tests__/           # 几何合法性、28 时期、34 省映射与时间轴单元测试
└── .github/                 # CI、GitHub Pages 自动部署与 Issue/PR 模板
```

延伸阅读：
- [系统架构与核心算法说明](./docs/ARCHITECTURE.md)
- [历史数据格式与扩展指南](./docs/DATA_GUIDE.md)
- [参与贡献指南 (CONTRIBUTING)](./CONTRIBUTING.md)
- [版本更新日志 (CHANGELOG)](./CHANGELOG.md)

---

## 数据来源与说明

1. **真实陆地与国界底图**：源自 [Natural Earth](https://www.naturalearthdata.com/)（通过 [`world-atlas`](https://github.com/topojson/world-atlas) `land-50m` / `countries-50m` 离线打包）。
2. **现代中国省级行政区划**：基于公开行政区划矢量数据精简本地化存储于 `src/data/geo/china-provinces.json`。
3. **历史政权疆域声明**：各历史时期政权边界参考谭其骧主编《中国历史地图集》等公开史学成果进行教学可视化抽象绘制，旨在清晰展现五千年宏观时空格局与政权消长演进，不作为学术测绘或法律划界依据。欢迎通过 [史实与地名勘误模板](./.github/ISSUE_TEMPLATE/historical_data_fix.yml) 一起完善精度！

---

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。欢迎 Star、Fork 与提交 Pull Request！
