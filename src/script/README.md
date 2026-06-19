# ViewLinkData（VLD）

> 自研 SPA 框架 v0.0.1，为 Dev Simulator 项目提供组件化视图管理。

ViewLinkData 是一个轻量的视图-数据链接框架，提供组件注册/挂载/卸载、上下文工具箱、生命周期钩子和跨组件通信机制。

---

## ✨ 核心概念

ViewLinkData 的核心是两个独立的注册通道，理解它们的区别是使用框架的关键：

| | `$.m`（组件内部方法） | `$.e`（全局方法） |
|---|---|---|
| 注册方式 | 组件内调用 `$.loop($, array)` | 入口调用 `vld.globalEvent(array)` |
| 作用域 | 当前组件上下文 | 所有组件上下文 |
| 典型用途 | render、animation、业务逻辑 | ajax、encrypt、页面跳转、跨组件复用 |
| 调用形式 | `$.m.render()` | `$.e.encrypt(id, pw)` |

> **记忆**：`m` 是我的专属工具，`e` 是大家的共享工具。

### 组件

组件是一个**函数**，返回 `{ key, element, data, lifeCycleTree }` 对象。组件函数接收 `$`（context）作为参数，函数内 `this` 也指向 context。

组件一经注册（`mountComponents`）便长期复用，不会重复创建 context。卸载时通过生命周期钩子手动清理状态。

### context（上下文 `$`）

每个组件实例拥有唯一的上下文对象 `$`，挂载了全部运行时 API：

```
$.data        — 组件数据
$.getData     — 数据读写
$.m           — 组件内部方法（loop 注册）
$.e           — 全局方法（globalEvent 注册）
$.c           — 本组件的 component 对象
$.parent      — 父组件上下文
$.childModule — 子组件集合
$._components — 全局组件注册表
$._views      — 已挂载的视图
```

---

## 快速开始

### 入口

```javascript
import ViewLinkData from './script/viewLinkData.js'
import signIn from './components/sign_in.js'
import main from './components/main.js'
import stageCompute from './components/stage_compute.js'
import searchTaskList from './components/search_task_list.js'
import taskView from './components/task_view.js'
import skill from './components/skill.js'
import ide from './components/ide.js'
import command from './components/command.js'
import enterprise from './components/enterprise.js'
import modelConfig from './components/model_config.js'

const vld = new ViewLinkData(document.getElementById('app'))

// 1. 挂载所有组件（此时不渲染，只是注册）
vld.mountComponents({
    signIn, main, stageCompute, searchTaskList,
    taskView, skill, ide, command, enterprise, modelConfig
})

// 2. 以 sign_in 为起始组件启动
vld.start(signIn)

// 3. 注册全局方法到所有组件的 $.e
vld.globalEvent([
    { key: 'ajaxUserMsg',      fn(id, password, token) { /* ... */ } },
    { key: 'ajaxUserSkill',    fn(id, password, token) { /* ... */ } },
    { key: 'ajaxUserAttribute', fn(id, password, token) { /* ... */ } },
    { key: 'ajaxGetToken',     fn(id, password) { /* ... */ } },
    { key: 'ajaxVerify',       fn(id, password, token) { /* ... */ } },
    { key: 'ajaxReset',        fn(id, password, token) { /* ... */ } },
    { key: 'ajaxGetModel',     fn() { /* ... */ } },
    { key: 'ajaxGetKit',       fn() { /* ... */ } },
    { key: 'ajaxTaskVerify',   fn(id, password, token) { /* ... */ } },
    { key: 'loop',             fn(urlType, url, data) { /* 请求重试 */ } },
    { key: 'encrypt',          fn(id, password) { /* 加密凭证 */ } },
    { key: 'backSignIn',       fn($, e, unList) { /* 异常回退 */ } },
    { key: 'toPage',           fn($, unname, mountname) { /* 页面切换 */ } },
    { key: 'toPageVerify',     fn(toPage, page, canPass) { /* 通行检查 */ } },
    { key: 'formatToken',      fn(num) { /* 大数缩写 */ } }
])
```

### 组件结构

