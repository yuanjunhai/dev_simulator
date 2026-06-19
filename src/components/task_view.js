export default function taskView() {
    const $ = this
    const component = {}
    const data = {
        item: null,
        user: null,
        update: false
    }

    $.loop($, [
        {
            key: 'render',
            fn: render.bind($)
        },
        {
            key: 'update',
            fn: update.bind($)
        }
    ])

    function taskView() {
        const $ = this
        const div = document.createElement('div')
        const list = document.createElement('ul')
        const reset = document.createElement('div')
        const resetBtn = document.createElement('button')

        div.classList.add('stage-compute-view', 'task-view')
        list.classList.add('task-view-list')
        reset.classList.add('task-view-reset')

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

        div.appendChild(list)
        div.appendChild(reset)

        return div
    }

    component.key = 'taskView'
    component.data = data
    component.element = [taskView]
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

                    $.m.render()
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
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
            $.data.user = null
        }
    }

    return component

    function render() {
        const $ = this
        const rootDiv = $.c.element[0]
        const listUl = rootDiv.childNodes[0]

        listUl.innerHTML = ''

        const { item } = $.data

        if (!item || Object.keys(item).length === 0) {
            const emptyLi = document.createElement('li')
            emptyLi.textContent = '暂无项目'
            emptyLi.classList.add('empty-list')
            rootUl.appendChild(emptyLi)
            return
        }

        const keyList = Object.keys(item)

        for (let key of keyList) {
            const itemData = item[key]
            const li = document.createElement('li')
            const ul = document.createElement('ul')

            const liTitle = document.createElement('li')
            const liTaskName = document.createElement('li')
            const liIntroduction = document.createElement('li')
            const liStatus = document.createElement('li')
            const liPayGold = document.createElement('li')
            const liPayTime = document.createElement('li')
            const liGainGold = document.createElement('li')
            const liGainPoint = document.createElement('li')
            const liToken = document.createElement('li')
            const liScore = document.createElement('li')

            liTitle.textContent = '项目：' + key
            liTaskName.textContent = '任务名：' + (itemData.taskName || '空')
            liIntroduction.textContent = '任务描述：' + (itemData.taskDesc || '空')
            liStatus.textContent = '状态：' + (itemData.status === 'end' ? '已完成' : '进行中')
            liPayGold.textContent = '消耗金币：' + (itemData.pay?.gold || 0)
            liPayTime.textContent = '耗时：' + (itemData.pay?.minute || 0) + ' 分钟'
            liGainGold.textContent = '收获金币：' + (itemData.gain?.gold || 0)
            liGainPoint.textContent = '收获点数：' + (itemData.gain?.point || 0)
            liToken.textContent = 'token：' + $.e.formatToken(itemData.token || 0)
            liScore.textContent = '评分：' + (itemData.score || 0)

            ul.appendChild(liTitle)
            ul.appendChild(liTaskName)
            ul.appendChild(liIntroduction)
            ul.appendChild(liStatus)
            ul.appendChild(liPayGold)
            ul.appendChild(liPayTime)
            ul.appendChild(liGainGold)
            ul.appendChild(liGainPoint)
            ul.appendChild(liToken)
            ul.appendChild(liScore)

            li.appendChild(ul)
            listUl.appendChild(li)
        }
    }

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

                $.m.render()
            }

            if (r.code === 400) {
                return Promise.reject(r.msg)
            }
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