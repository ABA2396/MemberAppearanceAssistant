# 创作中心暗色模式助手

<p align="center"><img src="docs/banner.png" alt="MemberAppearanceAssistant" width="640"></p>

为 B 站创作中心（[member.bilibili.com](https://member.bilibili.com)）提供可切换的暗色模式。本脚本为单文件油猴脚本，无任何外部依赖；色板沿用 B 站主站 `night-mode` 变量体系，视觉观感与主站夜间模式保持一致。

## 覆盖范围

脚本通过 `@match` 匹配 `https://member.bilibili.com/*` 与 `https://message.bilibili.com/pages/nav/*`，内置运行时动态映射引擎自动适配站方样式。以下页面已完成实测验证，其余创作中心子页同样由动态引擎接管：

| 模块 | 路径 |
| --- | --- |
| 首页 | `/platform/home` |
| 视频投稿与互动视频 | `/platform/upload/video/frame`、`/platform/upload/video/interactive`、`/platform/upload/short-drama` |
| 专栏创作与编辑 | `/platform/upload/text/new-article`、`/platform/upload/text/new-edit` |
| 稿件管理 | `/platform/upload-manager/article`、`/platform/upload-manager/ep`、`/platform/upload-manager/opus`、`/platform/upload-manager/audience-zimu` |
| 申诉管理 | `/platform/upload-manager/appeal` |
| 评论与互动管理 | `/platform/comment/article`、`/platform/inter-active/danmu`、`/platform/inter-active/filter`、`/platform/inter-active/feedback/report` |
| 数据中心 | `/platform/data-up/index`、`/platform/data-up/video/` |
| 粉丝管理 | `/platform/fans/manage`、`/platform/fans/medal` |
| 收益与创作激励 | `/platform/allowance/incomeCenter/pc`、`/platform/allowance/excitation/pc`、`/platform/allowance/clue-up/list`、`/platform/allowance/pick_up/settle`、`/platform/allowance/template-incentive/`、`/platform/allowance/upanimation/data-center` |
| 充电管理 | `/platform/allowance/charge`、`/platform/allowance/upower-manage/home`、`/platform/allowance/upower-manage/multiple-level`、`/platform/allowance/upower-manage/v2/*` |
| 必火推广 | `/platform/growingUp/fly` |
| 社区公约与创作设置 | `/platform/convention/`、`/platform/setting` |
| 顶栏消息弹层 | `message.bilibili.com/pages/nav/*` |

脚本不做整页反色。图表和白底线稿仅在个别场景做定点反色，封面、照片与彩色配图保持原色。

## 安装

1. 安装 [Tampermonkey](https://www.tampermonkey.net/)（或 Violentmonkey、ScriptCat 等兼容脚本管理器）；
2. 打开脚本直链 <https://raw.githubusercontent.com/ABA2396/MemberAppearanceAssistant/main/member-dark.user.js> 并确认安装；
3. 打开创作中心任意页面，左下角会出现圆形悬浮切换按钮。

## 使用说明

- **亮暗切换与位置记忆**：暗色开启时按钮显示 ｢暗｣，关闭时显示 ｢亮｣；点击切换模式，按住拖动可调整按钮位置并自动记忆。状态保存在 `localStorage`，默认开启。
- **首屏防白闪**：脚本在 `document-start` 阶段预先注入基础暗底色与主题变量，减轻刷新或跳转时的白屏闪烁。
- **同源 iframe 同步**：专栏编辑器、图文管理、创作选择等内嵌同源 iframe 由脚本管理器按 `@match` 自动注入，顶层切换开关时同步生效。
- **Dark Reader 冲突提示**：同时开启 [Dark Reader](https://darkreader.org/) 会造成双重暗色叠加与显示异常。脚本检测到 Dark Reader 活跃时，会在按钮悬停提示与控制台输出提醒，建议对 `member.bilibili.com` 关闭 Dark Reader。

## 实现与维护

脚本采用 ｢主题变量表 + 运行时动态映射引擎 + 少量手写兜底｣ 的结构：

- 通过原生 CSSOM 递归遍历页面及嵌套 Shadow DOM 的样式表（支持 `@media`、`@supports`、`@layer`、同域 `@import` 与 `adoptedStyleSheets`），逐声明将亮色背景压暗、深灰文字提亮、浅彩底同色相压暗并保留品牌色。
- 对 `b-style` 主题变量由主站暗色色板整体接管，避免误改 `_u` 常量色导致彩色按钮文字发黑。
- 通过 `MutationObserver` 增量跟踪动态挂载的样式表与组件。

主要文件说明如下：

| 路径 | 作用 |
| --- | --- |
| `member-dark.user.js` | 最终发布与安装的单文件油猴脚本 |
| `tools/member-dark.template.js` | 脚本源码模板（颜色变换、动态引擎、开关交互与 `CORE_CSS` 定点兜底） |
| `tools/theme-dark.css` | 主站 `night-mode` 基础色阶变量表 |
| `tools/assemble.js` | 将色板变量注入模板并输出 `member-dark.user.js` |
| `docs/probe-notes.md` | 早期创作中心页面结构与样式调研记录 |

修改源码或色板后，在仓库根目录执行构建与语法检查即可，详见 [tools/README.md](./tools/README.md)：

```sh
node tools/assemble.js && node --check member-dark.user.js
```

## 已知边界

- 常规 CSS 改版一般由动态引擎自动适配，但站方新增的内联样式、Canvas 图表绘制色、位图或非字体 SVG 图标以及独立组件自定义变量，仍可能随改版出现对比度或配色异常；
- 若某页面出现文字不清、色块或图标异常，欢迎提交 issue 并附上截图与页面路径。

## License

[AGPL-3.0](./LICENSE)。
