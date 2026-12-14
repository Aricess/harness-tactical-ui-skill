# Tactical HUD skin · 2026-12-09

本目录为 DSH Skill 附带的可安装 bundle，安装后应保持目录原位；禁用插件并刷新可回滚。应用深黑橙色主题、静态湍流等高线、左右工作区悬浮卡片、二级菜单强调和单次任务结束扫描/Glitch 字。侧栏纵深实验位于 client.js 的 `SIDEBAR DEPTH EXPERIMENT` 段，实验前快照保存在上层 `assets/rollback`。

Windows Desktop 通知有三态：完成（橙）“任务完成，请注意确认。”；待回复（黄橙）“任务暂停，请求下一步。”；失败（红橙）“任务失败，检测到阻断。”。三态右侧是 35% alpha 的硬边圆形钩/叹号/叉，左侧为 5 秒圆环倒计时，完成和失败带本轮用时。Host 监听 DSH 的回合/工具事件，桌面通知需要 Windows PowerShell 与 WPF。没有额外 npm 运行依赖或外部网络请求。

基线 DSH Desktop 0.2.2-rc.3。Host JavaScript 更新后可能需要重启 Desktop；点击通知唤回窗口取决于 Windows 前台焦点规则。长会话滚动问题不保证完全根治。详情见 Skill 根目录的 COMPATIBILITY.md。原创风格，不含 Ubisoft 官方素材。
