# AI ATLAS · 我的 AI 星图

**2026.1.1** · 汇总本机多个 AI 工具和账号的使用记录。年报新增 24 小时活动图和年度风格解读。分享前请核对勾选的数字及模型名称。二维码只指向公开制作指引。官网样例使用虚构数据。

[更新说明和历史版本](https://github.com/kingmenHuang/ai-atlas/releases)

[Windows x64 ZIP](https://github.com/kingmenHuang/ai-atlas/releases/download/v2026.1.1/AI-Atlas-Windows-x64.zip) · [SHA-256](https://github.com/kingmenHuang/ai-atlas/releases/download/v2026.1.1/SHA256.txt) · [构建与验证](BUILD.md)

便携版未签名，无需 Git 或 Python。解压至非 C、非系统盘的私有非同步目录。[Mac 双架构预览下载](https://github.com/kingmenHuang/ai-atlas/releases/tag/v2026.1.1)，未公证。下方环境要求仅适用于提示词流程。

使用提示词首次运行时先下载并校验依赖，再本地分析。分享卡可勾选全部工具和可识别模型名称，多页请逐页保存。

[复制年报提示词](PROMPT.md) · [查看 Skill](SKILL.md) · 需要 Windows x64 · Git · CPython 3.11–3.15。网页版可预览卡片和复制指令，本机引擎按已知工具目录读取，可另指定 JSON 导出。请勿提交报告或对话。

**[English documentation](README.en.md) · [English app](https://kingmenhuang.github.io/ai-atlas/en.html)**

[**制作一颗 3D 星球**](https://kingmenhuang.github.io/ai-atlas/)　·　[看一颗示例星球](https://kingmenhuang.github.io/ai-atlas/#v1-b310)　·　[Kingmen](https://github.com/kingmenHuang)

[![AI ATLAS 2026 · 你和 AI 的一年长什么样？](assets/cover.jpg)](https://kingmenhuang.github.io/ai-atlas/)

**如果只用四个字，怎么形容你和 AI 的一年？** 「再改一版」「先跑起来」还是「想象一下」？

选一句话，搭配星环、字体与配色，做一颗可以拖动、旋转、缩放的星球。把链接发给朋友，他们能看到同款星球，再动手做自己的。

A browser-based 3D planet maker. Pick a four-character phrase, customize the orbit, and send a link. No sign-in, chat import or API key. Switch between English and Simplified Chinese without losing your chosen style.

## 制作与分享

1. 打开 [AI ATLAS](https://kingmenhuang.github.io/ai-atlas/)，选择「定制我的星球」。收到好友作品时，选「我也做一颗」。
2. 试试 12 组短句、4 款配色、2 款中文字体和 36 种轨道组合。拖动或用方向键旋转，滚轮或加减按钮缩放。
3. 选择「完成制作」→「分享我的星球」。可以复制链接或配文、打开 X 的发帖页，或用支持系统分享的浏览器转发。X 配图请保存后手动附加。
4. 海报支持 X 横图、朋友圈方图、小红书五张图集（逐张保存）和竖屏。二维码可关。支持录制的浏览器还可在竖屏页生成 12 秒静音短片，格式依浏览器为 MP4 或 WebM。请保持页面在前台。
5. 作品默认不署名。分享时可改选「我的昵称」或「项目署名」。昵称只会出现在图片和短片里，关闭分享面板后清除。链接、二维码、配文和文件名都不含昵称。想要干净的画面，保持「不署名」并取消二维码即可。

这是一款自选创作工具，不会根据你的聊天来分析年度使用情况。喜欢这颗星球，欢迎给 [AI ATLAS](https://github.com/kingmenHuang/ai-atlas) 一颗 **Star**。

## 隐私

- 页面不要求账号、对话、文件、摄像头或麦克风权限。字体、二维码生成和图形渲染都在本站，应用无埋点、广告、Cookie 或用户数据库。
- 分享参数如 `#v1-b310`，依次表示短句、配色、标题字体、轨道的索引。可见的选择是公开的。链接不含原始数据、设备标识或用户标识，不保留拖动视角。二维码指向同一公开链接。
- 分享到其他应用由本人操作。公开图片和链接可被接收者继续转发。GitHub Pages 可能记录访客 IP，详见 [GitHub Pages 数据收集说明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)。
- 请勿把聊天记录、个人导出包、令牌或含敏感信息的截图发到 Issue。

## 本机运行与测试

无需安装前端依赖。在目录中启动静态服务器，例如 `python -m http.server 8000 --bind 127.0.0.1`，用浏览器打开本机 8000 端口。用 `node tests/links.cjs` 检查分享参数，用 `node tests/credits.cjs` 验证署名选项。自行部署时，记得更换 `presets.js` 中的 SITE 和 `index.html` 里的预览图地址，否则二维码和复制的链接仍会指向原站。

## 参与改进

代码采用 [MIT 许可](LICENSE)，允许修改和再分发，请保留版权和许可声明。欢迎通过 [Fork 和 Pull Request](CONTRIBUTING.md) 改进星图。

## 字体与第三方代码

- 英文艺术字体采用 [Cinzel](assets/AtlasRoman-OFL.txt) 和 [Great Vibes](assets/AtlasHand-OFL.txt) 的本地子集。

- 中文标题为站酷小薇、马善政，英文字标为 Michroma。本项目使用重命名的字形子集，遵循 [站酷小薇 OFL](assets/AtlasSong-OFL.txt)、[马善政 OFL](assets/AtlasBrush-OFL.txt)、[Michroma OFL](assets/AtlasBrand-OFL.txt)。
- [QR Code Generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator) © Kazuhiko Arase，见 [MIT 许可](assets/QR-LICENSE.txt)。

© 2026 Kingmen.
