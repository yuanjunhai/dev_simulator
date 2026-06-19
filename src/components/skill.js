export default function skill($) {
    const component = {}

    const data = {
        page: null,
        status: 'standingBy'
    }

    $.loop($, [
        {
            key: 'createCard',
            fn: createCard
        },
        {
            key: 'getAnimationConfig',
            fn: getAnimationConfig
        },
        {
            key: 'renderStar',
            fn: renderStar
        },
        {
            key: 'change',
            fn: change.bind($)
        },
        {
            key: 'getSvgConfig',
            fn: getSvgConfig
        },
        {
            key: 'renderSvg',
            fn: renderSvg
        },
        {
            key: 'diff',
            fn: diff
        },
        {
            key: 'render',
            fn: render
        },
        {
            key: 'ajaxSkill',
            fn: ajaxSkill
        },
        {
            key: 'renderSkill',
            fn: renderSkill
        }
    ])

    function skillList($) {
        const div = document.createElement('div')
        const title = document.createElement('ul')
        const skillButton = document.createElement('li')
        const attributeButton = document.createElement('li')
        const ul = document.createElement('ul')
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')

        div.classList.add('stage-compute-view', 'skill-list')
        title.classList.add('skill-list-title')

        skillButton.textContent = '技能'
        attributeButton.textContent = '能力'

        div.appendChild(title)
        title.appendChild(skillButton)
        title.appendChild(attributeButton)
        div.appendChild(ul)
        ul.appendChild(svg)

        skillButton.addEventListener('click', () => {
            const $ = this

            if ($.data.page === null) return

            if ($.data.page === 'skill') return

            $.parent.data.page = 'skill'

            $.m.change('skill')
        })

        attributeButton.addEventListener('click', () => {
            const $ = this

            if ($.data.page === null) return

            if ($.data.page === 'attribute') return

            $.parent.data.page = 'attribute'

            $.m.change('attribute')
        })

        return div
    }

    component.key = 'skill'
    component.data = data
    component.element = [skillList]
    component.lifeCycleTree = {
        mounted($) {
            const { id, password, type } = $.receiveData.main()
            const userMsg = $.e.encrypt(id, password)
            const tokenP = $.e.ajaxGetToken(userMsg[0], userMsg[1])

            $.data.page = type

            tokenP.then(r => {
                if (r.code === 200) {
                    if (type === 'skill') {
                        return $.e.ajaxUserSkill(userMsg[0], userMsg[1], r.msg)
                    }

                    if (type === 'attribute') {
                        return $.e.ajaxUserAttribute(userMsg[0], userMsg[1], r.msg)
                    }
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(r => {
                const $ = this

                if (r.code === 200) {
                    // 生成卡片
                    const cards = $.m.createCard(r.msg, type)

                    // 临时插入一个card作为参数基准(未插入文档的card无法读取宽高)
                    $.c.element[0].childNodes[1].appendChild(cards[0])

                    for (let card of cards) {
                        card.children[0].addEventListener('click', e => {
                            const $ = this

                            if ($.data.status !== 'standingBy') {
                                return
                            }

                            $.data.status = 'pedding'

                            setTimeout(() => {
                                const $ = this

                                const target = e.target.parentElement.childNodes[1].nodeValue

                                const { id, password } = $.receiveData.main()

                                const userMsg = $.e.encrypt(id, password)

                                const p = $.e.ajaxGetToken(userMsg[0], userMsg[1])

                                p.then(r => {
                                    if (r.code === 200) {
                                        const p = $.m.ajaxSkill({
                                            type: 'min',
                                            page: $.data.page,
                                            userMsg,
                                            token: r.msg,
                                            loop: $.e.loop,
                                            target
                                        })

                                        return p
                                    }

                                    if (r.code === 400) {
                                        return Promise.reject(r.msg)
                                    }
                                }).then(r => {
                                    if (r.code === 200) {
                                        $.m.renderSkill(e.target.parentElement, r.msg)

                                        $.parent.m.change(['gold', 'point'])

                                        $.data.status = 'standingBy'
                                    }

                                    if (r.code === 400) {
                                        return Promise.reject(r.msg)
                                    }
                                }).catch(e => {
                                    if (e === 'maxError' || e === 'minError' || e === 'valueError') {
                                        let str = ''

                                        if (e === 'maxError') {
                                            str = '已满级，无法加点'
                                        }

                                        if (e === 'minError') {
                                            str = '已最低级，无法返还'
                                        }

                                        if (e === 'valueError') {
                                            str = '数据异常,拒绝响应'
                                        }

                                        alert(str)

                                        $.data.status = 'standingBy'
                                        return
                                    }

                                    if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                                        alert('用户信息异常，即将回退')

                                        $.parent.e.backSignIn($.parent, e, ['main'])
                                    } else {
                                        alert('网络异常，重试失败，即将回退')

                                        $.parent.m.remake($.parent, $.parent.m.render, userMsg[0], userMsg[1])

                                        $.data.status = 'standingBy'
                                    }
                                })
                            }, 100)
                        })

                        card.children[1].addEventListener('click', e => {
                            const $ = this

                            if ($.data.status !== 'standingBy') {
                                return
                            }

                            $.data.status = 'pedding'

                            setTimeout(() => {
                                const $ = this

                                const target = e.target.parentElement.childNodes[1].nodeValue

                                const { id, password } = $.receiveData.main()

                                const userMsg = $.e.encrypt(id, password)

                                const p = $.e.ajaxGetToken(userMsg[0], userMsg[1])

                                p.then(r => {
                                    if (r.code === 200) {
                                        const p = $.m.ajaxSkill({
                                            type: 'add',
                                            page: $.data.page,
                                            userMsg,
                                            token: r.msg,
                                            loop: $.e.loop,
                                            target
                                        })

                                        return p
                                    }

                                    if (r.code === 400) {
                                        return Promise.reject(r.msg)
                                    }
                                }).then(r => {
                                    if (r.code === 200) {
                                        $.m.renderSkill(e.target.parentElement, r.msg)

                                        $.parent.m.change(['gold', 'point'])

                                        $.data.status = 'standingBy'
                                    }

                                    if (r.code === 400) {
                                        return Promise.reject(r.msg)
                                    }
                                }).catch(e => {
                                    if (e === 'maxError' || e === 'valueError' || e === 'goldMinError' || e === 'pointMinError') {
                                        let str = ''

                                        if (e === 'maxError') {
                                            str = '已满级，无法加点'
                                        }

                                        if (e === 'valueError') {
                                            str = '数据异常,拒绝响应'
                                        }

                                        if (e === 'goldMinError') {
                                            str = '金币不足'
                                        }

                                        if (e === 'pointMinError') {
                                            str = '技能点不足'
                                        }

                                        alert(str)

                                        $.data.status = 'standingBy'

                                        return
                                    }

                                    if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                                        alert('用户信息异常，即将回退')

                                        $.parent.e.backSignIn($.parent, e, ['main'])
                                    } else {
                                        alert('网络异常，重试失败，即将回退')

                                        $.parent.m.remake($.parent, $.parent.m.render, userMsg[0], userMsg[1])

                                        $.data.status = 'standingBy'
                                    }
                                })
                            }, 100)
                        })
                    }

                    // 计算动画参数
                    const config = $.m.getAnimationConfig($, type, cards[0])

                    // 设置动画
                    $.m.renderStar($, config, cards, type)

                    // 计算svg
                    const svgConfig = $.m.getSvgConfig($, config, cards)

                    // 渲染svg
                    $.m.renderSvg($, svgConfig, type)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).catch(e => {
                const $ = this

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
            $.data.page = null
            $.data.status = 'standingBy'
        }
    }

    return component

    // 动画计算
    function getAnimationConfig($, type, card) {
        const element = $.c.element[0].childNodes[1]
        const offset = element.getBoundingClientRect()
        const result = []
        const map = new Map()

        // 切分element
        const x = Math.floor(offset.width / (card.offsetWidth + 20))
        const y = Math.floor(offset.height / (card.offsetHeight + 20))
        const max = x * y

        let count = null

        if (type === 'skill') {
            count = 10
        }

        if (type === 'attribute') {
            count = 6
        }

        // 配置坐标
        for (let i = 0; i < count; i++) {
            if (i === 0) {
                const index = Math.floor(Math.random() * (max - 1) + 1)
                const config = compute(x, y, index, card)

                map.set(index, config)

                result.push(config)

                continue
            }

            let index = Math.floor(Math.random() * (max - 1) + 1)

            if (map.get(index) !== undefined) {
                index = changeIndex(max, map, x, y, index)
            }

            const config = compute(x, y, index, card)

            map.set(index, config)

            result.push(config)

            if (type === 'attribute' && i === 5) {
                for (let i = 0; i < 4; i++) {
                    let index = Math.floor(Math.random() * (max - 1) + 1)

                    if (map.get(index) !== undefined) {
                        index = changeIndex(max, map, x, y, index)
                    }

                    const config = compute(x, y, index, card)

                    map.set(index, config)

                    result.push(config)
                }
            }
        }

        return result

        function compute(x, y, index, card) {
            const cardW = card.offsetWidth + 20
            const cardH = card.offsetHeight + 20

            const result = {
                index,
                x: null,
                y: null
            }

            if (index <= x) {
                result.y = 0

                if (index === 1) {
                    result.x = 0
                } else {
                    for (let w = 1; w <= x; w++) {
                        if (index === w) {
                            result.x = cardW * (w - 1)

                            break
                        }
                    }
                }
            } else {
                for (let h = 1; h <= y; h++) {
                    const lineMax = h * x
                    const lineStart = lineMax - (x - 1)

                    if (lineStart === index || lineMax === index) {
                        if (lineStart === index) {
                            result.x = 0

                            result.y = cardH * (h - 1)
                        }

                        if (lineMax === index) {
                            result.x = cardW * (x - 1)

                            result.y = cardH * (h - 1)
                        }

                        break
                    }

                    if (lineStart < index && index < lineMax) {
                        result.x = cardW * (index - lineStart)
                        result.y = cardH * (h - 1)
                        break
                    }
                }
            }

            return result
        }

        function changeIndex(max, map, x, y, index) {
            let result = null

            const h = Math.floor(Math.random() * (y + 1) + 1)
            const start = h * x - (x - 1)

            for (let w = 0; w < x; w++) {
                if (map.get(start + w) === undefined) {
                    result = start + w

                    break
                }
            }

            if (result === null) {
                for (let i = 1; i <= max; i++) {
                    if (map.get(i) === undefined) {
                        result = i
                    }
                }
            }

            return result
        }
    }

    // 生成卡片
    function createCard(data, type) {
        const keyList = Object.keys(data)
        const result = []

        if (type === 'skill') {
            for (let key of keyList) {
                let str = null

                if (key === 'frontend') str = '前端'

                if (key === 'backend') str = '后端'

                if (str !== null) {
                    const item = data[key]
                    const keyList = Object.keys(item)

                    for (let key of keyList) {
                        const li = document.createElement('li')
                        const leftSpan = document.createElement('span')
                        const rightSpan = document.createElement('span')
                        const count = document.createElement('div')
                        let content = str

                        li.classList.add('skill-card')

                        leftSpan.textContent = '⬅️'
                        rightSpan.textContent = '➡️'

                        count.textContent = item[key]

                        switch (key) {
                            case 'framework':
                                content += '框架'
                                break

                            case 'language':
                                content += '语言'
                                break

                            case 'debug':
                                content += '调试'
                                break
                        }

                        li.appendChild(leftSpan)
                        li.appendChild(document.createTextNode(content))
                        li.appendChild(rightSpan)
                        li.appendChild(count)

                        result.push(li)
                    }
                } else {
                    const li = document.createElement('li')
                    const leftSpan = document.createElement('span')
                    const rightSpan = document.createElement('span')
                    const count = document.createElement('div')

                    li.classList.add('skill-card')

                    leftSpan.textContent = '⬅️'
                    rightSpan.textContent = '➡️'

                    count.textContent = data[key]

                    switch (key) {
                        case 'algorithm':
                            str = '算法'
                            break

                        case 'tool':
                            str = '工具'
                            break

                        case 'test':
                            str = '测试'
                            break

                        case 'design':
                            str = '设计'
                            break
                    }

                    li.appendChild(leftSpan)
                    li.appendChild(document.createTextNode(str))
                    li.appendChild(rightSpan)
                    li.appendChild(count)

                    result.push(li)
                }
            }
        }

        if (type === 'attribute') {
            for (let key of keyList) {
                const li = document.createElement('li')
                const leftSpan = document.createElement('span')
                const rightSpan = document.createElement('span')
                const count = document.createElement('div')

                li.classList.add('skill-card')

                leftSpan.textContent = '⬅️'
                rightSpan.textContent = '➡️'

                count.textContent = data[key]

                let str = null

                switch (key) {
                    case 'code':
                        str = '代码'
                        break
                    case 'algorithm':
                        str = '算法'
                        break
                    case 'design':
                        str = '设计'
                        break
                    case 'lowLevel':
                        str = '基础'
                        break
                    case 'review':
                        str = '审核'
                        break
                    case 'thinking':
                        str = '思考'
                        break
                }

                li.appendChild(leftSpan)
                li.appendChild(document.createTextNode(str))
                li.appendChild(rightSpan)
                li.appendChild(count)

                result.push(li)
            }

            for (let i = 0; i < 4; i++) {
                const li = document.createElement('li')
                const leftSpan = document.createElement('span')
                const rightSpan = document.createElement('span')
                const count = document.createElement('div')

                li.classList.add('skill-card')

                leftSpan.textContent = '⬅️'
                rightSpan.textContent = '➡️'

                        count.textContent = '0'

                li.appendChild(leftSpan)
                li.appendChild(document.createTextNode(''))
                li.appendChild(rightSpan)
                li.appendChild(count)

                result.push(li)
            }
        }

        return result
    }

    // 计算svg
    function getSvgConfig($, config, cards) {
        const result = []
        const point = []

        const x = Math.floor(cards[0].offsetWidth / 2)
        const y = Math.floor(cards[1].offsetHeight / 2)

        const ul = $.c.element[0].childNodes[1]

        point.push(Math.floor(ul.offsetWidth / 2), Math.floor(ul.offsetHeight / 2))

        result.push(point)

        for (let position of config) {
            const cardPointX = position.x + x
            const cardPointY = position.y + y

            result.push({ x: cardPointX, y: cardPointY })
        }

        return result
    }

    // 渲染svg
    function renderSvg($, config, type) {
        const svg = $.c.element[0].childNodes[1].childNodes[0]
        const point = config[0]
        const fragment = document.createDocumentFragment()

        config.shift()

        for (let [i, data] of config.entries()) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')

            line.classList.add('skill-line')
            line.setAttribute('x1', point[0])
            line.setAttribute('y1', point[1])
            line.setAttribute('x2', data.x)
            line.setAttribute('y2', data.y)

            if (type === 'attribute' && i > 5) {
                line.style.visibility = 'hidden'
            }

            fragment.appendChild(line)
        }

        svg.appendChild(fragment)
    }

    // 渲染星图
    function renderStar($, config, cards, type) {
        const element = $.c.element[0].childNodes[1]
        const fragment = document.createDocumentFragment()

        for (let [i, card] of cards.entries()) {
            card.style.left = config[i].x.toString() + 'px'
            card.style.top = config[i].y.toString() + 'px'

            if (i === 0) continue

            if (type === 'attribute' && i >= 6) {
                card.style.visibility = 'hidden'
            }

            fragment.appendChild(card)
        }

        element.appendChild(fragment)
    }

    // 切换页面
    function change(type) {
        const $ = this
        const { id, password } = $.receiveData.main()
        const userMsg = $.e.encrypt(id, password)
        const p = $.e.ajaxGetToken(userMsg[0], userMsg[1])

        $.data.page = type

        p.then(r => {
            if (r.code === 200) {
                if (type === 'skill') {
                    return $.e.ajaxUserSkill(userMsg[0], userMsg[1], r.msg)
                }

                if (type === 'attribute') {
                    return $.e.ajaxUserAttribute(userMsg[0], userMsg[1], r.msg)
                }
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
        }).then(r => {
            if (r.code === 200) {
                const renderConfig = $.m.diff($, r.msg, type)

                $.m.render(renderConfig, type)
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
        }).catch(e => {
            if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                alert('数据异常，即将回退')

                $.parent.e.backSignIn($.parent, e, ['main'])
            } else {
                alert('数据异常，尝试重制')

                $.parent.m.remake($.parent, $.parent.m.render, userMsg[0], userMsg[1])
            }
        })
    }

    // 差异寻找
    function diff($, data) {
        const parent = $.c.element[0].childNodes[1]
        const result = {
            cardConfig: null,
            cards: null,
            svgs: null
        }

        // 收集cards
        result.cards = []

        for (let i = 0; i < parent.childNodes.length; i++) {
            if (i === 0) continue

            result.cards.push(parent.childNodes[i])
        }

        // 收集svg
        result.svgs = []

        for (let i = 0; i < parent.childNodes[0].childNodes.length; i++) {
            result.svgs.push(parent.childNodes[0].childNodes[i])
        }

        // 数据收集
        result.cardConfig = data

        return result
    }

    // 切换页面更新
    function render(config, type) {
        const { svgs, cards, cardConfig } = config

        const keyList = Object.keys(cardConfig)

        if (type === 'skill') {
            let keyList = undefined
            let index = 0

            keyList = Object.keys(cardConfig.frontend)

            for (let key of keyList) {
                const card = cards[index]
                const val = cardConfig.frontend[key]

                let str = undefined

                switch (key) {
                    case 'framework':
                        str = '前端框架'
                        break

                    case 'language':
                        str = '前端语言'
                        break

                    case 'debug':
                        str = '前端调试'
                        break
                }

                card.style.visibility = 'visible'
                card.childNodes[1].nodeValue = str
                card.childNodes[3].childNodes[0].nodeValue = val

                index += 1
            }

            keyList = Object.keys(cardConfig.backend)

            for (let key of keyList) {
                const card = cards[index]
                const val = cardConfig.backend[key]

                let str = undefined

                switch (key) {
                    case 'framework':
                        str = '后端框架'
                        break

                    case 'language':
                        str = '后端语言'
                        break

                    case 'debug':
                        str = '后端调试'
                        break
                }

                card.style.visibility = 'visible'
                card.childNodes[1].nodeValue = str
                card.childNodes[3].childNodes[0].nodeValue = val

                index += 1
            }

            delete cardConfig.frontend
            delete cardConfig.backend

            keyList = Object.keys(cardConfig)

            for (let i = 6; i < 10; i++) {
                const card = cards[i]

                const key = keyList[i - 6]

                const val = cardConfig[key]

                let str = undefined

                switch (key) {
                    case 'algorithm':
                        str = '算法'
                        break

                    case 'tool':
                        str = '工具'
                        break

                    case 'test':
                        str = '测试'
                        break

                    case 'design':
                        str = '设计'
                        break
                }

                card.style.visibility = 'visible'
                card.childNodes[1].nodeValue = str
                card.childNodes[3].childNodes[0].nodeValue = val
            }
        }

        if (type === 'attribute') {
            for (let [i, key] of keyList.entries()) {
                const card = cards[i]
                const val = cardConfig[key]

                let str = undefined

                switch (key) {
                    case 'code':
                        str = '代码'
                        break
                    case 'algorithm':
                        str = '算法'
                        break
                    case 'design':
                        str = '设计'
                        break
                    case 'lowLevel':
                        str = '基础'
                        break
                    case 'review':
                        str = '审核'
                        break
                    case 'thinking':
                        str = '思考'
                        break
                }

                card.style.visibility = 'visible'
                card.childNodes[1].nodeValue = str
                card.childNodes[3].textContent = val
            }

            for (let i = 6; i < 10; i++) {
                const card = cards[i]

                card.style.visibility = 'hidden'
            }
        }

        for (let [i, line] of svgs.entries()) {
            if (type === 'skill') {
                line.style.visibility = 'visible'
            }

            if (type === 'attribute') {
                if (i >= 6) {
                    line.style.visibility = 'hidden'
                } else {
                    line.style.visibility = 'visible'
                }
            }
        }
    }

    // 点数获取(attribute通用)
    function ajaxSkill(config) {
        const { type, page, userMsg, token, loop, target } = config

        const newTarget = parseTarget(target, page)

        const p = new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest()

            const data = {
                target: newTarget,
                value: 1
            }

            const url = `https://localhost:3000/api?type=${page + '_points'}&mode=${type}&id=${userMsg[0]}&password=${userMsg[1]}&token=${token}`

            xhr.open('POST', url, type)

            xhr.setRequestHeader('Content-type', 'application/json')

            xhr.onload = () => {
                if (xhr.status === 200) {
                    const responseObj = JSON.parse(xhr.responseText)

                    resolve(responseObj)
                }

                if (xhr.status === 400) {
                    const isLoop = confirm('网络异常，是否重试？')

                    if (isLoop) {
                        const p = loop('POST', url, data)

                        p.then(r => {
                            resolve(r)
                        }, e => {
                            reject(e)
                        })
                    } else {
                        reject('network_timeout')
                    }
                }
            }

            xhr.send(JSON.stringify(data))
        })

        return p

        function parseTarget(tar, page) {
            let result = undefined

            if (page === 'skill') {
                const map = new Map([
                    ['前端框架', 'frontend-framework'],
                    ['前端语言', 'frontend-language'],
                    ['前端调试', 'frontend-debug'],
                    ['后端框架', 'backend-framework'],
                    ['后端语言', 'backend-language'],
                    ['后端调试', 'backend-debug'],
                    ['算法', 'algorithm'],
                    ['工具', 'tool'],
                    ['测试', 'test'],
                    ['设计', 'design']
                ])

                result = map.get(tar)
            }

            if (page === 'attribute') {
                const map = new Map([
                    ['代码', 'code'],
                    ['算法', 'algorithm'],
                    ['设计', 'design'],
                    ['基础', 'lowLevel'],
                    ['审核', 'review'],
                    ['思考', 'thinking']
                ])

                result = map.get(tar)
            }

            return result
        }
    }

    // 点数更新(attribute通用)
    function renderSkill(ele, data) {
        ele.childNodes[3].childNodes[0].nodeValue = data
    }
}