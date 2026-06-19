export default function main($) {
    const component = {}

    const data = {
        gold: 0,
        job: '',
        honor: '',
        token: 0,
        point: 0,
        item: {},
        page: null,
        userMethod: null,
        taskList: [],
        taskIndex: 0,
        time: null
    }

    $.loop($, [
        {
            key: 'render',
            fn: render.bind($)
        },
        {
            key: 'remake',
            fn: remake
        },
        {
            key: 'change',
            fn: change.bind($)
        },
        {
            key: 'setItem',
            fn: setItem.bind($)
        },
        {
            key: 'changeItem',
            fn: changeItem.bind($)
        }
    ])

    function stageUserList($) {
        const userList = document.createElement('ul')

        let callback = null

        userList.classList.add('stage-user-list')

        for (let i = 0; i < 7; i++) {
            const li = document.createElement('li')

            switch (i) {
                case 0:
                    li.textContent = '个人资料：'
                    break

                case 1:
                    li.textContent = '金币：'
                    const span_gold = document.createElement('span')
                    span_gold.textContent = $.getData('gold')
                    li.appendChild(span_gold)
                    break

                case 2:
                    li.textContent = '点数：'
                    const span_point = document.createElement('span')
                    span_point.textContent = $.getData('point')
                    li.appendChild(span_point)
                    break

                case 3:
                    li.textContent = '职业：'
                    const span_job = document.createElement('span')
                    span_job.textContent = $.getData('job')
                    li.appendChild(span_job)
                    break

                case 4:
                    li.textContent = '荣誉：'
                    const span_honor = document.createElement('span')
                    span_honor.textContent = $.getData('honor')
                    li.appendChild(span_honor)
                    break

                case 5:
                    li.textContent = '查看能力'

                    callback = () => {
                        const $ = this

                        // 检测通行
                        const verifyResult = $.e.toPageVerify('attribute', $.data.page)

                        if (verifyResult === true) {
                            function getData() {
                                const $ = this

                                return {
                                    id: $.id,
                                    password: $.password,
                                    type: $.type
                                }
                            }

                            const context = {
                                id: null,
                                password: null,
                                type: 'attribute'
                            }

                            const data = $.receiveData['sign_in']()

                            context.id = data.id
                            context.password = data.password

                            $._components.skill.context.receive('main', getData.bind(context))

                            let unPage = $.data.page

                            if ($.data.page === 'main') unPage = 'stageCompute'

                            $.e.toPage($, unPage, 'skill')

                            $.data.page = 'attribute'
                        } else {
                            if (verifyResult === 'change') {
                                $.data.page = 'attribute'

                                $.childModule.skill.context.m.change('attribute')
                            }
                        }
                    }
                    break

                case 6:
                    li.textContent = '查看技能'

                    callback = () => {
                        const $ = this

                        // 检测通行
                        const verifyResult = $.e.toPageVerify('skill', $.data.page)

                        if (verifyResult === true) {
                            function getData() {
                                const $ = this

                                return {
                                    id: $.id,
                                    password: $.password,
                                    type: $.type
                                }
                            }

                            const context = {
                                id: null,
                                password: null,
                                type: 'skill'
                            }

                            const data = $.receiveData['sign_in']()

                            context.id = data.id
                            context.password = data.password

                            $._components.skill.context.receive('main', getData.bind(context))

                            let unPage = $.data.page

                            if ($.data.page === 'main') unPage = 'stageCompute'

                            $.e.toPage($, unPage, 'skill')

                            $.data.page = 'skill'
                        } else {
                            if (verifyResult === 'change') {
                                $.data.page = 'skill'

                                $.childModule.skill.context.m.change('skill')
                            }
                        }
                    }
                    break
            }

            if (callback !== null) {
                li.addEventListener('click', callback)
                callback = null
            }

            userList.appendChild(li)
        }

        const taskStatus = document.createElement('ul')

        for (let i = 0; i < 3; i++) {
            const li = document.createElement('li')

            switch (i) {
                case 0:
                    li.textContent = '任务状态：'
                    break

                case 1:
                    li.textContent = 'Token消耗总量：'
                    const span_token = document.createElement('span')
                    span_token.textContent = $.e.formatToken($.getData('token'))
                    li.appendChild(span_token)
                    break

                case 2:
                    li.textContent = '项目总数量：'
                    const span_item = document.createElement('span')
                    span_item.textContent = Object.keys($.getData('item')).length
                    li.appendChild(span_item)
                    break
            }

            taskStatus.appendChild(li)
        }

        userList.appendChild(taskStatus)

        return userList
    }

    function stageCompute($) {
        const compute = document.createElement('div')
        compute.classList.add('stage-compute')

        const stageComputeList = document.createElement('ul')
        const stageComputeTaskList = document.createElement('ul')

        stageComputeList.classList.add('stage-compute-list')
        stageComputeTaskList.classList.add('stage-compute-taskList')

        for (let i = 0; i < 6; i++) {
            const li = document.createElement('li')
            let callback = null

            switch (i) {
                case 0:
                    li.textContent = '首页'

                    callback = () => {
                        const $ = this

                        if ($.data.page === 'main') return

                        const verifyResult = $.e.toPageVerify('main', $.data.page)

                        if (verifyResult) {
                            let unPage = $.data.page

                            if ($.data.page === 'attribute') unPage = 'skill'

                            const userInfo = $.receiveData['sign_in']()

                            const context = {
                                id: userInfo.id,
                                password: userInfo.password
                            }

                            $._components.stageCompute.context.receive(function () {
                                return {
                                    id: this.id,
                                    password: this.password
                                }
                            }.bind(context))

                            $.e.toPage($, unPage, 'stageCompute')

                            $.data.page = 'main'
                        }
                    }
                    break
                case 1:
                    li.textContent = '公司'
                    callback = () => {
                        const $ = this

                        const verifyResult = $.e.toPageVerify('enterprise', $.data.page)

                        if (verifyResult) {
                            let unPage = $.data.page

                            if ($.data.page === 'main' || $.data.page === 'attribute') {
                                if ($.data.page === 'main') unPage = 'stageCompute'
                                if ($.data.page === 'attribute') unPage = 'skill'
                            }

                            const { id, password } = $.receiveData['sign_in']()

                            const context = {
                                id,
                                password
                            }

                            $._components.enterprise.context.receive('main', function () {
                                const { id, password } = this

                                return {
                                    id,
                                    password
                                }
                            }.bind(context))

                            $.e.toPage($, unPage, 'enterprise')

                            $.data.page = 'enterprise'
                        }
                    }
                    break
                case 2:
                    li.textContent = '任务'

                    callback = () => {
                        const $ = this

                        const verifyResult = $.e.toPageVerify('taskView', $.data.page)

                        if (verifyResult) {
                            let unPage = $.data.page

                            if ($.data.page === 'main' || $.data.page === 'attribute') {
                                if ($.data.page === 'main') unPage = 'stageCompute'
                                if ($.data.page === 'attribute') unPage = 'skill'
                            }

                            const { id, password } = $.receiveData['sign_in']()

                            const context = {
                                id,
                                password
                            }

                            $._components.taskView.context.receive('main', function () {
                                const { id, password } = this

                                return {
                                    id,
                                    password
                                }
                            }.bind(context))

                            $.e.toPage($, unPage, 'taskView')

                            $.data.page = 'taskView'
                        }
                    }
                    break
                case 3:
                    li.textContent = '工具'
                    callback = () => {
                        const $ = this

                        const verifyResult = $.e.toPageVerify('modelConfig', $.data.page)

                        if (verifyResult) {
                            let unPage = $.data.page

                            if ($.data.page === 'main' || $.data.page === 'attribute') {
                                if ($.data.page === 'main') unPage = 'stageCompute'
                                if ($.data.page === 'attribute') unPage = 'skill'
                            }

                            const { id, password } = $.receiveData['sign_in']()

                            function getData() {
                                const { id, password } = this

                                return {
                                    id,
                                    password
                                }
                            }

                            const context = {
                                id,
                                password
                            }

                            $._components.modelConfig.context.receive('main', getData.bind(context))

                            $.e.toPage($, unPage, 'modelConfig')

                            $.data.page = 'modelConfig'
                        }
                    }
                    break
                case 4:
                    li.textContent = '终端'
                    callback = () => {
                        const $ = this
                        const { id, password } = $.receiveData['sign_in']()
                        const userMsg = $.e.encrypt(id, password)
                        const p = $.e.ajaxGetToken(userMsg[0], userMsg[1])

                        p.then(r => {
                            if (r.code === 200) {
                                return new Promise((resolve, reject) => {
                                    const xhr = new XMLHttpRequest()

                                    xhr.open('GET', `https://localhost:3000/api?type=woyaoyanpai&id=${userMsg[0]}&password=${userMsg[1]}&token=${r.msg}`, true)

                                    xhr.onreadystatechange = () => {
                                        if (xhr.readyState === 4 && xhr.status === 200) {
                                            const responseObj = JSON.parse(xhr.responseText)

                                            resolve(responseObj)
                                        }

                                        if (xhr.readyState === 4 && xhr.status === 400) {

                                        }
                                    }

                                    xhr.send()
                                })
                            }

                            if (r.code === 400) {
                                return Promise.reject(r.msg)
                            }
                        }).then(r => {
                            const $ = this

                            if (r.code === 200) {
                                const { id, password } = $.receiveData['sign_in']()

                                const context = {
                                    id,
                                    password
                                }

                                $._components.command.context.receive('main', function () {
                                    const $ = this

                                    return {
                                        id: $.id,
                                        password: $.password
                                    }
                                }.bind(context))

                                let unPage = $.data.page

                                if ($.data.page === 'main') unPage = 'stageCompute'
                                if ($.data.page === 'attribute') unPage = 'skill'

                                $.e.toPage($, unPage, 'command')

                                $.data.page = 'command'
                            }

                            if (r.code === 400) {
                                return Promise.reject(r.msg)
                            }
                        }).catch(e => {
                            if (e === 'adminError') {
                                alert('非管理员账号')

                                return
                            }

                            const $ = this

                            if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                                $.e.backSignIn($, e, ['main'])
                            } else {
                                $.m.remake($, $.m.render, userMsg[0], userMsg[1])
                            }
                        })
                    }
                    break
                case 5:
                    li.textContent = 'IDE'
                    callback = () => {
                        const $ = this

                        const verifyResult = $.e.toPageVerify('ide', $.data.page)

                        if (verifyResult) {
                            let unPage = $.data.page

                            if ($.data.page === 'main' || $.data.page === 'attribute') {
                                if ($.data.page === 'main') unPage = 'stageCompute'
                                if ($.data.page === 'attribute') unPage = 'skill'
                            }

                            const { id, password } = $.receiveData['sign_in']()

                            function getData() {
                                const { id, password } = this

                                return {
                                    id,
                                    password
                                }
                            }

                            const context = {
                                id,
                                password
                            }

                            $._components.ide.context.receive('main', getData.bind(context))

                            $.e.toPage($, unPage, 'ide')

                            $.data.page = 'ide'
                        }
                    }
                    break
            }

            li.addEventListener('click', callback)

            stageComputeList.appendChild(li)
        }

        const li = document.createElement('li')
        li.textContent = '新建任务'
        stageComputeTaskList.appendChild(li)

        // 绑定事件
        li.addEventListener('click', () => {
            const $ = this

            const verifyResult = $.e.toPageVerify('searchTaskList', $.data.page)

            if (verifyResult) {
                let unPage = $.data.page

                if ($.data.page === 'main') unPage = 'stageCompute'

                if ($.data.page === 'attribute') unPage = 'skill'

                const { id, password } = $.receiveData['sign_in']()

                function getData() {
                    const { id, password } = this

                    return {
                        id,
                        password
                    }
                }

                const context = {
                    id,
                    password
                }

                $._components.searchTaskList.context.receive('main', getData.bind(context))

                $.e.toPage($, unPage, 'searchTaskList')

                $.data.page = 'searchTaskList'
            }
        })

        compute.appendChild(stageComputeList)
        compute.appendChild(stageComputeTaskList)

        return compute
    }

    component.appClass = ['stage-app']
    component.key = 'main'
    component.element = [stageUserList, stageCompute]
    component.data = data
    component.lifeCycleTree = {
        mounted($) {
            const userInfo = $.receiveData['sign_in']()
            const userMsg = $.e.encrypt(userInfo.id, userInfo.password)
            const p = $.e.ajaxGetToken(userMsg[0], userMsg[1])

            p.then(r => {
                if (r.code === 200) {
                    return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(r => {
                const $ = this

                if (r.code === 200) {
                    $.m.render(r.msg)
                    $.m.setItem(r.msg)

                    const userInfo = $.receiveData['sign_in']()

                    const context = {
                        id: userInfo.id,
                        password: userInfo.password
                    }

                    $._components.stageCompute.context.receive('main', function () {
                        return {
                            id: this.id,
                            password: this.password
                        }
                    }.bind(context))

                    $.addChild($.c.element[1], 'stageCompute')

                    $.data.page = 'main'

                    $.data.userMethod = setInterval(() => {
                        const $ = this
                        const userInfo = $.receiveData['sign_in']()
                        const userMsg = $.e.encrypt(userInfo.id, userInfo.password)
                        const tokenPromise = $.e.ajaxGetToken(userMsg[0], userMsg[1])

                        tokenPromise.then(r => {
                            if (r.code === 200) {
                                return $.e.ajaxVerify(userMsg[0], userMsg[1], r.msg)
                            }

                            if (r.code === 400) {
                                return Promise.reject(r.msg)
                            }
                        }).then(r => {
                            if (r.code === 400) {
                                return Promise.reject(r.msg)
                            }
                        }).catch(e => {
                            if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                                $.e.backSignIn($, e, ['main'])
                            } else {
                                $.m.remake($, $.m.render, userMsg[0], userMsg[1])
                            }
                        })
                    }, 25 * 60 * 1000)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).catch(e => {
                const $ = this

                if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                    $.e.backSignIn($, e, ['main'])
                } else {
                    $.m.remake($, $.m.render, userMsg[0], userMsg[1])
                }
            })
        },
        unmount() {
            const $ = this

            $.data.gold = 0
            $.data.point = 0
            $.data.job = ''
            $.data.honor = ''
            $.data.token = 0
            $.data.item = {}
            $.data.isStageCompute = true
            $.data.skillOrAttribute = true
            $.data.isAttribute = false
            $.data.isSkill = false
            $.data.userMethod = null

            clearInterval($.data.userMethod)
        }
    }

    return component

    function render(data) {
        const $ = this
        const keyList = Object.keys(data)
        const ele = $._views.main.component.element[0]
        const set = ['gold', 'job', 'honor', 'token', 'item', 'point']

        for (let key of keyList) {
            if (set.includes(key) === false) continue

            const isUpdate = diff(key, $.data[key], data[key])

            if (isUpdate) {
                if (key === 'item') {
                    $.data.item = data[key]
                    ele.childNodes[7].childNodes[2].childNodes[1].textContent = Object.keys(data[key]).length
                } else {
                    switch (key) {
                        case 'gold':
                            $.data.gold = data[key]
                            ele.childNodes[1].childNodes[1].textContent = data[key]
                            break

                        case 'point':
                            $.data.point = data[key]
                            ele.childNodes[2].childNodes[1].textContent = data[key]
                            break

                        case 'job':
                            $.data.job = data[key]
                            ele.childNodes[3].childNodes[1].textContent = data[key]
                            break

                        case 'honor':
                            $.data.honor = data[key]
                            ele.childNodes[4].childNodes[1].textContent = data[key]
                            break

                        case 'token':
                            $.data.token = data[key]
                            ele.childNodes[7].childNodes[1].childNodes[1].textContent = $.e.formatToken(data[key])
                            break
                    }
                }
            } else continue
        }

        function diff(key, target, data) {
            let result = true

            if (key === 'item') {
                result = Object.keys(target).length !== Object.keys(data).length
            } else {
                if (target === data) result = false
            }

            return result
        }
    }

    function remake($, render, id, password) {
        const p = $.e.ajaxGetToken(id, password)

        p.then(r => {
            if (r.code === 200) {
                return $.e.ajaxReset(id, password, r.msg)
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
        }).then(r => {
            if (r.code === 200) {
                return $.e.ajaxUserMsg(id, password, r.msg)
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
        }).then(r => {
            if (r.code === 200) {
                render(r.msg)
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
        }).catch(e => {
            if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                $.e.backSignIn($, e, ['main'])
            } else {
                alert('网络异常，请重新登录')

                $.unView(['main'])

                $.mountView(['sign_in'])
            }
        })
    }

    function change(keys) {
        const $ = this
        const userInfo = $.receiveData['sign_in']()
        const userMsg = $.e.encrypt(userInfo.id, userInfo.password)
        const p = $.e.ajaxGetToken(userMsg[0], userMsg[1])

        p.then(r => {
            if (r.code === 200) {
                return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
        }).then(r => {
            const data = r.msg

            if (r.code === 200) {
                const ele = $.c.element[0]

                for (let key of keys) {
                    switch (key) {
                        case 'gold':
                            $.data.gold = data[key]
                            ele.childNodes[1].childNodes[1].textContent = data[key]
                            break

                        case 'point':
                            $.data.point = data[key]
                            ele.childNodes[2].childNodes[1].textContent = data[key]
                            break

                        case 'job':
                            $.data.job = data[key]
                            ele.childNodes[3].childNodes[1].textContent = data[key]
                            break

                        case 'honor':
                            $.data.honor = data[key]
                            ele.childNodes[4].childNodes[1].textContent = data[key]
                            break

                        case 'token':
                            $.data.token = data[key]
                            const val = data[key] / 1000
                            ele.childNodes[7].childNodes[1].childNodes[1].textContent = val
                            break

                        case 'item':
                            $.data.item = data[key]
                            ele.childNodes[7].childNodes[2].childNodes[1].textContent = Object.keys(data[key]).length
                            break
                    }
                }
            }

            if (r.code === 400) return Promise.reject(r.msg)
        }).catch(e => {
            if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                $.e.backSignIn($, e, ['main'])
            } else {
                $.m.remake($, $.m.render, userMsg[0], userMsg[1])
            }
        })
    }

    function setItem(data = null) {
        const $ = this
        const element = $.c.element[1].childNodes[1]
        const items = data === null ? $.data.item : data.item
        const fragment = document.createDocumentFragment()

        for (let name in items) {
            const item = items[name]

            if (item.status === 'end') continue

            const existing = element.querySelector(`li[data-name="${name}"]`)
            if (existing) continue

            const li = document.createElement('li')
            li.dataset.name = name
            const displayName = name.length > 4 ? name.slice(0, 4) + '...' : name
            li.textContent = displayName

            const elapsed = Date.now() - item.status
            const required = item.pay.minute * 60 * 1000
            const remaining = Math.max(required - elapsed, 0)

            const delay = remaining > 0 ? remaining + 100 : 0

            setTimeout(() => {
                const { id, password } = $.receiveData['sign_in']()
                const userMsg = $.e.encrypt(id, password)

                $.e.ajaxGetToken(userMsg[0], userMsg[1]).then(r => {
                    if (r.code === 200) {
                        return $.e.ajaxTaskVerify(userMsg[0], userMsg[1], r.msg)
                    }
                    return Promise.reject(r.msg)
                }).then(r => {
                    if (r.code === 200) {
                        for (let ci of r.msg) {
                            const itemLi = element.querySelector(`li[data-name="${ci.name}"]`)
                            if (itemLi) itemLi.remove()
                        }

                        return $.e.ajaxGetToken(userMsg[0], userMsg[1])
                    }
                    return Promise.reject(r.msg)
                }).then(r => {
                    if (r.code === 200) {
                        return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
                    }
                    return Promise.reject(r.msg)
                }).then(r => {
                    if (r.code === 200) {
                        $.m.render(r.msg)
                        $.m.setItem(r.msg)
                    }
                }).catch(e => {
                    if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                        $.e.backSignIn($, e, ['main'])
                    }
                })
            }, delay)

            li.addEventListener('click', function () {
                const { $, name } = this

                if ($.data.page === 'main') {
                    $.childModule.stageCompute.context.m.change(name)

                    return
                }

                const verifyResult = $.e.toPageVerify('main', $.data.page)

                if (verifyResult) {
                    if ($.data.page === 'main') return

                    const verifyResult = $.e.toPageVerify('main', $.data.page)

                    if (verifyResult) {
                        let unPage = $.data.page

                        if ($.data.page === 'attribute') unPage = 'skill'

                        const userInfo = $.receiveData['sign_in']()

                        const context = {
                            id: userInfo.id,
                            password: userInfo.password
                        }

                        $._components.stageCompute.context.receive('main', function () {
                            return {
                                id: this.id,
                                password: this.password
                            }
                        }.bind(context))

                        $.e.toPage($, unPage, 'stageCompute')

                        $.data.page = 'main'

                        $.childModule.stageCompute.context.m.change(name)
                    }
                }
            }.bind({ $, name }))

            fragment.appendChild(li)
        }

        element.appendChild(fragment)
    }

    function changeItem() {
        const $ = this
        const { id, password } = $.receiveData['sign_in']()
        const userMsg = $.e.encrypt(id, password)
        const p = $.e.ajaxGetToken(userMsg[0], userMsg[1])

        p.then(r => {
            if (r.code === 200) {
                return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
        }).then(r => {
            const $ = this

            $.m.render(r.msg)

            $.m.setItem(r.msg)
        }).catch(e => {
            if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                $.e.backSignIn($, e, ['main'])
            } else {
                $.m.remake($, $.m.render, userMsg[0], userMsg[1])
            }
        })
    }
}