/**
 * author: yuan
 * email: 1430458615@qq.com
 * description: 视图链接数据工具
 * license: MIT License
 * version: 0.0.1
 */
class ViewLinkData {
    constructor(app) {
        this._app = app
        this._components = {}
        this._views = {}
        // 生命周期树
        this.lifeCycleTree = function () {
            const result = {
                // 挂载前
                mount(callback) {
                    const $ = this
                    callback.bind($)($)
                },
                // 挂载后
                mounted(callback) {
                    const $ = this
                    callback.bind($)($)
                },
                // 更新前
                update(callback) {
                    const $ = this
                    callback.bind($)($)
                },
                // 更新后
                updated(callback) {
                    const $ = this
                    callback.bind($)($)
                },
                // 卸载前
                unmount(callback) {
                    const $ = this
                    callback.bind($)($)
                },
            }

            return result
        }
        // 获取数据工具 || 设置数据工具(对象或数组直接获取后手动操作，利用共享特性无需newValue)
        this.getData = function (path, newValue = 'initOff') {
            const $ = this

            const pathList = []
            let str = ''

            if ('data' in $ === false) throw new Error('data 未初始化')

            for (let i = 0; i < path.length; i++) {
                str += path[i]
                if (path[i] === ' ') throw new Error('path 中不能包含空格')
                // 开启对象状态机
                if (path[i] === '.') {
                    str = str.slice(0, -1)
                    pathList.push(str)
                    str = ''

                    for (let j = i + 1; j < path.length; j++) {
                        if (path[j] === ' ') throw new Error('path 中不能包含空格')
                        let isOver = false
                        str += path[j]

                        if (path[j] === '.') {
                            str = str.slice(0, -1)
                            pathList.push(str)
                            isOver = true
                        }

                        if (path[j] === '[') {
                            str = str.slice(0, -1)
                            pathList.push(str)
                            isOver = true
                        }

                        if (path[j + 1] === path.length) {
                            pathList.push(str)
                            break
                        }

                        if (isOver) {
                            if (path[j] === '[') {
                                i = j
                                str = ''
                                break
                            }

                            if (path[j] === '.') {
                                i = j - 1
                                str = ''
                                break
                            }
                        }
                    }
                }

                // 开启数组状态机
                if (path[i] === '[') {
                    str = str.slice(0, -1)
                    pathList.push(str)
                    str = ''

                    for (let j = i + 1; j < path.length; j++) {
                        if (path[j] === ' ') throw new Error('path 中不能包含空格')
                        str += path[j]

                        if (path[j] === ']') {
                            str = str.slice(0, -1)
                            pathList.push(str)
                            str = ''
                            break
                        }
                    }
                }
            }

            if (pathList.length === 0) {
                if (path.length === 0) throw new Error('path 不能为空')

                if (path.length > 0) pathList.push(str)
            }

            let value = $.data
            let data = null

            if (pathList.length === 1 && newValue !== 'initOff') data = $.data

            for (let [i, key] of pathList.entries()) {
                if (newValue !== 'initOff' && pathList.length > 1 && i === pathList.length - 2) {
                    data = value[key]
                }
                value = value[key]
            }

            if (newValue !== 'initOff') {
                data[pathList[pathList.length - 1]] = newValue

                return true
            } else {
                return value
            }
        }
        // 将组件移出视图
        this.unView = function (keyList) {
            const $ = this

            for (let key of keyList) {
                const componentInfo = $._views[key]
                const elementList = componentInfo.component.element
                const app = $._app

                if ('lifeCycleTree' in componentInfo.component && 'unmount' in componentInfo.component.lifeCycleTree) {
                    $.unmount(componentInfo.component.lifeCycleTree.unmount)
                }

                for (let ele of elementList) {
                    app.removeChild(ele)
                }

                if ($._views[key].context.childModule !== null) {
                    const keyList = Object.keys($.childModule)

                    if (keyList.length > 0) {
                        for (let key of keyList) {
                            const child = $.childModule[key].context

                            child._kit.clearModule(child)
                        }
                    }
                }

                $._views[key].context._kit.clear($._views[key].context)

                delete $._views[key]
            }
        }
        // 将组件挂载至视图
        /**
         * 不要尝试在创建元素时挂载子组件，addchild也是这个道理，就是创建元素时，你通过_viwes找父级元素找不到，挂载不了子组件
         */
        this.mountView = function (keyList) {
            const $ = this
            const app = $._app

            for (let key of keyList) {
                const componentInfo = $._components[key]
                let componentFn = null
                let component = null
                let context = null

                if (key in $._components) {
                    componentFn = componentInfo.componentFn
                    context = componentInfo.context
                } else { throw new Error('组件不存在或未挂载') }

                if (typeof componentFn === 'function') {
                    component = componentFn.bind(context)(context)
                } else {
                    component = componentFn.component.bind(context)(context)
                }

                if ('key' in component === false) throw new Error('组件必须有key属性')
                if ('element' in component === false) throw new Error('组件必须有element属性')

                if ('lifeCycleTree' in component && 'mount' in component.lifeCycleTree) {
                    context.mount(component.lifeCycleTree.mount)
                }

                const fragment = document.createDocumentFragment()
                const elementList = []

                for (let eleFn of component.element) {
                    if (typeof eleFn === 'string') {
                        const text = document.createTextNode(eleFn)
                        elementList.push(text)
                        fragment.appendChild(text)
                    } else {
                        const ele = eleFn.bind(context)(context)
                        elementList.push(ele)
                        fragment.appendChild(ele)
                    }
                }

                app.appendChild(fragment)

                component.elementFn = component.element
                component.element = elementList

                context.parent = null
                context.c = component

                $._views[key] = {
                    component,
                    context
                }

                if ('lifeCycleTree' in component && 'mounted' in component.lifeCycleTree) {
                    context.mounted(component.lifeCycleTree.mounted)
                }
            }
        }
        // 添加子组件
        this.addChild = function (parentEle, key) {
            const $ = this
            let componentFn = null
            let component = null
            let context = null

            if (key in $._components) {
                componentFn = $._components[key].componentFn
                context = $._components[key].context
            } else { throw new Error('组件不存在或未挂载') }

            if (typeof componentFn === 'function') {
                component = componentFn.bind(context)(context)
            } else {
                component = componentFn.component.bind(context)(context)
            }

            if ('key' in component === false) throw new Error('组件必须有key属性')
            if ('element' in component === false) throw new Error('组件必须有element属性')

            if ('lifeCycleTree' in component && 'mount' in component.lifeCycleTree) {
                context.mount(component.lifeCycleTree.mount)
            }

            const fragment = document.createDocumentFragment()

            const elementList = []

            for (let eleFn of component.element) {
                if (typeof eleFn === 'string') {
                    const text = document.createTextNode(eleFn)
                    elementList.push(text)
                    fragment.appendChild(text)
                } else {
                    const ele = eleFn.bind(context)(context)
                    elementList.push(ele)
                    fragment.appendChild(ele)
                }
            }

            component.elementFn = component.element
            component.element = elementList

            context.parent = $
            context.c = component

            if ($.childModule === null) $.childModule = {}
            $.childModule[key] = {
                context,
                component
            }

            parentEle.appendChild(fragment)

            if ('lifeCycleTree' in component && 'mounted' in component.lifeCycleTree) {
                context.mounted(component.lifeCycleTree.mounted)
            }
        }
        // 追踪清除子组件
        this.clearModule = function (c) {
            let canPass = false
            const $ = c.context

            console.log(c)

            if ($.childModule !== null && Object.keys($.childModule).length !== 0) {
                canPass = true
            }

            if (canPass) {
                const keyList = Object.keys($.childModule)

                for (let key of keyList) {
                    const child = $.childModule[key].context

                    child._kit.clearModule(child)
                }
            }

            if ('lifeCycleTree' in $.c && 'unmount' in $.c.lifeCycleTree) {
                $.unmount($.c.lifeCycleTree.unmount)
            }

            $._kit.clear($)
        }
        // 恢复组件
        this.clear = function (c) {
            c.c = null
            c.m = null
            c.parent = null
            c.receiveData = null
            c.childModule = null
        }
        // 移除子组件
        this.removeChild = function (parentInfo, key) {
            const { $, element } = parentInfo
            const chilModuleInfo = $.childModule[key]

            if ('lifeCycleTree' in $.childModule[key].component && 'unmount' in $.childModule[key].component.lifeCycleTree) {
                $.childModule[key].context.unmount($.childModule[key].component.lifeCycleTree.unmount)
            }

            // 卸载子组件
            for (let ele of chilModuleInfo.component.element) {
                element.removeChild(ele)
            }

            const keyList = Object.keys($.childModule)

            for (let key of keyList) {
                const child = $.childModule[key]

                child.context._kit.clearModule(child)
            }

            delete $.childModule[key]
        }
        // 接收
        this.receive = function (key, callback) {
            const $ = this

            if ($.receiveData === null) $.receiveData = {}

            $.receiveData[key] = callback
        }
        // 自定义工具轮盘
        /**
         *  将用户自定义方法添加至$.m方法中（方法名作为key，方法作为value）
         * 
         * @param {Array[{key,fn}]}  array - 方法列表
         * @param {Object} $ - 上下文
         */
        this.loop = function ($, array) {
            $.m = {}

            for (let methodInfo of array) {
                $.m[methodInfo.key] = methodInfo.fn
            }
        }
    }

