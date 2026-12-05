# Harness 子智能体查询

从主会话标题栏打开「查找子智能体」，搜索当前会话的直属子智能体。点结果即可在 Harness 中打开原会话。

## 搜索

搜索名称、编号和已保存的会话上下文，包括系统提示词、基础输入、工具参数与回执、提交结果、回复正文和压缩摘要。

多个关键词用空格分隔，区分大小写。每个关键词都要在同一个子会话中出现，可以来自不同消息或工具。结果展示命中片段和来源。上下键选择，Enter 打开，Esc 关闭。

例如输入 `BK250314102852 finished`，前一个词可以在块信息的工具返回中找到，后一个词可以在同一子会话的提交回执中找到。

搜索只读取当前主会话的目录和子会话日志。无需模型请求。搜索文本缓存在当前浮层的内存中。清理过的日志可能只保留名称与编号可查。

## 安装

适配 DeepSeek Harness Desktop / Web 0.2.2-rc.5。在仓库根目录打包。

```powershell
npm.cmd test
npm.cmd run package
```

在 Harness 的「插件」页选择生成的 `dist/dsh-subagent-search-0.1.0.tgz`。也可使用桌面版自带的 CLI。

```powershell
dsh plugin --profile desktop add (Resolve-Path .\dist\dsh-subagent-search-0.1.0.tgz).Path
```

## 实现

- [client.cjs](src/client.cjs) 将入口注册在标题栏，用原生会话地址打开目标。
- [host.mjs](src/host.mjs) 校验直属会话范围，分批读取上下文并返回命中片段。
- [context.mjs](src/context.mjs) 从宿主事件提取可搜索文本并标记来源。
- [search.mjs](src/search.mjs) 匹配多个关键词，选择能说明命中的片段。