```javascript
export default function signIn($) {
    const component = {}

    const data = {
        username: '',
        password: ''
    }

    // element 渲染函数
    const ul = function () {
        const $ = this

        const ul = document.createElement('ul')
        const title = document.createElement('li')
        const usernameInput = document.createElement('input')
        const passwordInput = document.createElement('input')

        ul.id = 'sign-in'
        title.textContent = '登录'
        usernameInput.setAttribute('type', 'text')
        passwordInput.setAttribute('type', 'password')

        ul.appendChild(title)
        ul.appendChild(usernameInput)
        ul.appendChild(passwordInput)

        return ul
    }

    component.key = 'sign_in'
    component.element = [ul]
    component.data = data
    component.appClass = ['sign-in-app']
    component.lifeCycleTree = {
        unmount($) {
            $._components.main.context.receive('sign_in', () => ({
                id: $.data.username,
                password: $.data.password
            }))
            $.data.username = ''
            $.data.password = ''
            $.mountView(['main'])
        }
    }

    return component
}
```

---

## 组件定义规范

组件导出函数返回的对象需包含以下字段：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `key` | String | 是 | 组件唯一标识。若重复会抛错「组件已挂载」 |
| `element` | Array | 是 | 渲染函数数组，每个函数返回 DOM 元素 |
| `data` | Object | 否 | 组件数据对象，供 `$.data` 和 `$.getData` 访问 |
| `appClass` | Array | 否 | 根元素 CSS 类名数组，如 `['sign-in-app']` |
| `lifeCycleTree` | Object | 否 | 生命周期钩子，支持 `mount/mounted/unmount` |

组件也可通过 `{ key, component }` 对象形式复用已有组件。

---

## 🛠️ 上下文 $ 使用指南

### $.data / $.getData

```javascript
// 读
const gold = $.getData('gold')
const token = $.getData('token')

// 写（第二个参数为值时写入）
$.getData('username', e.target.value)
$.getData('password', e.target.value)

// 直接赋值（项目中主要写法）
$.data.username = username
$.data.password = ''
$.data.item = r.msg.item
```

> `getData(path)` 读，`getData(path, value)` 写。内部用 `'initOff'` 哨兵区分，切勿用 `'initOff'` 字面量作实际数据值。

### $.m（组件内部方法）

通过 `$.loop($, array)` 注册组件内部方法：

```javascript
export default function taskView() {
    const $ = this
    const component = {}

    $.loop($, [
        { key: 'render', fn: render.bind($) },
        { key: 'update', fn: update.bind($) }
    ])

    // ... 函数定义 ...

    return component
}

// 调用
$.m.render()
$.m.update()
```

各组件注册的典型方法：

| 组件 | $.m 方法 |
|---|---|
| main | render, remake, change, setItem |
| stage_compute | render, change, animation, strAnimation |
| skill | change, createCard, renderSkill, ajaxSkill |
| enterprise | render, change, update, loop |
| model_config | render, setEle, search, change, loopMode |
| search_task_list | render, setEle, nameDivMove, escMethod |
| task_view | render, update |
| ide | render, startAnimation, animation |
| command | commandUrl |

### $.e（全局方法）

通过入口注册的全局方法，所有组件共享 `$.e`：

```javascript
// ajax 链式调用
const tokenP = $.e.ajaxGetToken(userMsg[0], userMsg[1])
tokenP.then(r => {
    if (r.code === 200) return $.e.ajaxUserSkill(userMsg[0], userMsg[1], r.msg)
})

// 加密凭证
const userMsg = $.e.encrypt(userInfo.id, userInfo.password)

// 页面跳转
const result = $.e.toPageVerify('main', $.data.page)
if (result === false) return
if (result === 'change') $.childModule.skill.context.m.change('attribute')
$.e.toPage($, unPage, 'stageCompute')

// 大数缩写
span.textContent = $.e.formatToken($.getData('token'))

// 请求重试
const p = $.e.loop('GET', url)
p.then(r => { /* ... */ }, () => { /* ... */ })

// 异常回退
$.e.backSignIn($, e, ['main'])
```

> `globalEvent` 是**覆盖式**注册，每次调用重置 `$.e`，无法分批叠加。

### 视图增删

```javascript
// 将子组件挂载到父元素的某个位置
$.addChild($.c.element[1], 'stageCompute')

// 从父元素移除子组件
$.removeChild({ $, element: $.c.element[1] }, 'stageCompute')

// 启动/卸载根级视图（入参始终为数组）
$.mountView(['main'])
$.unView(['sign_in'])
```

### 跨组件访问

```javascript
// $._components — 访问任意已挂载组件的上下文
$._components.main.context.receive('data', callback)
$._components.stageCompute.context.m.render(r.msg)
$._components.skill.context.m.change('attribute')

// $._views — 获取已挂载视图的 DOM 和组件配置
const width = $._views.main.component.element[0].offsetWidth
const ele = $._views.main.component.element[0]

// $.childModule — 当前组件的子组件（由 addChild 注册）
$.childModule.skill.context.m.change('attribute')
$.childModule.stageCompute.context.m.change(name)

// $.parent — 父组件上下文（子组件中访问父级）
$.parent.e.backSignIn($.parent, e, ['main'])
$.parent.m.remake($.parent, $.m.render, data)
```

