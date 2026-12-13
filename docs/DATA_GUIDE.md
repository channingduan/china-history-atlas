# 历史与地理数据格式指南 (`Data Guide`)

本指南面向希望**校勘朝代疆域、新增历史名城、补充帝王年号或更新现代行政边界**的贡献者。

---

## 1. 新增或修改历史时期 (`src/data/epochs/*.ts`)

28 个历史时期按时代分 6 个文件维护：
- `ancient.ts`：史前多元文明、夏、商、西周、春秋、战国
- `qin-han.ts`：秦、西汉初、西汉极盛、东汉
- `wei-jin.ts`：三国、西晋、东晋十六国、南北朝前后期
- `sui-tang.ts`：隋、盛唐、中晚唐、五代十国与辽
- `song-yuan.ts`：北宋辽夏、南宋金夏、元
- `ming-modern.ts`：明前期、明后期与后金、盛清、晚清、中华民国、中华人民共和国

每个 `HistoricalEpoch` 对象结构如下（类型定义见 [src/types/history.ts](../src/types/history.ts)）：

```ts
{
  id: 'high-tang',
  name: '盛唐（贞观至开元）',
  shortName: '盛唐',
  startYear: 618,          // 起始年份，公元前用负数表示（如 -221）
  endYear: 755,
  anchorYear: 669,         // 代表性版图参考年份
  pattern: 'unified',      // 'origin' | 'unified' | 'divided' | 'confrontation'
  themeColor: '#D67D29',   // 时间轴色带与 HUD 主色
  timelineWeight: 1.35,    // 控制该时期在底部时间轴中所占视觉宽度（建议 0.7 ~ 1.35）
  summary: '...',          // 时期历史简介（显示在右侧抽屉）
  governance: '...',       // 制度与时代特征标签
  polities: [
    {
      id: 'high-tang-empire',
      lineageId: 'north-central', // 关键！跨时期同脉络政权保持相同 lineageId 以启用 flubber 平滑形变
      name: '唐',
      fullName: '大唐帝国',
      category: 'unified',        // 'unified' | 'major' | 'regional' | 'neighbor'
      color: '#D67D29',
      capitalCityId: 'xian',      // 必须存在于 src/data/cities.ts
      capitalAncientName: '长安',
      labelCoords: [108.2, 36.2], // WGS84 [经度, 纬度]
      rings: [
        [
          [68.5, 42.2],
          // ... 首尾闭合的 WGS84 坐标环
          [68.5, 42.2],
        ],
      ],
    },
  ],
  featuredCities: [
    { cityId: 'xian', ancientName: '长安', isCapital: true },
  ],
  capitalMoves: [
    { fromCityId: 'nanjing', toCityId: 'beijing', year: 1421, label: '永乐迁都（南京 → 北京）' },
  ],
  milestones: [
    { year: 648, title: '设安西大都护府', detail: '...' },
  ],
}
```

### 坐标编写要点
1. **统一使用 WGS84 `[经度, 纬度]`**：参考现代关键地理锚点（如河西走廊约 `94–103°E, 36–41°N`，帕米尔葱岭约 `72–75°E`，淮河约 `32.5–33.5°N`）。
2. **沿海边缘可略微向外海延展**：真实陆地 `<clipPath>` 会自动裁出精准海岸线；内陆边界则请沿山川河谷认真描点。
3. **新增时期后**：如需在底部色带展示，请在 [src/components/TimelineDock.tsx](../src/components/TimelineDock.tsx) 的 `RIBBON_LABELS` 中补充对应简称。

---

## 2. 新增或修订古今名城 (`src/data/cities.ts`)

`HISTORICAL_CITIES` 保存全部历史都城、战略重镇与现代省级行政中心：

```ts
{
  id: 'xian',
  modernName: '西安',
  modernProvince: '陕西省',
  coords: [108.94, 34.26],
  tier: 'primary',
  summary: '十三朝古都，关中盆地核心，周秦汉隋唐正统帝都。',
  evolution: [
    { fromYear: -1046, toYear: -771, ancientName: '镐京', role: '西周都城' },
    { fromYear: -202, toYear: 24, ancientName: '长安', role: '西汉帝都' },
    // ... 按时间顺序填写历代称谓
  ],
}
```

> [!TIP]
> 在地图 `古今对照` 模式下，渲染器会自动清理 `ancientName` 中的括号备注以避免出现嵌套括号；但点击城市弹出的 `CityPopover` 会完整保留 `role` 与各阶段历史名称。

---

## 3. 修订帝王年号数据库 (`src/data/reigns.ts`)

`REIGN_SEGMENTS` 支持精确到逐年的连续检索：
- 若设置 `eraStartYear`（如汉武帝 `元狩` 设 `eraStartYear: -122`）且 `eraName` 不含 `·` 或 `–`，引擎会在 `-119` 年自动推算并输出 **`元狩四年`**（`eraStartYear` 当年为 `元年`）。
- 并立政权时期可通过 `dynasty: '北宋 · 辽 · 西夏'` 与 `eraName: '庆历·嘉祐 / 广运·重熙'` 同时呈现多方年号。

---

## 4. 现代 34 省数据与标注调优 (`src/data/geo/prc-admin.ts`)

- **刷新底图 GeoJSON**：
  ```bash
  node scripts/fetch-china-geo.mjs
  ```
  该脚本会从公开行政区划源拉取最新 34 省数据、按 `0.04°` 抽稀并过滤十段线装饰要素后写入 `src/data/geo/china-provinces.json`（约 230 KB）。
- **调整省名与省会标签位置**：在 `PRC_PROVINCES_META` 中直接修改 `provinceLabelCoords`（28 个省/自治区中心名称坐标）或 `capitalLabelOffset`（`dx`、`dy`、`anchor`），即可精细微调任意省份的视觉避让。

---

## 5. 修改后必跑自动化验证

运行以下命令确保所有数据拓扑、城市引用与 `flubber` 插值均完全合法：

```bash
npm run typecheck
npm test
npm run build
```

[src/__tests__/data-integrity.test.ts](../src/__tests__/data-integrity.test.ts) 会自动验证：
1. 全部 28 个时期时间顺序正确；
2. 34 个省级行政区与全部政权多边形经归一化后的球面面积均位于合理区间（无地球反转缺陷）；
3. 所有 `capitalCityId`、`featuredCities`、`capitalMoves` 引用的城市全部存在；
4. 所有相邻时期共享 `lineageId` 的政权对均可无异常生成 `flubber` 中间帧路径。
