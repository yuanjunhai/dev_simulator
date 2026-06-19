export default function model() {
    const $ = this
    const component = {}
    const data = {
        type: 'model',
        search: ''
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
            key: 'search',
            fn: search.bind($)
        },
        {
            key: 'change',
            fn: change.bind($)
        },
        {
            key: 'loopMode',
            fn: loopMode.bind($)
        }
    ])

    function page($) {
        const page = document.createElement('div')
        page.classList.add('stage-compute-view', 'model-config')

        // 选择栏
        const searchList = document.createElement('ul')
        const modelLi = document.createElement('li')
        const kitLi = document.createElement('li')

        searchList.classList.add('search-list')

        modelLi.textContent = '模型'
        kitLi.textContent = '工具'

        modelLi.addEventListener('click', $.m.loopMode)
        kitLi.addEventListener('click', $.m.loopMode)

        searchList.appendChild(modelLi)
        searchList.appendChild(kitLi)
        page.appendChild(searchList)

        // 菜单栏
        const ul = document.createElement('ul')
        ul.classList.add('item')

        page.appendChild(ul)

        return page
    }

    component.key = 'modelConfig'
    component.element = [page]
    component.data = data
    component.lifeCycleTree = {
        mounted($) {
            const { id, password } = $.receiveData.main()
            const userMsg = $.e.encrypt(id, password)

            $.e.ajaxGetModel().then(r => {
                if (r.code === 200) {
                    $.m.render(r.msg)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(() => {
                return $.e.ajaxGetToken(userMsg[0], userMsg[1])
            }).then(r => {
                if (r.code === 200) {
                    return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(r => {
                if (r.code === 200) {
                    const $ = this

                    $.data.search = r.msg.model

                    $.m.change(r.msg.model)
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
        },
        unmount($) {
            $.data.search = ''
        }
    }

    return component

    // 更新列表
    function render(data) {
        const $ = this
        const ele = $.c.element[0].childNodes[1]

        $.m.setEle(ele, data, $.data.type)

        const requiredCount = $.data.type === 'model' ? 4 : 2

        for (const li of ele.childNodes) {
            const ul = li.childNodes[1]

            while (ul.childNodes.length < requiredCount) {
                const newLi = document.createElement('li')
                ul.appendChild(newLi)
            }

            for (let i = 0; i < ul.childNodes.length; i++) {
                if (i < requiredCount) {
                    ul.childNodes[i].style.display = ''
                } else {
                    ul.childNodes[i].style.display = 'none'
                }
            }
        }

        for (let [i, item] of data.entries()) {
            const li = ele.childNodes[i]

            if ($.data.type === 'model') {
                const { name, desc, type, level, goldMultiplier, speedMultiplier } = item

                li.childNodes[0].textContent = `${name}：${desc}`

                let goldLevel = null

                if (3 > goldMultiplier) {
                    goldLevel = '低'
                } else if (goldMultiplier > 3) {
                    goldLevel = '高'
                } else {
                    goldLevel = '中'
                }

                let speedLevel = '普通'

                if (speedMultiplier > 1) {
                    speedLevel = '慢'
                } else if (speedMultiplier < 1) {
                    speedLevel = '快'
                } else {
                    speedLevel = '中'
                }

                const ul = li.childNodes[1]

                for (let i = 0; i < ul.childNodes.length; i++) {
                    let str = null

                    switch (i) {
                        case 0:
                            str = `类型：${type}`
                            break

                        case 1:
                            str = `能力等级：${level}`
                            break

                        case 2:
                            str = `金币消耗：${goldLevel}`
                            break

                        case 3:
                            str = `执行速度：${speedLevel}`
                            break
                    }

                    ul.childNodes[i].textContent = str
                }
            }

            if ($.data.type === 'kit') {
                const { name, desc, type, gold } = item

                li.childNodes[0].textContent = `${name}：${desc}`

                const ul = li.childNodes[1]

                ul.childNodes[0].textContent = `类型：${type}`
                ul.childNodes[1].textContent = `每次金币消耗：${gold}`
            }

            li.addEventListener('click', $.m.search)
        }
    }

    // 购买事件
    function search(e) {
        const canPass = confirm('确定选择吗？')

        if (!canPass) return

        const $ = this
        const elements = $.c.element[0].childNodes[1]

        for (let element of elements.childNodes) {
            const title = element.childNodes[0]

            let str = ''

            for (let i = 0; i < title.childNodes[0].nodeValue.length; i++) {
                if (title.childNodes[0].nodeValue[i] === '：') break

                str += title.childNodes[0].nodeValue[i]
            }

            if (str === $.data.search) {
                element.classList.toggle('search')

                break
            }
        }

        e.currentTarget.classList.add('search')

        $.data.search = ''

        for (let i = 0; i < e.currentTarget.childNodes[0].childNodes[0].nodeValue.length; i++) {
            if (e.currentTarget.childNodes[0].childNodes[0].nodeValue[i] === '：') break

            $.data.search += e.currentTarget.childNodes[0].childNodes[0].nodeValue[i]
        }

        const { id, password } = $.receiveData.main()
        const userMsg = $.e.encrypt(id, password)
        const p = $.e.ajaxGetToken(userMsg[0], userMsg[1])

        p.then(r => {
            if (r.code === 200) {
                return new Promise((resolve, reject) => {
                    const xhr = new XMLHttpRequest()

                    xhr.open('POST', `https://localhost:3000/api?type=set_user_model&token=${r.msg}&id=${userMsg[0]}&password=${userMsg[1]}&mode=${$.data.type}`)

                    xhr.setRequestHeader('Content-type', 'application/json')

                    xhr.onload = () => {
                        if (xhr.status === 200) {
                            const responseObj = JSON.parse(xhr.responseText)

                            resolve(responseObj)
                        }

                        if (xhr.status === 400) {
                            const isLoop = confirm('网络异常，是否重试？')

                            if (isLoop) {
                                $.e.loop('POST', `https://localhost:3000/api?type=set_user_model&token=${r.msg}&id=${userMsg[0]}&password=${userMsg[1]}&mode=${$.data.type}`)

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

                    const data = {}

                    if ($.data.type === 'model') data.model = $.data.search

                    if ($.data.type === 'kit') data.kit = $.data.search

                    xhr.send(JSON.stringify(data))
                })
            }

            if (r.code === 400) return Promise.reject(r.msg)
        }).then(r => {
            if (r.code === 400) return Promise.reject(r.msg)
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
    }

    // 切换模式
    function loopMode(e) {
        const $ = this

        const type = e.currentTarget.textContent
        const elements = $.c.element[0].childNodes[1]

        for (let ele of elements.childNodes) {
            ele.classList.remove('search')
        }

        if (type === '模型') {
            $.data.type = 'model'

            $.e.ajaxGetModel().then(r => {
                if (r.code === 200) {
                    $.m.render(r.msg)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(() => {
                const { id, password } = $.receiveData.main()
                const userMsg = $.e.encrypt(id, password)

                return $.e.ajaxGetToken(userMsg[0], userMsg[1])
            }).then(r => {
                if (r.code === 200) {
                    const { id, password } = $.receiveData.main()
                    const userMsg = $.e.encrypt(id, password)

                    return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(r => {
                if (r.code === 200) {
                    $.data.search = r.msg.model

                    $.m.change($.data.search)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).catch(() => {
                alert('网络异常，获取模型数据失败')
            })
        }

        if (type === '工具') {
            $.data.type = 'kit'

            $.e.ajaxGetKit().then(r => {
                if (r.code === 200) {
                    $.m.render(r.msg)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(() => {
                const { id, password } = $.receiveData.main()
                const userMsg = $.e.encrypt(id, password)

                return $.e.ajaxGetToken(userMsg[0], userMsg[1])
            }).then(r => {
                if (r.code === 200) {
                    const { id, password } = $.receiveData.main()
                    const userMsg = $.e.encrypt(id, password)

                    return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(r => {
                if (r.code === 200) {
                    $.data.search = r.msg.kit

                    $.m.change($.data.search)
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).catch(() => {
                alert('网络异常，获取工具数据失败')
            })
        }
    }

    function setEle(ele, data, setType) {
        let type = false

        if (ele.childNodes.length < data.length) {
            type = 'add'
        } else {
            if (ele.childNodes.length > data.length) {
                type = 'min'
            }
        }

        if (type === false) {
            for (let i = 0; i < ele.childNodes.length; i++) {
                ele.childNodes[i].style.visibility = 'visible'
            }

            return
        }

        if (type === 'add') {
            for (let i = 0; i < ele.childNodes.length; i++) {
                ele.childNodes[i].style.visibility = 'visible'
            }

            const max = data.length - ele.childNodes.length
            const fragment = document.createDocumentFragment()

            for (let i = 0; i < max; i++) {
                const li = document.createElement('li')
                const div = document.createElement('div')
                const ul = document.createElement('ul')
                let count = null

                if (setType === 'model') {
                    count = 4
                }

                if (setType === 'kit') {
                    count = 2
                }

                for (let i = 0; i < count; i++) {
                    const li = document.createElement('li')

                    ul.appendChild(li)
                }

                li.appendChild(div)
                li.appendChild(ul)

                fragment.appendChild(li)
            }

            ele.appendChild(fragment)

            return
        }

        if (type === 'min') {
            for (let i = data.length; i < ele.childNodes.length; i++) {
                ele.childNodes[i].style.visibility = 'hidden'
            }

            return
        }
    }

    // 购买标注
    function change(data) {
        const $ = this
        const elements = $.c.element[0].childNodes[1]

        for (let element of elements.childNodes) {
            const title = element.childNodes[0]

            let str = ''

            for (let i = 0; i < title.childNodes[0].nodeValue.length; i++) {
                if (title.childNodes[0].nodeValue[i] === '：') break

                str += title.childNodes[0].nodeValue[i]
            }

            if (str === data) {
                element.classList.add('search')

                break
            }
        }
    }
}