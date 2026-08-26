# SiliconFlow 价格表下载器

一键下载 [硅基流动（SiliconFlow）](https://www.siliconflow.cn/pricing) 完整价格表为 CSV 文件的油猴脚本。

支持对话模型 / 生图模型 / 语音模型 / 视频模型 / Embedding 等全部分类，导出的 CSV 自带 UTF-8 BOM，Excel 直接打开不乱码。

## 功能特性

- 📥 **一键导出**：页面右下角添加紫色浮窗按钮，点击即下载
- 🗂️ **全分类覆盖**：自动识别 `pricing-row-text/image/audio/video-*` 行，覆盖所有模型类型
- 🧭 **智能列映射**：
  - 对话模型（`text`）→ 输入价格 / 输出价格 / 缓存价格（3 列）
  - 生图 / 语音 / 视频模型 → 输出价格（按张 / 千字符 / 个计费，单列）
- 🏷️ **保留原始文本**：`¥ 1.00`、`免费`、`-` 等显示文案原样输出
- 📄 **Excel 友好**：CSV 带 UTF-8 BOM，双引号转义，CRLF 换行
- 🪶 **零依赖**：纯原生 DOM 操作，无外部库请求，`@grant none`

## 安装

### 方式一：通过 Greasy Fork（暂未上架，可跳过）

### 方式二：手动安装

1. 安装 [Tampermonkey](https://www.tampermonkey.net/)（Chrome / Edge / Firefox）或 [Violentmonkey](https://violentmonkey.github.io/)
2. 打开油猴管理面板 → 新建脚本
3. 复制 [`siliconflow-pricelist-downloader.user.js`](./siliconflow-pricelist-downloader.user.js) 全部内容粘贴进去
4. 保存（Ctrl + S）
5. 访问 <https://www.siliconflow.cn/pricing>，右下角出现 `⬇ 下载完整价格表` 按钮即安装成功

## 使用

1. 打开 <https://www.siliconflow.cn/pricing>，等待页面完全加载
2. 点击右下角紫色按钮 `⬇ 下载完整价格表`
3. 浏览器自动下载 `siliconflow_pricing_YYYY-MM-DD.csv`
4. 用 Excel / WPS / Numbers 直接打开即可

## 导出字段

| 列名      | 说明                                  |
| --------- | ------------------------------------- |
| 类别      | 页面 section 标题（对话模型 / 生图模型 / 语音模型 / 视频模型）|
| 模型类型  | `text` / `image` / `audio` / `video` |
| 厂商      | 模型供应方（deepseek-ai / Qwen / Wan …） |
| 模型名称  | 完整路径，如 `deepseek-ai/DeepSeek-V4-Flash` |
| 输入价格  | 对话模型的 prompt 价格（M Tokens）    |
| 输出价格  | 对话模型的 completion 价格，或生图/语音/视频的计费单价 |
| 缓存价格  | 对话模型的 cached 价格（M Tokens）    |

### 导出示例

| 类别     | 模型类型 | 厂商         | 模型名称                            | 输入价格 | 输出价格  | 缓存价格 |
| -------- | -------- | ------------ | ----------------------------------- | -------- | --------- | -------- |
| 对话模型 | text     | deepseek-ai  | deepseek-ai/DeepSeek-V4-Flash       | ¥ 1.00   | ¥ 2.00    | ¥ 0.02   |
| 生图模型 | image    | Tongyi-MAI   | Tongyi-MAI/Z-Image-Turbo            | -        | ¥ 0.10    | -        |
| 语音模型 | audio    | FunAudioLLM  | FunAudioLLM/CosyVoice2-0.5B         | -        | ¥ 0.05    | -        |
| 视频模型 | video    | Wan          | Wan/Wan2.2-T2V-A14B                 | -        | ¥ 2.00    | -        |
| 对话模型 | text     | BAAI         | BAAI/bge-m3                         | 免费     | -         | -        |

## 实现原理

硅基流动价格页使用 Next.js + Tailwind CSS 渲染，**无 `<table>` 标签**，全部基于 CSS Grid 布局。

- 每个模型行 `div` 的 `id` 形如 `pricing-row-{type}-{modelId}`
- 行内直接子 `div` 的索引 0 是模型名，后续为价格列
  - 对话模型有 3 个价格列（输入/输出/缓存）
  - 生图 / 语音 / 视频模型只有 1 个价格列（输出），其余为空 `div`
- 价格值位于 `span.inline-flex` 元素内（`¥ X.XX` 或嵌套的 `免费` 徽章）

脚本通过 `document.querySelectorAll('[id^="pricing-row-"]')` 遍历所有行，根据 `type` 前缀动态映射到正确的 CSV 列。

## 技术栈

- Tampermonkey UserScript API
- 原生 DOM API（`querySelector` / `closest` / `:scope > div`）
- Blob + `URL.createObjectURL` 实现客户端文件下载
- 无第三方依赖

## 兼容性

- Chrome / Edge + Tampermonkey 4.x ✅
- Firefox + Tampermonkey / Violentmonkey ✅
- Safari + Userscripts（未测试，理论可用）

## 局限性

- 仅适配当前（2026-06）的页面 DOM 结构，若 SiliconFlow 改版可能失效
- 不会抓取页面 JSON 数据中的额外元信息（如 `contextLen` / `tags` / `rateLimit`）
- 需手动触发，不会自动轮询价格更新

## 许可证

本项目基于 [AGPL-3.0](LICENSE) 协议开源。
