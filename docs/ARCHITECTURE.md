# 系统架构与制图引擎说明 (`Architecture`)

本文档介绍 **华夏五千年 · 动态历史地理图册 (`china-history-atlas`)** 的核心技术架构、地理投影防坑实践、连续时间轴插值与平滑形变机制。

---

## 整体架构

```mermaid
flowchart TB
    subgraph Data["地理与历史数据层 (WGS84)"]
        World["world-atlas (50m 海岸线 / 国界)"]
        Provinces["china-provinces.json (34 省级行政区)"]
        GeoLayers["terrain.ts / rivers.ts / great-wall.ts / prc-admin.ts"]
        Epochs["28 个历史时期模块 (src/data/epochs/*.ts)"]
        CitiesReigns["cities.ts (60+ 名城) & reigns.ts (年号库)"]
    end

    subgraph Engine["投影、时间轴与形变引擎 (src/engine/)"]
        Proj["projection.ts\nAlbers 等面积圆锥投影 + 球面环向归一化"]
        Time["timeline.ts\n分段加权连续时间轴 ↔ 精确纪年/年号"]
        Morph["morph.ts\nflubber 缓存插值 + 政权分合淡入淡出"]
    end

    subgraph UI["交互式视图层 (src/components/)"]
        Map["MapCanvas.tsx\n分层 SVG + d3-zoom + 陆地 ClipPath"]
        HUD["HeaderHud.tsx\n动态纪年 / 帝王年号 / 史事提示"]
        Dock["TimelineDock.tsx\n28 段色带 / 24 年代刻度 / 28 期目录"]
        Drawer["InfoDrawer.tsx\n政权图例 / 古今对照 / 34 省名录"]
        Pop["CityPopover.tsx\n名城古今演变时间线"]
    end

    World --> Proj
    Provinces --> Proj
    GeoLayers --> Proj
    Epochs --> Proj
    Proj --> Morph
    Epochs --> Time
    CitiesReigns --> Time
    Time --> Morph
    Morph --> Map
    Proj --> Map
    Time --> HUD
    Time --> Dock
    Time --> Drawer
    CitiesReigns --> Pop
    Map --> Pop
```

---

## 核心技术设计

### 1. 中国标准等面积圆锥投影 (`src/engine/projection.ts`)

项目选用中国国家级历史与政区图集最常用的 **Albers 等面积圆锥投影**（`geoConicEqualArea`）：

- 标准纬线：`25°N`、`47°N`
- 中央经线与视图中心：`rotate([-104, 0])`、`center([0, 36.2])`
- 统一固定逻辑画布：`1200 × 820`，默认 `scale(825)`、`translate([490, 425])`（兼顾右侧抽屉展开时的视觉居中）。

#### 关键拓扑防坑：球面外环与内孔环向归一化
`d3-geo` 对球面多边形采用**顺时针外环**约定（遵循球面右手法则计算 `geoArea`），而 RFC 7946 等现代 GeoJSON 数据（例如部分省级行政区边界）常采用**逆时针外环**。若直接渲染，会导致 `d3-geo` 将多边形解释为“挖掉该省后的整个地球其余部分”。

`projection.ts` 通过两个函数彻底解决该问题：
- `normalizeGeoRing(ring)`：检测单个环的 `geoArea`，若面积 $> 2\pi$（即半个地球以上），自动翻转顶点数组。
- `normalizeHoleRing(ring)`：针对类似**河北省包围京津**的带内孔多边形（`ringIdx > 0`），确保内孔维持相反环向（$> 2\pi$），从而正确抠出内部区域而不覆盖外环。

---

### 2. 真实海岸线自动裁切 (`<clipPath>`)

中国东部与南部海岸线曲折复杂（渤海湾、山东半岛、长江口、舟山群岛、雷州半岛、海南岛、台湾岛）。手工维护每个朝代的精细海岸线不仅工作量巨大，在 `flubber` 形变时也极易产生锯齿。

因此，本项目的策略是：
1. 由 `world-atlas/land-50m.json` 预计算整个东亚/中亚真实陆地轮廓 `landPath` 并注册为 SVG `<clipPath id="east-asia-land-clip">`；
2. 历史朝代的沿海疆域多边形只需沿外海方向适度外包，所有政权填充均包裹在该 `<clipPath>` 内渲染，使得**秦汉至明清的海岸线在任意缩放倍数下都与真实地理完全吻合**；
3. 到了现代「中华人民共和国」时期（静止态 `isExactPrcAtRest`），直接切换为真实 34 个省级行政区的分色矢量多边形渲染。

---

### 3. 缓存式 `flubber` 疆域平滑形变 (`src/engine/morph.ts`)

为让「统一 ↔ 分裂」与「开疆拓土」过程呈现流畅动画：

1. **血缘脉络匹配 (`lineageId`)**：每个时期中的政权都带有 `lineageId`（例如 `han-empire`、`north-central`、`tibetan-plateau`、`liao-jin-north` 等）。
2. **惰性缓存插值器**：当时间轴跨越相邻两个时期 `[fromEpoch, toEpoch]` 且 `morphT ∈ (0, 1)` 时，按 `${fromEpochId}:${fromPolityId}->${toEpochId}:${toPolityId}` 键懒生成并缓存 `flubber.interpolate(pathA, pathB, { maxSegmentLength: 10 })`，同时用 `d3-interpolate` 的 `interpolateRgb` 平滑过渡色彩、线性插值标签位置。
3. **分合优雅转场**：无共同 `lineageId` 的新立政权或消亡政权执行平滑透明度淡入/淡出，并叠加 `try/catch` 降级保护。

---

### 4. 非线性连续时间轴 (`src/engine/timeline.ts`)

五千年跨度中，史前至夏商跨度逾两千年但节点稀疏，而秦汉至现代的两千两百年则高度密集。若按绝对年份线性映射，近现代数十个朝代会在进度条末尾挤成一团。

`timeline.ts` 采用**分时期加权映射 (`timelineWeight`)**：
- 每个时期在底部进度条占据清晰可拖拽的宽度（`2.6%–5.1%`）；
- 单个时期内部划分为两段：前 `52%` 为**稳定阅读区**（`morphT = 0`，年份与帝王年号持续滚动），后 `48%` 为**平滑演进区**（`easeInOutCubic` 驱动 `morphT: 0 → 1` 向下一时期形变）。

---

### 5. 动态历史地理层与 34 省防重叠

- **黄河三大历史河道 (`src/data/geo/rivers.ts`)**：根据当前年份自动在 **1194 年前（北流入渤海）**、**1194–1855 年（夺淮入黄海）** 与 **1855 年至今（山东入渤海）** 之间切换，并在 `605` 年后自动显现京杭大运河。
- **四代长城防线 (`src/data/geo/great-wall.ts`)**：自动随时代展现战国诸侯长城、秦万里长城、汉长城（延至玉门关）与明九边长城。
- **现代 34 省与省会防重叠 (`src/data/geo/prc-admin.ts`)**：
  - 使用 **6 色邻接不重色**方案对 34 个省级行政区填色，清晰勾勒各省界线；
  - 针对京津冀、长三角、粤港澳、陕甘青宁等高密度城市群逐一配置 `provinceLabelCoords` 与 `capitalLabelOffset`（锚点方向与像素偏移）；
  - 在现代政区静止视图下自动屏蔽史前/上古遗址点位（如三星堆、良渚、二里头），避免放大后遮挡现代省会。