    // 注册全局上下文工具
    globalEvent(events) {
        const $ = this
        const keyList = Object.keys($._components)

        if (Array.isArray(events) === false) throw new Error('注册失败，数据类型不为Array')

        for (let key of keyList) {
            const component = $._components[key]

            component.context.e = {}

            for (let eventInfo of events) {
                if (typeof eventInfo !== 'object' || 'key' in eventInfo === false || 'fn' in eventInfo === false) {
                    let e = null

                    if (typeof eventInfo !== 'object') e = '元素数据类型非Object'

                    if ('key' in eventInfo === false) e = '元素缺少key配置'

                    if ('fn' in eventInfo === false) e = '元素缺少fn配置'

                    throw new Error(`错误：${e}`)
                }

                component.context.e[eventInfo.key] = eventInfo.fn
            }
        }
    }

    // 创建上下文
    createContext() {
        const $ = this
        const result = {
            _app: $._app,
            _views: $._views,
            _components: $._components,
            _kit: {
                clear: $.clear,
                clearModule: $.clearModule
            },
            c: null, // 本组件的component
            parent: null, // 父级组件的上下文
            m: null, // 组件内自定义工具
            e: null, // 全局注册工具 
            childModule: null,
            receiveData: null,
            getData: $.getData,
            unView: $.unView,
            mountView: $.mountView,
            addChild: $.addChild,
            removeChild: $.removeChild,
            loop: $.loop
        }

        // 强行绑定this指向result
        result.receive = $.receive.bind(result)

        const lifeCycleTree = $.lifeCycleTree()
        const lifeCycleTreeList = Object.keys(lifeCycleTree)

        for (let key of lifeCycleTreeList) {
            result[key] = lifeCycleTree[key].bind(result)
        }

        return result
    }

