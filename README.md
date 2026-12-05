# dsh-subagent-search

在 DeepSeek Harness 的主会话中搜索子智能体。点击数量旁的放大镜，按名称、编号或会话内容查找，点击结果即可打开原会话。

[安装](#安装) · [使用](#使用) · [搜索范围](#搜索范围) · [开发](#开发)

![在 Harness 标题栏打开搜索浮层，两个关键词分别命中工具返回和提交结果](docs/images/search.png)

*图中使用示例图纸和查询词。*

## 安装

适配 **DeepSeek Harness Desktop / Web 0.2.2-rc.5**。从 [GitHub Releases](https://github.com/YimingLUVICK/dsh-subagent-search/releases) 下载 `.tgz`，在 Harness 的「插件」页添加并启用。也可在 DSH Market 搜索 `dsh-subagent-search`，以社区目录的收录状态为准。

从源码打包需要 **Node.js 22.19 或更高版本**。

```bash
git clone https://github.com/YimingLUVICK/dsh-subagent-search.git
cd dsh-subagent-search
npm run package
```

在 Harness 的 **插件 → 添加插件** 中选择生成的 `dist/dsh-subagent-search-0.1.0.tgz` 并启用。也可以在 PowerShell 中使用 Harness 自带的 CLI 安装到桌面配置。

```powershell
dsh plugin --profile desktop add (Resolve-Path .\dist\dsh-subagent-search-0.1.0.tgz).Path
```

网页版使用 `--profile web`。如果命令未加入 PATH，可以直接在插件页面选择本地安装包。

## 使用

1. 打开有子智能体的主会话，点击子智能体数量旁的放大镜。
2. 输入名称、会话 ID 或上下文中的关键词。多个关键词用空格分隔，区分大小写。
3. 点击结果打开原会话，也可以用 <kbd>↑</kbd> <kbd>↓</kbd> 选择，按 <kbd>Enter</kbd> 打开，按 <kbd>Esc</kbd> 关闭。

例如搜索 `VALVE_A finished`。同一个子会话的块信息工具返回了 `VALVE_A`，稍后的提交回执包含 `finished`，这条会话就会命中。两个词可以分布在不同字段、消息或轮次。结果会展示命中的片段及其来源。

## 搜索范围

| 范围 | 可查内容 |
| --- | --- |
| 会话信息 | 创建标签、标题、代理名、Session ID |
| 提示词与输入 | 已保存的系统提示词、用户输入、结构化参数和附件说明 |
| 工具交互 | 工具名称、调用参数、返回数据和提交回执 |
| 其他上下文 | 已保存的回复正文和压缩摘要 |

搜索范围为**当前主会话的直属子智能体**。插件在 Harness 宿主内逐批读取已有会话记录，支持按运行状态筛选。已压缩会话的原始片段仍在日志中时也可以命中。附件按已有文字说明匹配。日志无法读取的会话仍可按目录中的名称和编号查询。

## 开发

```bash
npm test
npm run package
```

| 文件 | 职责 |
| --- | --- |
| [client.cjs](src/client.cjs) | 注册标题栏入口、渲染搜索结果和打开子会话 |
| [host.mjs](src/host.mjs) | 确定子会话范围、分批读取日志和返回命中 |
| [context.mjs](src/context.mjs) | 提取日志中的可查内容并标明来源 |
| [search.mjs](src/search.mjs) | 匹配全部关键词并选取命中片段 |

## 发布

提交 `package.json` 中的新版本后，推送同名的版本标签（例如 `v0.1.1`）。GitHub Actions 会运行测试、打包并发布带 `.tgz` 的 Release。

如需同时发布 npm，先在 npm 包设置中将本仓库的 `release.yml` 注册为 [Trusted Publisher](https://docs.npmjs.com/trusted-publishers/)，再将 GitHub Actions 仓库变量 `PUBLISH_TO_NPM` 设为 `true`。
