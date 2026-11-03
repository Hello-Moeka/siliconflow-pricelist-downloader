# siliconflow-pricelist-downloader

一键下载硅基流动完整价格表为 CSV 的油猴脚本，覆盖对话、生图、语音、视频、Embedding 全部分类，导出的 CSV 自带 UTF-8 BOM，Excel 直接打开不乱码。

目标页面：<https://www.siliconflow.cn/pricing>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="价格页各类模型行映射到 CSV 字段，保留原始价格文案并添加 UTF-8 BOM。">
</p>

## 能做什么

- 页面右下角添加紫色浮窗按钮，点击即下载。
- 自动识别 `pricing-row-text/image/audio/video-*` 行，覆盖所有模型类型。
- 智能列映射：对话模型（`text`）取输入 / 输出 / 缓存 3 列；生图、语音、视频模型取输出单列。
- `¥ 1.00`、`免费`、`-` 等显示文案原样输出。
- CSV 带 UTF-8 BOM，双引号转义，CRLF 换行，Excel / WPS / Numbers 直接打开。
- 零依赖：纯原生 DOM 操作，无外部库请求，`@grant none`。

## 安装

先安装 [Tampermonkey](https://www.tampermonkey.net/)（Chrome / Edge / Firefox）或 [Violentmonkey](https://violentmonkey.github.io/)，然后打开油猴管理面板新建脚本，把 [`siliconflow-pricelist-downloader.user.js`](./siliconflow-pricelist-downloader.user.js) 全部内容粘贴进去并保存（Ctrl + S）。

访问 <https://www.siliconflow.cn/pricing>，右下角出现 `⬇ 下载完整价格表` 按钮即安装成功。

> 通过 Greasy Fork 安装的方式暂未上架，可跳过。

## 使用

1. 打开 <https://www.siliconflow.cn/pricing>，等待页面完全加载。
2. 点击右下角紫色按钮 `⬇ 下载完整价格表`。
3. 浏览器自动下载 `siliconflow_pricing_YYYY-MM-DD.csv`，用 Excel / WPS / Numbers 直接打开。

## 导出字段

| 列名 | 说明 |
| --- | --- |
| 类别 | 页面 section 标题（对话模型 / 生图模型 / 语音模型 / 视频模型） |
| 模型类型 | `text` / `image` / `audio` / `video` |
| 厂商 | 模型供应方（deepseek-ai / Qwen / Wan …） |
| 模型名称 | 完整路径，如 `deepseek-ai/DeepSeek-V4-Flash` |
| 输入价格 | 对话模型的 prompt 价格（M Tokens） |
| 输出价格 | 对话模型的 completion 价格，或生图 / 语音 / 视频的计费单价 |
| 缓存价格 | 对话模型的 cached 价格（M Tokens） |

导出示例：

| 类别 | 模型类型 | 厂商 | 模型名称 | 输入价格 | 输出价格 | 缓存价格 |
| --- | --- | --- | --- | --- | --- | --- |
| 对话模型 | text | deepseek-ai | deepseek-ai/DeepSeek-V4-Flash | ¥ 1.00 | ¥ 2.00 | ¥ 0.02 |
| 生图模型 | image | Tongyi-MAI | Tongyi-MAI/Z-Image-Turbo | - | ¥ 0.10 | - |
| 语音模型 | audio | FunAudioLLM | FunAudioLLM/CosyVoice2-0.5B | - | ¥ 0.05 | - |
| 视频模型 | video | Wan | Wan/Wan2.2-T2V-A14B | - | ¥ 2.00 | - |
| 对话模型 | text | BAAI | BAAI/bge-m3 | 免费 | - | - |

## 实现原理

硅基流动价格页使用 Next.js + Tailwind CSS 渲染，无 `<table>` 标签，全部基于 CSS Grid 布局。每个模型行 `div` 的 `id` 形如 `pricing-row-{type}-{modelId}`，行内直接子 `div` 索引 0 是模型名，后续为价格列；价格值位于 `span.inline-flex` 元素内。脚本用 `document.querySelectorAll('[id^="pricing-row-"]')` 遍历所有行，按 `type` 前缀映射到正确的 CSV 列。

技术栈：Tampermonkey UserScript API、原生 DOM API（`querySelector` / `closest` / `:scope > div`）、Blob + `URL.createObjectURL` 客户端下载，无第三方依赖。

## 兼容性与局限

- Chrome / Edge + Tampermonkey 4.x 可用；Firefox + Tampermonkey / Violentmonkey 可用；Safari + Userscripts 未测试，理论可用。
- 仅适配当前（2026-06）的页面 DOM 结构，SiliconFlow 改版可能失效。
- 不抓取页面 JSON 中的额外元信息（如 `contextLen` / `tags` / `rateLimit`）。
- 需手动触发，不会自动轮询价格更新。

## 许可证

AGPL-3.0，详见 [LICENSE](LICENSE)。
