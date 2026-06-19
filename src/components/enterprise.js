export default function enterprise() {
    const $ = this
    const component = {}
    const data = {
        item: null,
        model: null,
        user: null,
        itemIndex: null,
        modelIndex: null,
        update: false
    }

    $.loop($, [
        {
            key: 'render',
            fn: render.bind($)
        },
        {
            key: 'computeUserDataChart',
            fn: computeUserDataChart
        },
        {
            key: 'loop',
            fn: loop
        },
        {
            key: 'update',
            fn: update.bind($)
        },
        {
            key: 'change',
            fn: change.bind($)
        }
    ])

    function enterprise() {
        const div = document.createElement('div')
        const itemPoint = document.createElement('div')
        const modelData = document.createElement('div')
        const userData = document.createElement('ul')

        div.classList.add('stage-compute-view', 'enterprise')
        itemPoint.classList.add('item-point')
        modelData.classList.add('model-data')
        userData.classList.add('user-data')

        const itemPointLeftBtn = document.createElement('button')
        const itemPointRightBtn = document.createElement('button')
        const itemPointContent = document.createElement('ul')
        const itemPointLeft = document.createElement('div')
        const itemPointRight = document.createElement('div')

        itemPointLeft.classList.add('left-btn')
        itemPointRight.classList.add('right-btn')

        itemPointLeftBtn.appendChild(itemPointLeft)
        itemPointRightBtn.appendChild(itemPointRight)

        itemPoint.appendChild(itemPointLeftBtn)
        itemPoint.appendChild(itemPointContent)
        itemPoint.appendChild(itemPointRightBtn)

        itemPointLeftBtn.addEventListener('click', () => {
            const $ = this

            if (Object.keys($.data.item).length === 0) return

            const type = 'item-left'

            $.m.loop(type, $.data.itemIndex, $)
        })

        itemPointRightBtn.addEventListener('click', () => {
            const $ = this

            if (Object.keys($.data.item).length === 0) return

            const type = 'item-right'

            $.m.loop(type, $.data.itemIndex, $)
        })

        const itemPointTitle = document.createElement('li')
        itemPointTitle.textContent = '项目数据'

        itemPointContent.appendChild(itemPointTitle)

        for (let i = 0; i < 9; i++) {
            const li = document.createElement('li')
            const span = document.createElement('span')

            switch (i) {
                case 0:
                    li.textContent = '项目：'
                    break

                case 1:
                    li.textContent = '消耗金币：'
                    break

                case 2:
                    li.textContent = '时间：'
                    break

                case 3:
                    li.textContent = '收获金币：'
                    break

                case 4:
                    li.textContent = '收获点数：'
                    break

                case 5:
                    li.textContent = 'token：'
                    break

                case 6:
                    li.textContent = '工具：'
                    break

                case 7:
                    li.textContent = '模型：'
                    break

                case 8:
                    li.textContent = '评分：'
                    break
            }

            li.appendChild(span)

            itemPointContent.appendChild(li)
        }

        const itemPointSearchIndex = document.createElement('li')
        itemPointSearchIndex.textContent = '0'

        itemPointContent.appendChild(itemPointSearchIndex)

        const modelDataLeftBtn = document.createElement('button')
        const modelDataRightBtn = document.createElement('button')
        const modelDataContent = document.createElement('ul')
        const modelDataLeft = document.createElement('div')
        const modelDataRight = document.createElement('div')

        modelDataLeft.classList.add('left-btn')
        modelDataRight.classList.add('right-btn')

        modelDataLeftBtn.appendChild(modelDataLeft)
        modelDataRightBtn.appendChild(modelDataRight)

        modelData.appendChild(modelDataLeftBtn)
        modelData.appendChild(modelDataContent)
        modelData.appendChild(modelDataRightBtn)

        modelDataLeftBtn.addEventListener('click', () => {
            if (!$.data.model || $.data.model.length === 0) return
            $.m.loop('model-left', $.data.modelIndex, $)
        })

        modelDataRightBtn.addEventListener('click', () => {
            if (!$.data.model || $.data.model.length === 0) return
            $.m.loop('model-right', $.data.modelIndex, $)
        })

        const modelDataTitle = document.createElement('li')
        modelDataTitle.textContent = '模型数据'

        modelDataContent.appendChild(modelDataTitle)

        for (let i = 0; i < 6; i++) {
            const li = document.createElement('li')
            const span = document.createElement('span')

            switch (i) {
                case 0:
                    li.textContent = '模型：'
                    break

                case 1:
                    li.textContent = '介绍：'
                    break

                case 2:
                    li.textContent = '类型：'
                    break

                case 3:
                    li.textContent = '使用次数：'
                    break

                case 4:
                    li.textContent = 'token：'
                    break

                case 5:
                    li.textContent = '金币消耗：'
                    break
            }

            li.appendChild(span)

            modelDataContent.appendChild(li)
        }

        const modelDataSearchIndex = document.createElement('li')
        modelDataSearchIndex.textContent = '0'

        modelDataContent.appendChild(modelDataSearchIndex)

        const userTitle = document.createElement('li')
        userTitle.textContent = '金币图'

        userData.appendChild(userTitle)

        const userDataContent = document.createElement('li')

        userDataContent.classList.add('data-list')

        const ul = document.createElement('ul')
        userDataContent.appendChild(ul)

        const reset = document.createElement('li')
        const resetBtn = document.createElement('button')
        resetBtn.textContent = '刷新数据'
        reset.appendChild(resetBtn)

        resetBtn.addEventListener('click', () => {
            const $ = this

            if ($.data.update) return

            setTimeout(() => {
                const $ = this

                $.m.update()

                $.data.update = false
            }, 100)
        })

        for (let i = 0; i < 10; i++) {
            const li = document.createElement('li')
            const div = document.createElement('div')

            li.appendChild(div)
            ul.appendChild(li)
        }

        userData.appendChild(userDataContent)
        userData.appendChild(reset)

        div.appendChild(itemPoint)
        div.appendChild(modelData)
        div.appendChild(userData)

        return div
    }

    component.key = 'enterprise'
    component.data = data
    component.element = [enterprise]
    component.lifeCycleTree = {
        mounted($) {
            const { id, password } = $.receiveData.main()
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
                if (r.code === 200) {
                    $.data.item = r.msg.item
                    $.data.user = r.msg

                    return $.e.ajaxGetModel()
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(r => {
                $.data.model = r.msg

                $.m.render()
            }).catch(e => {
                console.log(e)

                if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                    alert('用户信息异常，即将回退')

                    $.parent.e.backSignIn($.parent, e, ['main'])
                } else {
                    alert('网络异常，重试失败，即将回退')

                    $.parent.m.remake($.parent, $.parent.m.render, userMsg[0], userMsg[1])
                }
            })
        },
        unmount($) {
            $.data.item = null
            $.data.model = null
            $.data.user = null
        }
    }

    return component

    // 初次渲染：填充 item/model 卡片首项数据 + 设置图表容器样式 + 绘制柱状图
    function render() {
        const $ = this
        const { model, item } = $.data
        const itemEle = $.c.element[0].childNodes[0].childNodes[1]
        const itemKeyList = Object.keys(item)
        const dataItem = itemKeyList.length > 0 ? item[itemKeyList[0]] : {
            pay: { gold: 0, minute: 0 },
            gain: { gold: 0, point: 0 },
            token: 0,
            kit: '空',
            model: '空',
            score: 0
        }

        for (let i = 0; i < itemEle.childNodes.length; i++) {
            if (i === 0) continue
            if (i === 10) {
                if (itemKeyList.length > 0) {
                    itemEle.childNodes[i].textContent = '1'
                    $.data.itemIndex = 0
                } else {
                    itemEle.childNodes[i].textContent = '空'
                }
            }

            const li = itemEle.childNodes[i]
            const span = li.childNodes[1]

            switch (i) {
                case 1:
                    span.textContent = itemKeyList.length > 0 ? itemKeyList[0] : '空'
                    break
                case 2:
                    span.textContent = dataItem.pay.gold
                    break
                case 3: {
                    const seconds = dataItem.pay.minute * 60
                    span.textContent = seconds >= 60 ? (seconds / 60) + '分钟' : seconds + '秒'
                    break
                }
                case 4:
                    span.textContent = dataItem.gain.gold
                    break
                case 5:
                    span.textContent = dataItem.gain.point
                    break
                case 6:
                    span.textContent = $.e.formatToken(dataItem.token)
                    break
                case 7:
                    span.textContent = dataItem.kit
                    break
                case 8:
                    span.textContent = dataItem.model
                    break
                case 9:
                    span.textContent = dataItem.score
                    break
            }
        }

        const modelEle = $.c.element[0].childNodes[1].childNodes[1]
        const modelData = model[0]

        let useCount = 0
        let totalToken = 0
        let totalGold = 0

        for (const key in item) {
            if (item[key].model === modelData.name) {
                useCount++
                totalToken += item[key].token || 0
                totalGold += (item[key].pay && item[key].pay.gold) || 0
            }
        }

        for (let i = 0; i < modelEle.childNodes.length; i++) {
            if (i === 0) continue
            if (i === 7) {
                modelEle.childNodes[i].textContent = '1'
                $.data.modelIndex = 0
            }

            const li = modelEle.childNodes[i]
            const span = li.childNodes[1]

            switch (i) {
                case 1:
                    span.textContent = modelData.name
                    break
                case 2:
                    span.textContent = modelData.desc
                    break
                case 3:
                    span.textContent = modelData.type
                    break
                case 4:
                    span.textContent = useCount
                    break
                case 5:
                    span.textContent = $.e.formatToken(totalToken)
                    break
                case 6:
                    span.textContent = totalGold
                    break
            }
        }

        const userEle = $.c.element[0].childNodes[2]
        const userEleH = userEle.getBoundingClientRect().height
        const userTitleH = userEle.childNodes[0].getBoundingClientRect().height
        const userPadding = getComputedStyle(userEle).padding

        userEle.childNodes[1].style.height = userEleH - userTitleH - Number(userPadding.slice(0, -2)) - 40 + 'px'
        userEle.childNodes[2].style.height = '40px'

        const config = computeUserDataChart($)

        if (config.length === 0) return

        const h = Math.floor(userEleH / 100)

        for (let i = 0; i < config.length; i++) {
            userEle.childNodes[1].childNodes[0].childNodes[i].childNodes[0].style.height = config[i] * h + 'px'
        }
    }

    // 计算柱状图数据：从当前金币累积回溯，返回最近 10 个时间点的高度数组
    function computeUserDataChart($) {
        const itemKeyList = Object.keys($.data.item)
        const result = []

        if (itemKeyList.length === 0) return result

        let startGold = $.data.user.gold
        let gold = startGold

        const count = Math.min(itemKeyList.length, 10)
        const history = [gold]

        for (let i = 0; i < count - 1; i++) {
            const item = $.data.item[itemKeyList[itemKeyList.length - 1 - i]]
            gold = gold - item.gain.gold + item.pay.gold
            history.unshift(gold)
        }

        for (const g of history) {
            const multiple = Math.floor(g / startGold * 100) / 100
            result.push(Math.floor(50 * multiple * 100) / 100)
        }

        return result
    }

    // 卡片翻页：无限循环切换 item/model，更新 DOM 内容和索引
    function loop(type, index, $) {
        const command = type.split('-')

        if (command[0] === 'item') {
            const keyList = Object.keys($.data.item)
            let next

            if (command[1] === 'left') {
                next = index - 1
                if (next < 0) next = keyList.length - 1
            } else {
                next = index + 1
                if (next === keyList.length) next = 0
            }

            $.data.itemIndex = next

            const itemEle = $.c.element[0].childNodes[0].childNodes[1]
            const dataItem = $.data.item[keyList[next]]
            const c = itemEle.childNodes

            c[10].textContent = String(next + 1)
            c[1].childNodes[1].textContent = keyList[next]
            c[2].childNodes[1].textContent = dataItem.pay.gold
            const seconds = dataItem.pay.minute * 60
            c[3].childNodes[1].textContent = seconds >= 60 ? (seconds / 60) + '分钟' : seconds + '秒'
            c[4].childNodes[1].textContent = dataItem.gain.gold
            c[5].childNodes[1].textContent = dataItem.gain.point
            c[6].childNodes[1].textContent = $.e.formatToken(dataItem.token)
            c[7].childNodes[1].textContent = dataItem.kit
            c[8].childNodes[1].textContent = dataItem.model
            c[9].childNodes[1].textContent = dataItem.score
        }

        if (command[0] === 'model') {
            const len = $.data.model.length
            let next

            if (command[1] === 'left') {
                next = index - 1
                if (next < 0) next = len - 1
            } else {
                next = index + 1
                if (next === len) next = 0
            }

            $.data.modelIndex = next

            const modelEle = $.c.element[0].childNodes[1].childNodes[1]
            const modelData = $.data.model[next]

            let useCount = 0
            let totalToken = 0
            let totalGold = 0

            for (const key in $.data.item) {
                if ($.data.item[key].model === modelData.name) {
                    useCount++
                    totalToken += $.data.item[key].token || 0
                    totalGold += ($.data.item[key].pay && $.data.item[key].pay.gold) || 0
                }
            }

            const c = modelEle.childNodes
            c[7].textContent = String(next + 1)
            c[1].childNodes[1].textContent = modelData.name
            c[2].childNodes[1].textContent = modelData.desc
            c[3].childNodes[1].textContent = modelData.type
            c[4].childNodes[1].textContent = useCount
            c[5].childNodes[1].textContent = $.e.formatToken(totalToken)
            c[6].childNodes[1].textContent = totalGold
        }
    }

    // 刷新更新：保留当前卡片，浅 diff 更新 DOM 内容（跳过已完成 item），重算 model 统计和柱状图
    function change() {
        const $ = this
        const { model, item } = $.data

        function setIfChanged(el, val) {
            const s = String(val)
            if (el.textContent !== s) el.textContent = s
        }

        const itemEle = $.c.element[0].childNodes[0].childNodes[1]
        const itemKeyList = Object.keys(item)

        let itemIdx = $.data.itemIndex
        if (itemIdx === null || itemIdx >= itemKeyList.length) {
            itemIdx = 0
            $.data.itemIndex = 0
        }

        if (itemKeyList.length > 0) {
            const key = itemKeyList[itemIdx]
            const dataItem = item[key]
            const c = itemEle.childNodes

            setIfChanged(c[10], itemIdx + 1)
            setIfChanged(c[1].childNodes[1], key)
            setIfChanged(c[2].childNodes[1], dataItem.pay.gold)
            const seconds = dataItem.pay.minute * 60
            setIfChanged(c[3].childNodes[1], seconds >= 60 ? (seconds / 60) + '分钟' : seconds + '秒')
            setIfChanged(c[4].childNodes[1], dataItem.gain.gold)
            setIfChanged(c[5].childNodes[1], dataItem.gain.point)
            setIfChanged(c[6].childNodes[1], $.e.formatToken(dataItem.token))
            setIfChanged(c[7].childNodes[1], dataItem.kit)
            setIfChanged(c[8].childNodes[1], dataItem.model)
            setIfChanged(c[9].childNodes[1], dataItem.score)
        }

        const modelEle = $.c.element[0].childNodes[1].childNodes[1]
        let modelIdx = $.data.modelIndex
        if (modelIdx === null || modelIdx >= model.length) {
            modelIdx = 0
            $.data.modelIndex = 0
        }

        const modelData = model[modelIdx]

        let useCount = 0
        let totalToken = 0
        let totalGold = 0

        for (const k in item) {
            if (item[k].model === modelData.name) {
                useCount++
                totalToken += item[k].token || 0
                totalGold += (item[k].pay && item[k].pay.gold) || 0
            }
        }

        const mc = modelEle.childNodes
        setIfChanged(mc[7], modelIdx + 1)
        setIfChanged(mc[1].childNodes[1], modelData.name)
        setIfChanged(mc[2].childNodes[1], modelData.desc)
        setIfChanged(mc[3].childNodes[1], modelData.type)
        setIfChanged(mc[4].childNodes[1], useCount)
        setIfChanged(mc[5].childNodes[1], $.e.formatToken(totalToken))
        setIfChanged(mc[6].childNodes[1], totalGold)

        const userEle = $.c.element[0].childNodes[2]
        const userEleH = userEle.getBoundingClientRect().height

        const config = computeUserDataChart($)

        if (config.length === 0) return

        const h = Math.floor(userEleH / 100)

        for (let i = 0; i < config.length; i++) {
            userEle.childNodes[1].childNodes[0].childNodes[i].childNodes[0].style.height = config[i] * h + 'px'
        }
    }

    // 拉取最新数据：重新请求 user/item/model，完成后调用 change() 刷新视图
    function update() {
        const $ = this
        const { id, password } = $.receiveData.main()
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
            if (r.code === 200) {
                $.data.item = r.msg.item
                $.data.user = r.msg

                return $.e.ajaxGetModel()
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
        }).then(r => {
            $.data.model = r.msg

            $.m.change()
        }).catch(e => {
            if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                alert('用户信息异常，即将回退')

                $.parent.e.backSignIn($.parent, e, ['main'])
            } else {
                alert('网络异常，重试失败，即将回退')

                $.parent.m.remake($.parent, $.parent.m.render, userMsg[0], userMsg[1])
            }
        })
    }
}