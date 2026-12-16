<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/header/graph.svg?title=siliconflow-pricelist-downloader&subtitle=One-click+SiliconFlow+pricing+CSV+exporter+for+Tampermonkey&logo=tampermonkey&theme=violet&align=left&mode=dark" />
    <img alt="siliconflow-pricelist-downloader" src="https://shieldcn.dev/header/graph.svg?title=siliconflow-pricelist-downloader&subtitle=One-click+SiliconFlow+pricing+CSV+exporter+for+Tampermonkey&logo=tampermonkey&theme=violet&align=left&mode=light" />
  </picture>
</p>

<p align="center">
  <strong>一键将硅基流动（SiliconFlow）完整模型价格表导出为 CSV 的轻量级油猴脚本，自带 UTF-8 BOM，Excel 直接打开不乱码。</strong>
</p>

<p align="center">
  <a href="siliconflow-pricelist-downloader.user.js"><img src="https://shieldcn.dev/badge/Userscript-v1.0-52525b.svg?variant=secondary" alt="Userscript v1.0" /></a>
  <a href="https://www.tampermonkey.net/"><img src="https://shieldcn.dev/badge/Tampermonkey-Userscript-52525b.svg?variant=secondary&logo=tampermonkey" alt="Tampermonkey Userscript" /></a>
  <a href="#导出字段"><img src="https://shieldcn.dev/badge/CSV-Excel--friendly-52525b.svg?variant=secondary" alt="Excel-friendly CSV" /></a>
  <a href="LICENSE"><img src="https://shieldcn.dev/github/license/Hello-Moeka/siliconflow-pricelist-downloader.svg?variant=secondary" alt="License: AGPL-3.0" /></a>
</p>

<p align="center">
  <a href="#功能特性">功能特性</a> ·
  <a href="#安装使用">安装使用</a> ·
  <a href="#导出字段">导出字段</a> ·
  <a href="#实现原理">实现原理</a> ·
  <a href="#脚本元数据">脚本元数据</a> ·
  <a href="#许可证">许可证</a>
</p>

> [!NOTE]
> 脚本仅在目标页面 <https://www.siliconflow.cn/pricing> 运行，声明 `@grant none` 且零外部依赖，仅读取当前页面已渲染的价格 DOM 并通过浏览器本地生成下载文件。

---

## 功能特性

- **右下角悬浮触发**：在页面右下角（`bottom: 24px; right: 24px`）注入紫色悬浮按钮 `⬇ 下载完整价格表`，点击即开始导出，完成后短暂提示 `✅ 已下载`。
- **覆盖全部分类行**：自动扫描所有 `[id^="pricing-row-"]` 节点，覆盖对话、图像、音频、视频、Embedding 等页面已渲染模型条目。
- **智能价格列映射**：`text` 类型行按顺序提取输入 / 输出 / 缓存三列；非 `text` 类型（如 `image` / `audio` / `video`）将首列单价映射至 `输出价格`，其余价格列补 `-`。
- **原样保留计费文案**：`¥ 1.00`、`免费`、`-` 等页面展示文本原样导出，不擅自做单位换算或截断。
- **表格软件即开即用**：输出文件自动添加 UTF-8 BOM（`\uFEFF`），全字段使用双引号包裹并转义内部引号，采用 CRLF（`\r\n`）换行，可直接用 Excel / WPS / Numbers 打开。

---

## 安装使用

### 1. 安装脚本管理器与脚本

