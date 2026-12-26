# tools/ 脚本维护说明

`member-dark.user.js` 的暗色规则由脚本内置的**运行时动态映射引擎**生成：基于原生 CSSOM 递归遍历主文档与嵌套 Shadow DOM 的全部样式表（含 `adoptedStyleSheets` 与跨域静态域外链表），逐声明执行 ｢深灰文字提亮、亮灰背景压暗、品牌色保留、浅彩底同色相压暗｣ 变换，并将结果独立注入所属文档或 ShadowRoot；`MutationObserver` 监听样式节点与组件挂载做增量更新。站方常规改版新增的样式会自动适配，无需离线收集样式表。

## 文件说明

| 文件 | 作用 |
| --- | --- |
| `member-dark.template.js` | 脚本源码：颜色变换、原生 CSSOM 动态映射引擎、Shadow DOM 独立注入、亮暗开关按钮、自愈观察器与 `CORE_CSS` 手写兜底 |
| `theme-dark.css` | 主站 `night-mode` 基础色阶变量数据（382 个 `--Ga*`、`--Wh*`、`--Ba*`、`--Pi*` 等色阶及 `_rgb` 分量，通过站方 `map.css` 映射到 `--text1`/`--bg1` 等语义别名） |
| `assemble.js` | 将 `theme-dark.css` 编译为 `html:root { ... !important }` 注入模板，生成 `../member-dark.user.js` |

## 维护流程

在仓库根目录执行构建与语法校验：

```sh
node tools/assemble.js && node --check member-dark.user.js
```

**每次发布前必须递增 `@version`**，否则脚本管理器不会向用户推送更新。

## 改动入口

- **单页或单组件颜色异常**：当站方使用内联样式、Canvas 图表、固定色 SVG symbol 或特殊自定义变量时，在 `tools/member-dark.template.js` 的 `CORE_CSS` 中按 ｢页面/组件｣ 注释就近补充覆盖规则（`CORE_CSS` 位于动态映射层之后，优先级高于引擎输出）。
- **全局观感调整**：卡片层次过暗或过亮、文字对比度不足或浅彩底未压暗时，调整 `transformColor`、`darkBgRgb`、`darkTextRgb` 与 `darkTintRgb` 的阈值。
- **新页面完全未生效**：检查新域名或新路径是否在 `@match` 范围内，或控制台是否存在跨域样式表拉取失败。

## 引擎边界说明

- **跨域外链表**：静态域（如 `s1.hdslb.com`）样式表的 `cssRules` 受同源限制无法直接读取，引擎通过 `fetch` 获取源码后优先用离线 `CSSStyleSheet` 解析（不支持时回退临时 `<style>`）；偶发网络或缓存失败最多尝试 3 次（含首次），避免永久跳过。
- **Pending-Substitution 简写回溯**：当 CSS 简写声明（如 `background`、`border`）包含 `var()` 时，Chrome CSSOM 迭代出的长属性值为空，引擎按前缀自动回查对应简写属性以还原映射。
- **自定义属性保护**：引擎跳过 `--*` 声明与站方 `b-style/theme/*.css`，交由 `theme-dark.css` 编译出的 `html:root` 变量表接管，防止把 `_u` 常量色（如 `--Wh0_u`）误压暗导致彩色按钮白字变黑。
- **构造样式表（`adoptedStyleSheets`）**：通过专属 `CSSStyleSheet` 追加至对应文档或 ShadowRoot 的 `adoptedStyleSheets` 末尾，在同级压过原表而无需强加 `!important`，避免覆盖高特异性品牌色状态与内联样式。
- **跨域 `@import`**：同域 `@import` 会保留媒体与层条件并自动展开，跨域 `@import` 无法读取 `cssRules`，引擎会安全跳过。
