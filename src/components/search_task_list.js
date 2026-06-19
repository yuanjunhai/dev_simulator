export default function searchTaskList() {
    const $ = this
    const component = {}
    const data = {
        name: '',
        searchTask: null
    }

    $.loop($, [
        {
            key: 'render',
            fn: render.bind($)
        },
        {
            key: 'setEle',
            fn: setEle
        },
        {
            key: 'nameDivMove',
            fn: nameDivMove
        },
        {
            key: 'escMethod',
            fn: escMethod.bind($)
        }
    ])

    function taskList($) {
        const taskListEle = document.createElement('ul')
        const nameDiv = document.createElement('div')
        const nameInput = document.createElement('input')

        taskListEle.classList.add('stage-compute-view')
        taskListEle.classList.add('search-task-list')
        nameDiv.classList.add('search-task-list-name')

        nameInput.type = 'text'
        nameInput.placeholder = '请输入任务名称'

        nameDiv.style.visibility = 'hidden'

        nameInput.addEventListener('input', e => {
            const $ = this

            $.data.name = e.target.value
        })

        nameInput.addEventListener('keyup', e => {
            const $ = this

            if (e.key === 'Enter') {
                if ($.data.name === '' || $.data.name === ' ') {
                    alert('项目名为空，按esc退出')
                    return
                }

                const userInfo = $.receiveData['main']()
                const userMsg = $.e.encrypt(userInfo.id, userInfo.password)
                let authToken = null

                const p = $.e.ajaxGetToken(userMsg[0], userMsg[1])

                p.then(r => {
                    if (r.code === 200) {
                        authToken = r.msg
                        return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
                    }

                    if (r.code === 400) {
                        return Promise.reject(r.msg)
                    }
                }).then(r => {
                    if (r.code === 200) {
                        const userMsgData = r.msg

                        return new Promise((resolve, reject) => {
                            const xhr = new XMLHttpRequest()

                            xhr.open('POST', `https://localhost:3000/api?type=user_msg_item&id=${userMsg[0]}&password=${userMsg[1]}&token=${authToken}`, true)
                            xhr.setRequestHeader('Content-type', 'application/json')

                            xhr.onload = () => {
                                if (xhr.status === 200) {
                                    const responseObj = JSON.parse(xhr.responseText)
                                    resolve(responseObj)
                                }

                                if (xhr.status === 400) {
                                    reject('network_timeout')
                                }
                            }

                            xhr.send(JSON.stringify({
                                name: $.data.name,
                                status: Date.now(),
                                model: userMsgData.model,
                                kit: userMsgData.kit,
                                item: $.data.searchTask
                            }))
                        })
                    }

                    if (r.code === 400) {
                        return Promise.reject(r.msg)
                    }
                }).then(r => {
                    if (r.code === 200) {
                        alert('项目添加成功')

                        $.parent.m.changeItem()

                        const element = $.c.element[0].childNodes[0]

                        $.data.searchTask = null

                        element.style.visibility = 'hidden'
                    }

                    if (r.code === 400) {
                        return Promise.reject(r.msg)
                    }
                }).catch(e => {
                    if (e === '重复添加项目' || e === 'goldMinError') {
                        if (e === '重复添加项目') alert(e + ',请更换项目名')
                        if (e === 'goldMinError') alert('金币不足')

                        return
                    }

                    if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                        alert('用户信息异常，即将回退')

                        $.parent.e.backSignIn($.parent, e, ['main'])
                    } else {
                        alert('网络异常，重试失败，即将回退')

                        $.parent.m.remake($.parent, $.parent.m.render, userMsg[0], userMsg[1])
                    }
                })
            }
        })

        nameDiv.appendChild(nameInput)
        taskListEle.appendChild(nameDiv)

        return taskListEle
    }

    component.data = data
    component.element = [taskList]
    component.key = 'searchTaskList'
    component.lifeCycleTree = {
        mounted($) {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', `https://localhost:3000/api?type=task_list`, true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网路异常，是否重试？')

                        if (isLoop) {
                            const p = $.e.loop('GET', `https://localhost:3000/api?type=task_list`)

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

                xhr.send()
            })

            p.then(r => {
                const $ = this

                render($, r.msg)
            })
        },
        unmount($) {
            $.data.name = ''
            $.data.searchTask = null
        }
    }

    return component

    function setEle(ele, data) {
        const taskCount = data.length
        let type = false

        if (ele.childNodes.length - 1 < taskCount) {
            type = 'add'
        } else if (ele.childNodes.length - 1 > taskCount) {
            type = 'min'
        }

        if (type === false) {
            for (let i = 1; i < ele.childNodes.length; i++) {
                ele.childNodes[i].style.display = ''
            }
            return
        }

        if (type === 'add') {
            for (let i = 1; i < ele.childNodes.length; i++) {
                ele.childNodes[i].style.display = ''
            }

            const max = taskCount - (ele.childNodes.length - 1)
            const fragment = document.createDocumentFragment()

            for (let i = 0; i < max; i++) {
                const li = document.createElement('li')
                const taskName = document.createElement('div')
                const taskDesc = document.createElement('div')
                const skillUl = document.createElement('ul')
                const attributeUl = document.createElement('ul')

                const skillHeaderLi = document.createElement('li')
                skillHeaderLi.textContent = '技能:'
                skillUl.appendChild(skillHeaderLi)

                for (let j = 0; j < 10; j++) {
                    const skillLi = document.createElement('li')
                    skillUl.appendChild(skillLi)
                }

                const attributeHeaderLi = document.createElement('li')
                attributeHeaderLi.textContent = '能力:'
                attributeUl.appendChild(attributeHeaderLi)

                for (let j = 0; j < 6; j++) {
                    const attrLi = document.createElement('li')
                    attributeUl.appendChild(attrLi)
                }

                skillUl.classList.add('search-task-list-skill')
                attributeUl.classList.add('search-task-list-attribute')

                li.appendChild(taskName)
                li.appendChild(taskDesc)
                li.appendChild(skillUl)
                li.appendChild(attributeUl)

                fragment.appendChild(li)
            }

            ele.appendChild(fragment)
            return
        }

        if (type === 'min') {
            for (let i = taskCount + 1; i < ele.childNodes.length; i++) {
                ele.childNodes[i].style.display = 'none'
            }
            return
        }
    }

    function render($, data) {
        const ele = $.c.element[0]

        $.m.setEle(ele, data)

        for (let [i, item] of data.entries()) {
            const li = ele.childNodes[i + 1]

            li.childNodes[0].textContent = item.taskName
            li.childNodes[1].textContent = item.taskDesc

            const skillUl = li.childNodes[2]
            const skillData = item.skill

            skillUl.childNodes[1].textContent = `前端框架：${skillData.frontend.framework}`
            skillUl.childNodes[2].textContent = `前端语言：${skillData.frontend.language}`
            skillUl.childNodes[3].textContent = `前端调试：${skillData.frontend.debug}`
            skillUl.childNodes[4].textContent = `后端框架：${skillData.backend.framework}`
            skillUl.childNodes[5].textContent = `后端语言：${skillData.backend.language}`
            skillUl.childNodes[6].textContent = `后端调试：${skillData.backend.debug}`
            skillUl.childNodes[7].textContent = `算法：${skillData.algorithm}`
            skillUl.childNodes[8].textContent = `工具：${skillData.tool}`
            skillUl.childNodes[9].textContent = `测试：${skillData.test}`
            skillUl.childNodes[10].textContent = `设计模式：${skillData.design}`

            const attributeUl = li.childNodes[3]
            const attributeData = item.attribute

            attributeUl.childNodes[1].textContent = `代码：${attributeData.code}`
            attributeUl.childNodes[2].textContent = `算法：${attributeData.algorithm}`
            attributeUl.childNodes[3].textContent = `设计：${attributeData.design}`
            attributeUl.childNodes[4].textContent = `低代码：${attributeData.lowLevel}`
            attributeUl.childNodes[5].textContent = `审核：${attributeData.review}`
            attributeUl.childNodes[6].textContent = `思维：${attributeData.thinking}`

            li.addEventListener('click', () => {
                if ($.data.searchTask !== null) return

                const isOver = confirm('是否确认选择任务？')

                if (isOver) {
                    $.data.searchTask = item

                    $.m.nameDivMove($)

                    document.addEventListener('keydown', $.m.escMethod)

                    const parentEle = $._views.main.component.element[1].childNodes[2].firstElementChild
                    parentEle.style.visibility = 'visible'
                } else {
                    $.data.searchTask = null
                }
            })
        }
    }

    // 将nameDiv定位至屏幕中间
    function nameDivMove($) {
        const target = $.c.element[0].childNodes[0]
        const parentEle = $._app
        const parentBoundingClientRect = parentEle.getBoundingClientRect()
        const parentH = parentBoundingClientRect.height
        const targetBoundingClientRect = target.getBoundingClientRect()
        const targetH = targetBoundingClientRect.height

        target.style.left = '0px'

        const y = Math.floor((parentH / 2 - targetH / 2) * 100) / 100

        target.style.top = y + 'px'
    }

    // 回退事件
    function escMethod(e) {
        const $ = this

        if (e.key === 'Escape') {
            const element = $.c.element[0].childNodes[0]

            $.data.searchTask = null

            element.style.visibility = 'hidden'
        }
    }
}