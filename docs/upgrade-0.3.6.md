# 0.3.6：适配 DSH 0.2.3-alpha.3

目标：官方标签 `dsh-v0.2.3-alpha.3`，提交 `841f76d3c51966375ebed9b25512ebce4ac02079`。

- Cordis 宿主依赖增加 `~4.2.0-alpha.2`，并同步 Loader、Include、Group 与 DSH 开发依赖到本次官方发布组合，避免使用原 4.0.x 宿主约束；Schemastery 使用 3.20.0-alpha.2。保留 DSH `engines.dsh` 原有范围，但没有重新验证其中所有旧版本。
- 构建与客户端验证采用 React 19；保留运行时由宿主提供 React 的方式。源码没有新增前端运行时依赖。
- 真实 Loader 验证组合挂载新版 session-projection 与 native tool registry；工具调用使用新版批处理 API。配置测试更新为新版 profile overlayPaths、effectiveConfig，验证配置写入及不重启生效。
- `read_document` / `search_document` 名称、输入输出、权限、缓存语义及 Python 依赖不变。官方 Office 工具现为 `document_render`、`document_convert`、`document_recalculate`，不和本插件两个名称冲突。

## 更新方法

通过 DSH 插件管理更新 GitHub 安装；确认显示 0.3.6，启用并打开配置页。如为源码安装，执行 `pnpm install --frozen-lockfile`、`pnpm build` 后重新加载。已有可用 Python 环境无需重装。预构建 `lib` 随仓库保留，不新增安装时构建钩子。

## 验证边界

实际 Linux / Node 24 环境对官方 alpha.3 依赖进行构建、测试，尚未验收 Windows 桌面端、共享目录与真实图片模型。

本次实测：TypeScript / 前端构建通过，Node 测试 44/44（包含真实 Python Loader、模型配置、权限与缓存），Python 测试 19/19，npm 包内容检查通过。官方 DSH 0.2.3-alpha.3 的独立 Web profile 从预构建 npm 归档安装后正常启动，`document-reader` 状态为 active，`read_document` / `search_document` 已注册，Settings 可读取。真实 GitHub 页面点击安装及 Windows 用户环境仍需最终验收。
