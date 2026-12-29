# Contributing · 参与改进

欢迎改进星环、字体、文案、手机布局和无障碍支持。Fork 仓库后在独立分支开发，提交 Pull Request 到 main。无需申请仓库写权限。请保留原作者和第三方许可。

- 运行 `node tests/links.cjs`，检查旧链接和新链接能否还原。
- 同时测试中文版和英文版。视觉改动请附不含个人信息的手机与电脑效果图。
- 问题复现请用示例选项。不要提交对话、账号数据、令牌、日志、统计结果或个人报告。
- 请勿引入追踪、第三方字体请求或远程数据处理。新资源应附带可再分发的许可。

## Pull requests

Fork the repository and work on a branch. Run `node tests/links.cjs`, test both languages on mobile and desktop, then open a pull request targeting main. Explain the user-visible change and include screenshots made with sample presets for visual changes. Keep old links compatible.

Never include private exports, credentials, conversations, usage summaries or personal reports. Keep fonts and rendering local, include redistribution licenses, and avoid analytics and trackers. Contributions to project code are under the MIT license.