    // 初始化页面（仅支持单组件）
    start(componentFn) {
        const $ = this
        // 上下文恒定唯一，不能重复创建
        let context = null
        let component = null
        let copyId = null

        const components = $._components
        const keyList = Object.keys(components)

        for (let key of keyList) {
            const targetComponentFn = components[key].componentFn

            if (componentFn === targetComponentFn) {
                context = components[key].context
                break
            }
        }

        if (context === null) throw new Error('注册component不存在，请查看mountComponents')

        if (typeof componentFn === 'function') {
            component = componentFn.bind(context)(context)
        } else {
            const componentInfo = componentFn.component()
            component = componentInfo.component.bind(context)(context)
            copyId = componentInfo.key
        }

        // 挂载到视图的配置
        const viewConfig = {
            component,
            context
        }

        // context完善
        context.data = null

        // 必要属性
        if ('key' in component === false) throw new Error('组件必须有key属性')
        if ('element' in component === false) throw new Error('组件必须有element属性')

        // 初始化数据
        if ('data' in component) context.data = component.data

        // app的class（可以替换默认的app类）
        if ('appClass' in component) {
            if ($._app.classList.length > 0) {
                $._app.className = ''
            }

            $._app.classList.add(...component.appClass)
        }

        const elementList = []

        // 挂载前
        if ('lifeCycleTree' in component && 'mount' in component.lifeCycleTree) {
            context.mount(component.lifeCycleTree.mount)
        }

        // 渲染元素
        const fragment = document.createDocumentFragment()

        for (let eleFn of component.element) {
            if (typeof eleFn === 'string') {
                const text = document.createTextNode(eleFn)
                elementList.push(text)
                fragment.appendChild(text)
            } else {
                const dom = eleFn.bind(context)(context)
                elementList.push(dom)
                fragment.appendChild(dom)
            }
        }

        $._app.appendChild(fragment)

        viewConfig.component.elementFn = component.element
        viewConfig.component.element = elementList

        viewConfig.context.c = viewConfig.component
        viewConfig.context.parent = null

        if (copyId !== null) {
            if (copyId in $._components) {
                throw new Error('组件已挂载至视图')
            } else {
                $._views[copyId] = viewConfig
            }
        } else {
            // 当前试图挂载的组件（context恒定唯一，故可以作为key）
            $._views[component.key] = viewConfig
        }

        // 挂载后
        if ('lifeCycleTree' in component && 'mounted' in component.lifeCycleTree) {
            component.lifeCycleTree.mounted.bind($)($)
        }
    }

    // 注册组件
    mountComponents(components) {
        const $ = this
        const componentList = Object.keys(components)

        for (let key of componentList) {
            // 上下文恒定唯一，不能重复创建
            const context = $.createContext.call($)
            // 组件函数
            let component = null
            // 复用组件的key
            let copyId = null
            // 组件函数
            let componentFn = components[key]

            if (typeof components[key] === 'function') {
                component = components[key].bind(context)(context)
            } else {
                copyId = components[key].key
                component = components[key].component.bind(context)(context)
            }

            if ('key' in component === false) throw new Error('组件必须有key属性')
            if ('element' in component === false) throw new Error('组件必须有element属性')

            if ('data' in component) context.data = component.data

            const componentConfig = {
                componentFn,
                context
            }

            if (copyId !== null) {
                if (copyId in $._components) { // 复用组件名
                    throw new Error('组件已挂载')
                } else {
                    $._components[copyId] = componentConfig
                }
            } else {
                $._components[component.key] = componentConfig
            }
        }
    }
}

export default ViewLinkData
