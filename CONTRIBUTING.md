# 参与贡献指南 (Contributing Guide)

感谢你对 **华夏五千年 · 动态历史地理图册 (`china-history-atlas`)** 的关注！无论是历史疆域/地名勘误、新增史事节点，还是界面交互优化与代码贡献，都非常欢迎。

---

## 贡献方向

1. **史实与地理精度完善**：修正朝代疆域多边形顶点、补充重要历史名城、细化帝王年号与转折事件。
2. **功能与可视化增强**：优化密集区域标注避让、增加交互对比维度、改善移动端适配与无障碍访问。
3. **文档与多语言支持**：完善中英文文档、补齐注释与测试覆盖。

---

## 本地开发环境

```bash
git clone https://github.com/channingduan/china-history-atlas.git
cd china-history-atlas
npm install
npm run dev
```

提交 Pull Request 前，请确保以下三项检查全部通过：

```bash
npm run typecheck
npm test
npm run build
```

---

## 提交历史数据修订的注意事项

> [!IMPORTANT]
> 本项目的所有疆域边界均直接通过 `d3-geo` 投影渲染，修改坐标数据时请务必遵循以下规范（详见 [docs/DATA_GUIDE.md](./docs/DATA_GUIDE.md)）：

- 全部经纬度均使用 **WGS84 `[lon, lat]`**（东经、北纬为正），请勿使用 Web Mercator 像素或投影坐标。
- 所有多边形环必须闭合（首尾坐标一致）；虽然 `normalizeGeoRing()` 会自动修正球面环向，但仍请尽量保持外环有序、避免自相交。
- 涉及史实修改（如疆域归属、建都年份、古今地名演变），请在 PR 或 Issue 中简述参考史料或图册依据（如《中国历史地图集》、正史地理志等）。

---

## 提交规范 (Commit Convention)

推荐采用 [Conventional Commits](https://www.conventionalcommits.org/) 风格：

- `feat:` 新增功能或历史时期特性
- `fix:` 修复代码 Bug 或样式遮挡问题
- `data:` 历史疆域、名城、年号等数据校勘与增补
- `docs:` 文档与注释更新
- `test:` 新增或完善单元测试

---

## Pull Request 流程

1. Fork 本仓库并从 `main` 拉取新分支（例如 `data/refine-han-western-regions` 或 `feat/add-epoch-search`）。
2. 完成修改并运行 `npm run typecheck && npm test && npm run build`。
3. 如涉及界面或地图视觉改动，请在 PR 中附带修改前后的页面截图。
4. 填写 `.github/PULL_REQUEST_TEMPLATE.md` 检查清单后提交 PR。
