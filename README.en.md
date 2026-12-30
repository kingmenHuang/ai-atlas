# AI ATLAS · Your year with AI

**2026.1.1** · Create your annual report from supported local tools and multiple accounts. Explore a 24-hour activity chart and see why you got your annual style. Review any selected numbers or model labels before sharing. The QR code always opens the public installation guide. The web sample is fictional.

[Release notes and previous versions](https://github.com/kingmenHuang/ai-atlas/releases)

[Windows x64 ZIP](https://github.com/kingmenHuang/ai-atlas/releases/download/v2026.1.1/AI-Atlas-Windows-x64.zip) · [SHA-256](https://github.com/kingmenHuang/ai-atlas/releases/download/v2026.1.1/SHA256.txt) · [Build and verify](BUILD.md)

Unsigned portable build. Extract to a private unsynced non-system drive outside C. [macOS previews](https://github.com/kingmenHuang/ai-atlas/releases/tag/v2026.1.1) are experimental and not notarized. Git and Python are needed only for the prompt flow.

First run downloads pinned wheels before local analysis. In Share, opt in to all recognized tool and model names and save each page separately.

[Copy a prompt](PROMPT.md) · [AI Atlas skill](SKILL.md) · Windows x64 · Git · CPython 3.11–3.15. Preview a sample and copy instructions on the website. Local processing uses known tool stores, with optional JSON exports. Never submit reports or chats.

**[Make a planet](https://kingmenhuang.github.io/ai-atlas/en.html)** · [中文](README.md) · [Open a friend's planet](https://kingmenhuang.github.io/ai-atlas/en.html#v1-b310)

[![A luminous blue planet with violet orbital rings. AI ATLAS.](assets/cover-en.jpg)](https://kingmenhuang.github.io/ai-atlas/en.html)

What phrase sums up your year with AI? Maybe *One More Take*, *Keep Going*, or just *Imagine*. Choose a phrase and send a moving 3D planet to a friend. No installation, sign-in, API key or chat upload.

## Make it yours

1. Choose **Make a planet**, or **Make mine** if a friend sent you a link.
2. Pick from 12 phrases, 4 colors, 2 typefaces and 36 orbital layouts. Drag or use the arrow keys to rotate. Scroll or tap + and − to zoom. Pause the motion at any time.
3. Choose **Finish → Share my planet**. Copy the link or caption, save a PNG, or use the system share sheet on supported browsers. The X shortcut pre-fills text and the link. Attach the image separately.
4. Export a landscape card, square, five-slide carousel (one slide at a time), or vertical story. The QR code is optional. Supported browsers can record a silent 12-second MP4 or WebM in Story mode. Keep the tab in the foreground.
5. Artwork is unsigned by default. In Share, choose **My nickname** or **Project credit** to add a signature to images and clips. Nicknames are cleared when the panel closes and stay out of links, QR codes, captions and filenames. To export clean artwork, leave **Unsigned** selected and turn off the QR code.

The English and Chinese pages use the same presets. Switching languages preserves the style and translates the text. The camera resets when a link opens.

## Privacy

This edition uses choices, not chat analysis. It does not read your files or accounts. The app has no analytics, cookies or database. Rendering, fonts and QR creation run in your browser. A link such as `en.html#v1-b310` encodes four public preset indexes. Anyone with the link or QR code can view them. Content you explicitly share goes to the chosen app. [GitHub Pages logs visitor IP addresses for security](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

## Run and contribute

Serve the repository root with a static server such as `python -m http.server 8000 --bind 127.0.0.1`. Visit the local server on port 8000. No build or package installation is required. Run `node tests/links.cjs` for preset round trips and `node tests/credits.cjs` to check signatures. When self-hosting, change SITE in presets.js and the preview URLs in both HTML files. Keep preset IDs stable.

See [contribution notes](CONTRIBUTING.md). You can fork this project, modify it, and send pull requests. Please keep private chat records out of issues and commits.

## Credits

Created by [Kingmen](https://github.com/kingmenHuang). If you like the project, a [star](https://github.com/kingmenHuang/ai-atlas) helps others discover it.

Project code is [MIT licensed](LICENSE). The renamed font subsets retain their SIL OFL licenses: [Cinzel](assets/AtlasRoman-OFL.txt), [Great Vibes](assets/AtlasHand-OFL.txt), [ZCOOL XiaoWei](assets/AtlasSong-OFL.txt), [Ma Shan Zheng](assets/AtlasBrush-OFL.txt), [Michroma](assets/AtlasBrand-OFL.txt). [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator) © Kazuhiko Arase, [MIT](assets/QR-LICENSE.txt).
