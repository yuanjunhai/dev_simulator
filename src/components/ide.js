export default function ide() {
    const $ = this
    const component = {}
    const data = {
        item: null,
        kit: null,
        search: 0,
        animation: {},
        animationCount: 0,
        taskList: [],
        animationId: null
    }

    $.loop($, [
        {
            key: 'startAnimation',
            fn: startAnimation.bind($)
        },
        {
            key: 'animation',
            fn: animation
        },
        {
            key: 'render',
            fn: render.bind($)
        }
    ])

    function init() {
        const $ = this
        const div = document.createElement('div')

        div.classList.add('stage-compute-view', 'stage-ide')

        // 开启数字动画
        const canvas = document.createElement('canvas')
        canvas.textContent = '你的浏览器不支持 canvas 功能，请升级到最新版本浏览器。'

        // 计算canvas的宽和高=
        let canvasWidth = null
        let canvasHeight = null
        let innerWidth = window.innerWidth
        const innerHeight = window.innerHeight

        // 剪掉固定的padding的30px
        innerWidth -= 30

        // 计算宽度
        const rightW = $._views.main.component.element[0].offsetWidth
        const leftW = $._views.main.component.element[1].childNodes[1].offsetWidth
        canvasWidth = innerWidth - rightW - leftW

        // 计算高度
        const topH = document.getElementsByTagName('header')[0].offsetHeight
        const nvaH = $._views.main.component.element[1].childNodes[0]
        const bottomH = document.getElementsByTagName('footer')[0].offsetHeight

        canvasHeight = innerHeight - topH - bottomH - nvaH.offsetHeight - 20 // 20为padding的值

        canvas.style.width = canvasWidth + 'px'
        canvas.style.height = canvasHeight + 'px'
        canvas.width = canvasWidth
        canvas.height = canvasHeight

        const taskBox = document.createElement('div')
        const taskList = document.createElement('ul')
        const next = document.createElement('button')
        const prev = document.createElement('button')

        taskBox.classList.add('task-box')
        next.classList.add('ide-next')
        prev.classList.add('ide-prev')

        // kit展示
        for (let i = 0; i < 6; i++) {
            const li = document.createElement('li')

            let str = ''

            switch (i) {
                case 0:
                    str = '工具：'
                    break

                case 1:
                    str = '介绍：'
                    break

                case 2:
                    str = '类型：'
                    break

                case 3:
                    str = '消耗金币：'
                    break

                case 4:
                    str = '使用次数：'
                    break

                case 5:
                    str = '总金币消耗：'
                    break
            }

            const text1 = document.createTextNode(str)
            const text2 = document.createTextNode('')

            li.append(text1, text2)

            taskList.appendChild(li)
        }

        // 翻页按钮
        const nextText = document.createTextNode('下一页')
        next.appendChild(nextText)

        const prevText = document.createTextNode('上一页')
        prev.appendChild(prevText)

        next.addEventListener('click', () => {
            const $ = this
            $.data.search = ($.data.search + 1) % $.data.kit.length
            $.m.render()
        })

        prev.addEventListener('click', () => {
            const $ = this
            const kitLen = $.data.kit.length
            $.data.search = ($.data.search - 1 + kitLen) % kitLen
            $.m.render()
        })

        div.appendChild(canvas)
        div.appendChild(taskBox)
        taskBox.appendChild(taskList)
        taskBox.appendChild(next)
        taskBox.appendChild(prev)

        return div
    }

    component.key = 'ide'
    component.element = [init]
    component.data = data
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

                    return $.e.ajaxGetKit()
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(r => {
                $.data.kit = r.msg

                $.m.render()
            }).catch(e => {
                if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                    alert('用户信息异常，即将回退')

                    $.parent.e.backSignIn($.parent, e, ['main'])
                } else {
                    alert('网络异常，重试失败，即将回退')

                    $.parent.m.remake($.parent, $.parent.m.render, userMsg[0], userMsg[1])
                }
            })

            $.m.startAnimation()
        },
        unmount($) {
            cancelAnimationFrame($.data.animationId)
            $.data = {
                user: null,
                kit: null,
                search: 0,
                animation: {},
                animationCount: 0,
                taskList: [],
                animationId: null
            }
        }
    }

    return component

    function startAnimation() {
        const $ = this
        const canvas = $._views.main.component.element[1].childNodes[2].childNodes[0]
        const ctx = canvas.getContext('2d')

        $.data.ctx = ctx
        $.data.canvasWidth = canvas.width
        $.data.canvasHeight = canvas.height

        const canvasWidth = canvas.width
        const canvasHeight = canvas.height

        const w = Math.floor(canvasWidth / 16)
        const h = Math.floor(canvasHeight / 14)

        $.data.w = w
        $.data.h = h

        if (canvasWidth % 16 !== 0 && canvasWidth % 16 > 1) {
            $.data.wRemain = (canvasWidth % 16) / (w - 2)
        } else {
            $.data.wRemain = null
        }

        if (canvasHeight % 14 !== 0 && canvasHeight % 14 > 1) {
            $.data.hRemain = (canvasHeight % 14) / (h - 2)
        } else {
            $.data.hRemain = null
        }

        $.m.animation($)
    }

    function animation($) {
        const { ctx, w, h, wRemain, hRemain, canvasWidth, canvasHeight } = $.data

        if (Object.keys($.data.animation).length === 0) {
            for (let i = 0; i < w; i++) {
                $.data.animation[i] = createNumber(h)
            }
        }

        const gap = 2
        const fontSize = 12

        let index = 0

        if ($.data.animationCount > 0) {
            index = $.data.animationCount
            $.data.animationCount += 1
        } else {
            $.data.animationCount += 1
        }

        ctx.clearRect(0, 0, canvasWidth, canvasHeight)

        for (let i = h - 1; i >= 0; i--) {
            const strList = []
            const keyList = Object.keys($.data.animation)

            for (let key of keyList) {
                const str = $.data.animation[key]
                const strMax = str.length - 1 - index

                if (i === h - 1) {
                    strList.push(str[strMax])
                } else {
                    strList.push(str[strMax - (h - 1 - i)])
                }
            }

            for (let j = 0; j < w; j++) {
                ctx.font = `${fontSize}px serif`
                const opacity = Math.abs(i / h - 1)
                ctx.fillStyle = '#2ef379ff'
                ctx.globalAlpha = opacity
                ctx.fillText(strList[j], j * ((fontSize + (gap * 2)) + wRemain), i * 14 + hRemain + 2)

                ctx.save()
            }
        }

        let canPass = false

        if (index === (h - 1)) canPass = true

        if (canPass) {
            $.data.animationCount = 0
        }

        $.data.animationId = requestAnimationFrame(() => {
            if ($.m) {
                $.m.animation($)
            }
        })

        function createNumber(canvasH) {
            const MAX = canvasH * 2
            let str = ''

            for (let i = 0; i < MAX; i++) {
                str += Math.floor(Math.random() * 10).toString()
            }

            return str
        }
    }

    function render() {
        const $ = this
        const kitList = $.data.kit
        const items = $.data.item
        const page = $.data.search || 0

        if (!kitList || kitList.length === 0) return

        const kit = kitList[page]
        const liList = $._views.main.component.element[1].childNodes[2].childNodes[1].childNodes[0].childNodes

        let usageCount = 0
        let totalGold = 0

        if (items) {
            const itemKeys = Object.keys(items)
            for (const key of itemKeys) {
                const taskItem = items[key]
                if (taskItem.kit === kit.name) {
                    usageCount++
                    totalGold += taskItem.pay.gold
                }
            }
        }

        liList[0].childNodes[1].textContent = kit.name
        liList[1].childNodes[1].textContent = kit.desc
        liList[2].childNodes[1].textContent = kit.type
        liList[3].childNodes[1].textContent = kit.gold
        liList[4].childNodes[1].textContent = usageCount
        liList[5].childNodes[1].textContent = totalGold
    }
}