> `$._components.xxx.context` 拿上下文，`$._views.xxx.component` 拿组件配置对象。

### receive / receiveData（跨组件通信）

接收方注册数据回调：

```javascript
// 组件 A 向组件 B 注册回调，返回数据供 B 使用
$._components.main.context.receive('sign_in', function () {
    return {
        id: this.username,
        password: this.password
    }
}.bind(context))
```

发送方调用回调获取数据：

```javascript
// 组件 B 调用 A 注册的回调
const userInfo = $.receiveData['sign_in']()
// 或解构
const { id, password } = $.receiveData['sign_in']()
// 或点号语法
const data = $.receiveData.main()
```

> 消费端调用时**必须加括号** `()` 执行回调。回调通过 `this` 返回数据，需预先 `bind`。

---

## 📋 API 参考

### ViewLinkData 实例方法

#### constructor(app)

| 参数 | 类型 | 说明 |
|---|---|---|
| app | HTMLElement | 应用根 DOM 元素 |

#### start(componentFn)

启动应用，挂载根组件到 `_app`。组件不存在时抛出异常。

| 参数 | 类型 | 说明 |
|---|---|---|
| componentFn | Function\|Object | 组件函数或 `{ key, component }` 对象 |

#### mountComponents(components)

批量注册组件到系统。每个组件创建独立的 context，不渲染。

| 参数 | 类型 | 说明 |
|---|---|---|
| components | Object | 组件字典 `{ key: componentFn }` |

组件 key 已存在时抛出「组件已挂载」。

#### globalEvent(events)

将全局方法注册到所有组件上下文的 `e` 对象。每次调用重置 `e`，无法累加。

| 参数 | 类型 | 说明 |
|---|---|---|
| events | Array | `[{ key, fn }]` 数组 |

方法内部的 `this` 指向 vld 实例，可通过 `this` 调用其他全局方法。

#### getData(path, newValue)

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| path | String | — | 数据路径，支持 `user.name`、`items[0]` 语法 |
| newValue | any | `'initOff'` | 传入则设置数据，不传则读取 |

data 未初始化时抛出「data 未初始化」。path 含空格时抛出异常。

#### unView(keyList)

| 参数 | 类型 | 说明 |
|---|---|---|
| keyList | Array | 组件 key 数组，如 `['sign_in']` |

#### mountView(keyList)

| 参数 | 类型 | 说明 |
|---|---|---|
| keyList | Array | 组件 key 数组 |

组件不存在或未挂载时抛出「组件不存在或未挂载」。

#### addChild(parentEle, key)

将已注册组件挂载到指定父元素下，自动创建 `$.childModule[key]`。

| 参数 | 类型 | 说明 |
|---|---|---|
| parentEle | HTMLElement | 父 DOM 元素 |
| key | String | 子组件 key |

组件不存在或未挂载时抛出异常。

#### removeChild(parentInfo, key)

从父组件移除子组件。

| 参数 | 类型 | 说明 |
|---|---|---|
| parentInfo | Object | `{ $: context, element: HTMLElement }` |
| key | String | 子组件 key |

#### receive(key, callback)

注册接收数据回调。回调可返回数据供调用方获取。

| 参数 | 类型 | 说明 |
|---|---|---|
| key | String | 数据标识 |
| callback | Function | 回调函数，`this` 为注册时 bind 的作用域 |

#### loop($, array)

在组件上下文中注册方法到 `$.m`。

| 参数 | 类型 | 说明 |
|---|---|---|
| $ | Object | 组件上下文 |
| array | Array | `[{ key, fn }]` 方法数组 |

> 首参必须显式传 `$`，写成 `$.loop($, [...])`。方法内 `this` 指向 `$.m`。

### 上下文对象属性

| 属性 | 类型 | 说明 |
|---|---|---|
| `c` | Object | 本组件的 component 对象 |
| `data` | Object | 组件数据对象 |
| `parent` | Object\|null | 父级组件上下文 |
| `m` | Object\|null | 组件内部方法（loop 注册） |
| `e` | Object\|null | 全局方法（globalEvent 注册） |
| `childModule` | Object | 子组件字典 `{ key: { context, component } }` |
| `receiveData` | Object | 接收数据回调字典 `{ key: callback }` |
| `getData` | Function | 数据读写 |
| `unView` | Function | 移除视图 |
| `mountView` | Function | 挂载视图 |
| `addChild` | Function | 添加子组件 |
| `removeChild` | Function | 移除子组件 |
| `receive` | Function | 注册数据回调 |
| `loop` | Function | 注册组件内部方法 |