1. 在浏览器中安装 [Tampermonkey](https://www.tampermonkey.net/)（Chrome / Edge / Firefox）或 [Violentmonkey](https://violentmonkey.github.io/)。
2. 打开脚本管理器的「新建脚本」面板，完整复制 [`siliconflow-pricelist-downloader.user.js`](siliconflow-pricelist-downloader.user.js) 的内容并保存（`Ctrl + S`）。

> [!TIP]
> 在 GitHub 仓库中打开 [`siliconflow-pricelist-downloader.user.js`](siliconflow-pricelist-downloader.user.js) 并点击右上角 **Raw**，已安装 Tampermonkey 时通常可直接唤起一键安装界面。

### 2. 导出价格表

1. 访问 <https://www.siliconflow.cn/pricing>，等待页面模型列表渲染完成。
2. 点击右下角紫色按钮 `⬇ 下载完整价格表`。
3. 浏览器将自动下载以当天 UTC 日期命名的文件 `siliconflow_pricing_YYYY-MM-DD.csv`；若页面尚未加载出价格行，脚本会弹窗提示 `未找到价格数据，请确认页面已完全加载`。

---

## 导出字段

导出的 CSV 固定包含以下 7 列：

| 列名 | 字段来源与说明 |
| --- | --- |
| `类别` | 所在 `section` 的 `h2` 标题（如对话模型 / 生图模型 / 语音模型 / 视频模型） |
| `模型类型` | 从行 `id`（`pricing-row-{type}-...`）提取的类型标识，如 `text` / `image` / `audio` / `video` |
| `厂商` | 所属 `[id^="pricing-provider-"]` 容器内 `.font-semibold` 文本 |
| `模型名称` | 行内 `a[title]` 的 `title` 属性（回退取行内 `.font-semibold` 文本） |
| `输入价格` | `text` 类型取第 1 个价格列；其他类型固定为 `-` |
| `输出价格` | `text` 类型取第 2 个价格列；其他类型取第 1 个价格列 |
| `缓存价格` | `text` 类型取第 3 个价格列；其他类型固定为 `-` |

<details>
<summary>查看 CSV 导出格式示例（价格数值以官网页面实时展示为准）</summary>

| 类别 | 模型类型 | 厂商 | 模型名称 | 输入价格 | 输出价格 | 缓存价格 |
| --- | --- | --- | --- | --- | --- | --- |
| 对话模型 | `text` | deepseek-ai | `deepseek-ai/DeepSeek-V4-Flash` | ¥ 1.00 | ¥ 2.00 | ¥ 0.02 |
| 生图模型 | `image` | Tongyi-MAI | `Tongyi-MAI/Z-Image-Turbo` | - | ¥ 0.10 | - |
| 语音模型 | `audio` | FunAudioLLM | `FunAudioLLM/CosyVoice2-0.5B` | - | ¥ 0.05 | - |
| 视频模型 | `video` | Wan | `Wan/Wan2.2-T2V-A14B` | - | ¥ 2.00 | - |
| 对话模型 | `text` | BAAI | `BAAI/bge-m3` | 免费 | - | - |

</details>

---

## 实现原理

硅基流动价格页基于 CSS Grid 布局而非传统 `<table>` 标签渲染模型条目：

1. **行定位**：通过 `document.querySelectorAll('[id^="pricing-row-"]')` 收集页面所有模型行，并用正则 `/^pricing-row-(\w+)-/` 解析 `type`（未匹配时回退 `'unknown'`）。
2. **上下文提取**：使用 `row.closest('section')` 获取分类标题，使用 `row.closest('[id^="pricing-provider-"]')` 获取厂商名称。
3. **价格列解析**：遍历 `:scope > div` 从索引 `1` 开始的直接子元素（索引 `0` 为模型名称列），提取其中 `span.inline-flex` 的文本，缺失时补 `-`。
4. **本地导出**：拼接 UTF-8 BOM 与 CSV 文本后通过 `Blob` + `URL.createObjectURL` 触发 `<a download>` 下载，并在点击后立即清理临时节点与 Object URL。

---

## 脚本元数据

<details>
<summary>查看 UserScript 元数据（对应 siliconflow-pricelist-downloader.user.js）</summary>

| 元数据项 | 值 |
| --- | --- |
| `@name` | `SiliconFlow 价格表下载器` |
| `@version` | `1.0` |
| `@author` | `Hello-Moeka` |
| `@namespace` | `https://github.com/Hello-Moeka` |
| `@match` | `https://www.siliconflow.cn/pricing` |
| `@grant` | `none` |
| `@license` | `AGPL-3.0` |
| `@homepageURL` | `https://github.com/Hello-Moeka/siliconflow-pricelist-downloader` |
| `@supportURL` | `https://github.com/Hello-Moeka/siliconflow-pricelist-downloader/issues` |

</details>

---

## 兼容性与局限

> [!WARNING]
> 脚本高度依赖当前硅基流动价格页的 DOM 结构（`pricing-row-*`、`pricing-provider-*`、`span.inline-flex` 等）。若官网后续改版导致选择器失效，欢迎通过 [Issues](https://github.com/Hello-Moeka/siliconflow-pricelist-downloader/issues) 反馈。

- **浏览器支持**：Chrome / Edge + Tampermonkey 4.x 可用；Firefox + Tampermonkey / Violentmonkey 可用；Safari + Userscripts 理论可用（未实测）。
- **字段范围**：仅导出页面已渲染的价格行字段，不额外解析隐藏 JSON 元信息（如上下文长度、标签、限流参数等）。
- **触发方式**：仅在手动点击悬浮按钮时导出当前页面数据，不会自动后台轮询或定时抓取。

---

## 许可证

本项目采用 **AGPL-3.0** 协议开源，完整条款见 [LICENSE](LICENSE)。
