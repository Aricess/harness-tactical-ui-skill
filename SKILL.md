---
name: harness-tactical-ui
description: 安装、验证或回退本 Skill 附带的 Harness 战术 HUD 外观；提供纵深感侧栏、静态湍流等高线、橙色选中渐变，以及三色 Windows 桌面通知。
---

# Harness 战术 HUD 外观

本 Skill 携带可安装插件 `assets/bundle`。使用同目录的资源，不从网络下载脚本，不要求用户手工改 Harness 安装文件。

## 授权与影响

仅在用户明确要求安装/启用/卸载时修改 profile。仅查看 Skill 不触发安装。安装作用于当前 profile 的所有会话，建议先说明这一点。

插件修改网页外观，并在任务结束时播放一次覆盖扫描线和竖排橙色文字。Windows 上会启动一个短暂的 PowerShell/WPF 进程显示桌面置顶提醒，5 秒后淡出，不抢焦点；主文案固定中文。没有 npm 依赖、安装脚本、外部网络请求或密钥。它不会修改消息日志。

## 安装

1. 若有 `dsh-doc` Skill，先加载，遵循当前运行版本的插件安装规则。
2. 将本 Skill 整个目录放在用户希望长期保留的路径。插件管理器通常链接本地目录，因此安装后不得删除或移动它；不要从临时解压目录安装。
3. 读取 `assets/bundle/package.json`、`README.md` 与 `COMPATIBILITY.md`，确定当前平台和适配限制。
4. 若有 `cordis_inspect_list`，先调用，再检查 Client Theme 和 `shell.overlay`、`conversation.composer.dock` 的 Slot 契约；Host 需有 `api-session/status(sessionId, running)`、`session/event` 和工具事件，确认 `turn/end` 原因字段。不要猜测接口。
5. 用 `plugin_manager` 的列表操作取得已安装包的精确标识。若 `@local/overdrive-skin` 已存在，说明这是同一外观包，不要无意覆盖用户另一份定制；根据用户安装/升级意图处理。正常安装参数：`action: install_bundle`，`target` 为本 Skill 下 `assets/bundle` 的解析后绝对路径。不得写 profile 的 package.json 或 patch，也不得用 shell 模拟安装。需要审批时按宿主审批机制处理。
6. 若插件管理工具不可用，引导用户到设置 → 插件 → 添加插件，选择 `assets/bundle` 本地目录。不要擅自更改 agent preset 来获取工具。
7. 读取安装结果。仅 `application: applied` 才算配置已应用；若要求重启则执行对应提示。首次安装或 Host 代码更新后，建议重启 Desktop，网页强制刷新一次。

## 验证

- 用可用 Node 对 `client.js`、`index.js` 执行 `--check`；用提供的 `scripts/verify.mjs` 校验分发资源。不要安装额外依赖。
- 检查 live `shell.overlay` 的 `overdrive-frame`、`overdrive-completion` 与 composer dock 的 `overdrive-meter` 是否 active。登记活跃不等于画面已验证。
- 请用户看主界面黑底橙光、10% 静态湍流等高线、平面悬浮侧栏的纵深试验样式、会话切换时 240ms 橙色渐入渐出、选中行右侧暗色图标与 2px 深色悬停条、双方消息卡片、输入框聚焦时左侧橙条和右侧导航的橙色当前刻度。
- Windows 可运行 `scripts/Test-Notification.ps1`；分别预览 complete、reply、failed 三种弹窗。示例用时不是真实任务用时。
- 分别验证三种真实状态：完成是橙色“任务完成，请注意确认。”，人工提问或审批等待超过650毫秒是偏黄的“任务暂停，请求下一步。”，回合失败是偏红的“任务失败，检测到阻断。”。三者右侧分别为 35% alpha 的硬边圆圈加钩、圆圈加感叹号、圆圈加叉；顶部不再显示 `//通知//`。左侧圆环倒计时完整 5 秒，完成与失败显示本轮用时。界面内完成时只有一次像素抖动直线扫描和右侧竖排 glitch“任务结束”。检查等待回复是否错误地同时弹完成通知；点击弹窗尝试唤回 DSH，系统拒绝抢焦点时如实说明。
- 不得声称只有静态校验就能证明无滚动跳动。原对话曾出现滚动上跳，已移除聊天入场位移、消息透视和条件 padding；长会话/工具折叠仍应现场验证。
- 无浏览器控制时明确报告实际画面未验证，不创建替代 mock 页面冒充验证。
- 本包的 `assets/rollback/sidebar-depth-before.client.js` 是添加侧栏纵深试验前的客户端快照；若用户只想撤销该试验，优先在 `assets/bundle/client.js` 删除 `SIDEBAR DEPTH EXPERIMENT` 标记包围的 CSS，或按用户确认以快照替换。回退只影响侧栏视觉，不应误替换 Host 桌面通知。

## 卸载与回滚

用列表获得精确 bundle 标识后，通过插件管理器禁用或移除 `@local/overdrive-skin`；也可在设置 → 插件关闭“战术 HUD 外观”，刷新/重启后恢复。移除插件不删除此 Skill 目录；用户不再使用后可自行删除目录。

## 修改

Client CSS/动画：`assets/bundle/client.js`；Windows 提醒：`notify.ps1`；任务状态和用时计时：`index.js`。保持 package 名、客户端 module id 和 patch 一致。源于 DSH 0.2.2-rc.3，其他版本必须检查契约后再安装。不要直接编辑 app.asar，不要复制育碧美术素材。
