# 兼容性与已知限制

- 开发基线：DeepSeek Harness Desktop 0.2.2-rc.3，Windows，原包名 @local/overdrive-skin。本分发包不声称已在其他版本/系统完成视觉验证。
- UI 依赖 Client 的 slots 服务、主题 CSS token、data-slot 包装及部分语义 data/aria 属性；Host 依赖 api-session/status。布局变化会使部分样式失效，需要按当前 DSH 文档适配。
- Windows 桌面通知通过系统自带 Windows PowerShell + WPF 运行。Host 使用逐进程 ExecutionPolicy Bypass 参数，不更改系统策略。企业组策略、WDAC/AppLocker 等仍可能阻止它。其他平台直接跳过桌面通知。
- 桌面文案固定中文，不随 UI 语言切换。用时为一次连续 running=true 到 false 的经过时间，包含工具/等待时间，并非 CPU 用时。完成、待回复、失败由 Host 事件和回合结束原因选择；`blocked`、`max-tokens`、`interrupted` 被归为失败，用户主动取消不当作失败。顶部 `//通知//` 已移除；右侧符号使用 35% alpha 三态主题色。重启或热加载中途进入的任务可能没有准确起点。
- 完成通知有 1.2 秒节流；待回复优先于完成提醒并保护完整 5 秒，失败通知可立即显示。新通知替换前一条，每条启动一个短暂 PowerShell 进程。屏幕定位使用鼠标所在显示器的工作区；混合 DPI 多屏需现场核验。
- 界面扫描在页面可见时触发；窗口被完全遮挡时看不到页面特效，桌面置顶提示仍独立工作。关闭应用后不会有通知。
- 遵守 prefers-reduced-motion：禁用全界面完成特效和相关运动。桌面窗口遵守 Windows ClientAreaAnimation 关闭设置。
- 原会话曾反馈运行任务时聊天上跳。分发快照已移除消息入场动画、消息 3D 侧转、条件内边距等干扰项；没有强制滚动补丁，长历史加载与工具折叠尚不能保证完全无跳动。
- 桌面通知点击尝试用 Win32 窗口枚举、恢复最小化窗口与前台激活唤回 DSH；该动作受 Windows 前台焦点规则限制，实测脚本可运行不等于点击一定成功。当前通知脚本按可执行文件路径或“DeepSeek Harness”进程名/窗口标题匹配，存在同名窗口歧义；多开窗口需现场验证。
- 历次导出包并存；本版沿用 @local/overdrive-skin 包名。若已安装旧版，先检查同名包并确认升级意图。不要同时启用两个相同模块 ID 的安装。Host 源码的改动可能需要重启 Desktop 才会加载；仅更新文件或刷新浏览器不能证明 Host 已重载。
- 本地目录安装通常通过链接使用资源。安装后不要移动/删除 assets/bundle；修改源码可能在刷新或重启后生效。卸载用插件管理器，不直接改 profile 配置。
- 侧栏纵深样式位于 client.js 的 `SIDEBAR DEPTH EXPERIMENT` 标记段。附赠 `assets/rollback/sidebar-depth-before.client.js` 是实验前整份客户端源码快照，并非本版运行必需资源；直接替换它会同时撤销该快照之后对侧栏等处的客户端改动，优先只删除实验标记段。