---

## 🔄 生命周期

| 钩子 | 触发时机 | 项目中使用 |
|---|---|---|
| `mount($)` | 组件挂载前 | 未使用（框架支持但无组件实现） |
| `mounted($)` | 组件挂载后 | 全组件使用，适合请求数据、初始化 |
| `unmount($)` | 组件卸载时 | 全组件使用，适合清理数据、取消定时器 |

### mounted

```javascript
component.lifeCycleTree = {
    mounted($) {
        const p = new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest()
            xhr.open('GET', 'https://localhost:3000/api?type=task_list', true)
            xhr.onreadystatechange = () => {
                if (xhr.readyState === 4 && xhr.status === 200) {
                    resolve(JSON.parse(xhr.responseText))
                }
                if (xhr.readyState === 4 && xhr.status === 400) {
                    reject('network_timeout')
                }
            }
            xhr.send()
        })
        p.then(r => {
            const $ = this
            render($, r.msg)
        })
    }
}
```

### unmount

清理数据（task_view）：

```javascript
unmount($) {
    $.data.item = null
    $.data.user = null
}
```

清理 RAF（ide）：

```javascript
unmount($) {
    cancelAnimationFrame($.data.animationId)
    $.data = {
        user: null, kit: null, search: 0,
        animation: {}, animationCount: 0,
        taskList: [], animationId: null
    }
}
```

清理 setInterval（stage_compute）：

```javascript
unmount($) {
    clearInterval($.data.setIntervalIdMap.id1)
    clearInterval($.data.setIntervalIdMap.id2)
    $.data.page = ''
    $.data.now = null
    $.data.data = null
    $.data.setIntervalIdMap.id1 = null
    $.data.setIntervalIdMap.id2 = null
}
```

---

## element 渲染函数

渲染函数数组中的每个函数在挂载时执行，`this` 指向组件 context：

```javascript
const ul = function () {
    const $ = this

    const ul = document.createElement('ul')
    const li = document.createElement('li')
    li.textContent = $.getData('name')
    ul.appendChild(li)

    return ul
}

component.element = [ul]
```

### addEventListener 内访问上下文

必须用**箭头函数**保留 `this`：

```javascript
sign.addEventListener('click', () => {
    const $ = this
    const username = $.data.username
    // ...
})

passwordInput.addEventListener('input', (e) => {
    $.getData('password', e.target.value)
})
```

### setTimeout 内二次绑定

嵌套回调中需**再次** `const $ = this`：

```javascript
resetBtn.addEventListener('click', () => {
    const $ = this
    if ($.data.update) return

    setTimeout(() => {
        const $ = this
        $.m.update()
        $.data.update = false
    }, 100)
})
```

---

## ⚠️ 易错注意

- **`getData` 读写二合一**：`getData(path)` 读、`getData(path, value)` 写；切勿用 `'initOff'` 作数据值（内部哨兵）。
- **框架不托管定时器/RAF**：`setInterval`、`setTimeout`、`requestAnimationFrame` 须在 `unmount` 手动清理，否则卸载后回调访问失效 context 崩溃。
- **`globalEvent` 覆盖式**：每次调用重置 `$.e` 对象，无法分批叠加注册。
- **`$.loop($, array)` 首参传 `$`**：必须写成 `$.loop($, [...])`，否则 `$.m` 不会设置。
- **`clear()` 不重置 `data`**：卸载后 `$.data` 保留旧值，须在 `unmount` 手动重置；`$.data` 申明和 `clear` 是**两件事**。
- **`addChild` 不更新 `data`**：重复 `addChild` 不会重新初始化 data——context 创建一次后长期复用。
- **`update` / `updated` 框架不调用**：这两个生命周期钩子虽然定义了，但框架从不主动调用。
- **DOM 通过 `childNodes[index]` 硬编码访问**：修改 DOM 结构须同步所有索引引用处。
- **`element` 渲染后被替换为 DOM 数组**：原始函数数组搬到 `component.elementFn`，渲染后 `component.element` 是真实 DOM 元素。

---

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](../../LICENSE) 文件

---

**ViewLinkData v0.0.1** - 轻量的视图数据链接解决方案 🔗
