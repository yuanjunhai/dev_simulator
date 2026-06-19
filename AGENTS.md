# Dev Simulator - AGENTS.md

> 使用中文交流。

模拟开发者日常工作的 Web 游戏。Node.js 后端 + 自研 ViewLinkData SPA 框架（v0.0.1），前端 ES Modules + XMLHttpRequest，后端 CommonJS。无构建工具、Linter、类型检查。

## 项目架构

### 启动

`node server/server.js` → `https://localhost:3000`（需 `cert.pem`/`key.pem`，强制 HTTPS）

### 项目结构

- `src/main.js` — 应用入口（创建 vld、挂载组件、globalEvent 注册全局方法）
- `src/components/main.js` — 主界面组件（**勿与入口 `src/main.js` 混淆**）
- `src/script/viewLinkData.js` — ViewLinkData 框架源码
- `src/script/README.md` — ⚠️ 过时，以本文件为准
- `server/` — 后端 + JSON 数据文件（user/taskList/kit/model）

### 框架特征（ViewLinkData）

组件导出函数，返回 `{ key, element, data, lifeCycleTree }`。`element` 是渲染函数数组，`lifeCycleTree` 是**对象**（非数组）。

上下文 `$`：`$.c`=组件实例、`$.parent`=父上下文、`$.childModule`=子组件、`$.m`=loop 方法、`$.e`=全局方法、`$.receiveData`=跨组件数据、`$.getData`=数据读写；视图增删（`addChild`/`removeChild`/`mountView`/`unView`/`receive`/`loop`/`getData`）均挂在 `$` 上。

生命周期：`mount` / `mounted` / `unmount` 可用。

### 易错注意（框架行为）

- **`clear()` 不重置 `data`**：卸载后 `$.data` 仍保留旧值，须在 `unmount` 中手动重置。
- **`addChild` 不更新 `data`**：重复 `addChild` 不会重新初始化 data。
- **`update` / `updated` 框架不调用**：不要依赖它实现响应式。
- **DOM 通过 `childNodes[index]` 硬编码访问**：改 DOM 结构须同步所有引用处索引。
- **`$.e` 需通过 `globalEvent` 注册**：未注册的方法在组件中不可用。
- **element 创建函数内 `this` 即上下文**：`const $ = this`，事件绑定在创建时完成。
- **`getData` 读写二合一**：`getData(path)` 读、`getData(path, value)` 写；勿用字面量 `'initOff'` 作值（框架内部哨兵）。
- **框架不托管定时器/RAF**：`setInterval`/`setTimeout`/`requestAnimationFrame` 须在 `unmount` 手动清理，否则卸载后回调访问失效 context 崩溃。
- **`globalEvent` 覆盖式**：每次调用重置 `$.e`，无法分批叠加注册。
- **`$.loop($, array)`**：首参须显式传 `$`，否则 `$.m` 不会设置。

### 全局方法（`$.e`）

`src/main.js` 通过 `vld.globalEvent([{key, fn}])` 注册。含 ajax 系列（返回 Promise）、`encrypt`（加密凭证）、`toPage`/`backSignIn`（页面跳转）、`toPageVerify`（通行检查）、`formatToken`（大数缩写）、`loop`（请求重试）。

### API

统一 `/api?type=xxx`，GET/POST 均从 query 传 `id`/`password`/`token`，POST body 另传业务数据。认证流程：encrypt → 获取 token（首次 `fixedFactor` 写入，之后 `token` 读取）→ 带 token 请求。Token 有效 30 分钟。

### 组件约定（stage_compute 等）

- **同一任务不可重复触发 `change()`**：有 `$.data.page === target` 守卫，重复触发导致 interval 叠加。
- **interval 必须先清后建**：新 `setInterval` 前先 `clearInterval` 旧的。
- **时间换算**：`item.pay.minute` 是分钟，耗时需 `* 60 * 1000` 转毫秒。

### 组件约定（数据展示类：enterprise / task_view 等）

- **空数据默认值**：数值 `0`，非数值 `'空'`。
- **task_view 三层结构**：外层不滚动容器 > 内层滚动列表 + 固定按钮区（列表与按钮分离，按钮恒在可视区底部不随列表滚动）。
- **刷新按钮**：enterprise 风格（固定尺寸 + 阴影 + :active 按下效果）。

### 组件约定（main 导航）

`components/main.js`：`element[0]`=个人资料区，`element[1]`=工作区。所有子视图挂到 `element[1]` 下。导航回调多数走 `toPageVerify` 通行检查 → `toPage` 切换；管理员终端入口走单独校验。

## 开发规范（即便允许修改AGENTS.md，也必须得到明确授权修改【开发规范】才能修改该内容）

- 遇到模糊需求，先确认再执行
- 除代码外均使用中文（包括thinking）
- 计划制定后须展示给用户审核，确认后方可执行
- 修改代码后说明修改的文件及行号范围并简述原因
- 禁止修改 AGENTS.md 除非明确授权
- 禁止创建计划外的文件或引入计划外的依赖
- build 模式下修改超 5 行或敏感操作须先检查计划
- AGENTS.md 精炼简要，非必要不记录，不超 200 行