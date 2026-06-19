export default function stageCompute() {
    const $ = this
    const compoent = {}
    const data = {
        page: '',
        now: null,
        data: null,
        setIntervalIdMap: {
            id1: null,
            id2: null
        }
    }

    $.loop($, [
        {
            key: 'render',
            fn: render.bind($)
        },
        {
            key: 'change',
            fn: change.bind($)
        },
        {
            key: 'animation',
            fn: animation.bind($)
        },
        {
            key: 'strAnimation',
            fn: strAnimation.bind($)
        }
    ])

    function stageComputeView($) {
        const stageComputeView = document.createElement('ul')
        stageComputeView.classList.add('stage-compute-view')

        const li = document.createElement('li')
        const ul = document.createElement('ul')

        ul.classList.add('data-list')

        li.style.display = 'none'

        for (let i = 0; i < 6; i++) {
            const li = document.createElement('li')
            const span = document.createElement('span')
            let target = ''

            switch (i) {
                case 0:
                    target = '耗时：'
                    break

                case 1:
                    target = '金币消耗：'
                    break

                case 2:
                    target = 'token：'
                    break

                case 3:
                    target = '金币：'
                    break

                case 4:
                    target = '技能点：'
                    break

                case 5:
                    target = '评分：'
                    break
            }

            const text = document.createTextNode(target)
            span.appendChild(text)
            li.appendChild(span)
            ul.appendChild(li)
        }

        li.appendChild(ul)

        const title = document.createElement('li')
        title.textContent = '欢迎进入工作台...'
        title.classList.add('stage-compute-view-title')

        stageComputeView.appendChild(li)
        stageComputeView.appendChild(title)

        return stageComputeView
    }

    compoent.element = [stageComputeView]
    compoent.key = 'stageCompute'
    compoent.data = data
    compoent.lifeCycleTree = {
        mounted($) {
            const element = $.c.element[0]
            const ROW_H = 14
            const PADDING_H = 20
            const EST_USED = 100

            const n = Math.max(0, Math.floor((element.clientHeight - PADDING_H - EST_USED) / ROW_H))

            for (let i = 0; i < n; i++) {
                const li = document.createElement('li')
                li.className = 'stage-compute-view-filler'
                li.style.cssText = `height:${ROW_H}px;line-height:${ROW_H}px;font-size:${ROW_H}px`
                element.appendChild(li)
            }
        },
        unmount($) {
            clearInterval($.data.setIntervalIdMap.id1)
            clearInterval($.data.setIntervalIdMap.id2)

            $.data.page = ''
            $.data.now = null
            $.data.data = null
            $.data.setIntervalIdMap.id1 = null
            $.data.setIntervalIdMap.id2 = null
        }
    }

    return compoent

    function render(data) {
        const { item } = data
        const keyList = Object.keys(item)
        let pageData = undefined

        for (let name of keyList) {
            if ($.data.page === name) {
                pageData = item[name]
                break
            }
        }

        $.data.now = pageData.status
        $.data.pageData = pageData

        $.m.animation()
        $.m.strAnimation()
    }

    function change(target) {
        const $ = this

        if ($.data.page === target) return

        $.data.page = target

        clearInterval($.data.setIntervalIdMap.id1)
        $.data.setIntervalIdMap.id1 = null
        clearInterval($.data.setIntervalIdMap.id2)
        $.data.setIntervalIdMap.id2 = null

        if ($.c.element[0].childNodes[0].style.display === 'none') {
            $.c.element[0].childNodes[0].style.display = 'block'
        }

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
                $.m.render(r.msg)
                $.c.element[0].childNodes[1].textContent = r.msg.kit
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
        }).catch(e => {
            if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                $.e.backSignIn($, e, ['main'])
            }
        })
    }

    function animation() {
        const $ = this
        const pageData = $.data.pageData
        const time = Date.now() - $.data.now
        const pace = pageData.pay.minute * 60 * 1000 / 100
        const percentage = Math.min(100, Math.floor(time / pace))

        const dataList = $.c.element[0].querySelector('.data-list')

        // 确保 value 文本节点存在
        for (let ele of dataList.children) {
            if (ele.childNodes.length < 2) {
                ele.appendChild(document.createTextNode(''))
            }
        }

        // 初始值设置
        if (percentage < 1) {
            for (let ele of dataList.children) {
                const targetStr = ele.childNodes[0].childNodes[0].nodeValue

                switch (targetStr) {
                    case '耗时：':
                        ele.childNodes[1].nodeValue = '0分钟'
                        break
                    case '金币消耗：':
                        ele.childNodes[1].nodeValue = '0'
                        break
                    case 'token：':
                        ele.childNodes[1].nodeValue = '0'
                        break
                    case '金币：':
                        ele.childNodes[1].nodeValue = '0'
                        break
                    case '技能点：':
                        ele.childNodes[1].nodeValue = '0'
                        break
                    case '评分：':
                        ele.childNodes[1].nodeValue = '0'
                        break
                }
            }
        }

        clearInterval($.data.setIntervalIdMap.id1)
        $.data.setIntervalIdMap.id1 = setInterval(() => {
            const time = Date.now() - $.data.now
            const percentage = Math.min(100, Math.floor(time / pace))
            const dataList = $.c.element[0].querySelector('.data-list')

            console.log(dataList, $.c.element[0])

            for (let ele of dataList.children) {
                const targetStr = ele.childNodes[0].childNodes[0].nodeValue

                switch (targetStr) {
                    case '耗时：':
                        ele.childNodes[1].nodeValue = Math.floor(pageData.pay.minute * 60 / 100 * percentage) + '分钟'
                        break

                    case '金币消耗：':
                        ele.childNodes[1].nodeValue = Math.floor(pageData.pay.gold / 100 * percentage)
                        break

                    case 'token：':
                        ele.childNodes[1].nodeValue = Math.floor(pageData.token / 100 * percentage / 1000) + 'k'
                        break

                    case '金币：':
                        ele.childNodes[1].nodeValue = Math.floor(pageData.gain.gold / 100 * percentage)
                        break

                    case '技能点：':
                        ele.childNodes[1].nodeValue = Math.floor(pageData.gain.point / 100 * percentage)
                        break

                    case '评分：':
                        ele.childNodes[1].nodeValue = Math.floor(pageData.score / 100 * percentage)
                        break
                }
            }

            if (time >= pageData.pay.minute * 60 * 1000 - 40) {
                clearInterval($.data.setIntervalIdMap.id1)
                $.data.setIntervalIdMap.id1 = null
                clearInterval($.data.setIntervalIdMap.id2)
                $.data.setIntervalIdMap.id2 = null

                $.data.page = ''
                $.data.now = null
                $.data.data = null
                $.data.pageData = undefined

                $.c.element[0].childNodes[0].style.display = 'none'
                $.c.element[0].childNodes[1].textContent = '欢迎进入工作台...'

                const fillers = $.c.element[0].querySelectorAll('.stage-compute-view-filler')
                for (let f of fillers) {
                    f.textContent = ''
                }
            }
        }, pace)
    }

    function strAnimation() {
        const $ = this
        const lines = [
            "function formatToken(num) {",
            "const units = ['','k','m','G','T']",
            "while (num >= 1000) { num /= 1000; i++ }",
            "return num.toFixed(1) + units[i]",
            "const alphabet = ['a','b','c','d','e','f','g','h',...]",
            "alphabet[Math.floor(Math.random() * 26)]",
            "animation.textContent = '|'",
            "target = '耗时：'",
            "target = '金币消耗：'",
            "target = 'token：'",
            "target = '技能点：'",
            "title.textContent = '欢迎进入工作台...'",
            "if (r.code === 200) { return r.msg }",
            "confirm('网络异常，是否重试？')",
            "reject('network_timeout')",
            "str += Math.floor(Math.random() * 10)",
            "result.msg = 'success'",
            "name.length > 4 ? name.slice(0,4)+'...' : name",
            "if (goldMultiplier > 3) { level = '高' }",
            "p.then(r => $.m.render(r.msg))",
            "$.e.backSignIn($, e, ['main'])",
            "for (let i = 0; i < n; i++) {",
            "clearInterval($.data.setIntervalId.id1)",
            "const ROW_H = 14",
            "const PADDING_H = 20",
            "element.clientHeight - PADDING_H - EST_USED",
            "span.appendChild(text)",
            "li.appendChild(span)",
            "$.data.now = pageData.status",
            "Math.max(0, Math.floor(x / ROW_H))"
        ]
        let offset = 0

        clearInterval($.data.setIntervalIdMap.id2)
        $.data.setIntervalIdMap.id2 = setInterval(() => {
            const list = $.c.element[0].querySelectorAll('.stage-compute-view-filler')
            for (let i = 0; i < list.length; i++) {
                list[i].textContent = lines[(offset + i) % lines.length]
            }
            offset++
        }, 200)
    }
}