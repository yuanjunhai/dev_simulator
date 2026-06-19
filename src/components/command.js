export default function command() {
    const $ = this
    const component = {}

    $.loop($, [
        {
            key: 'commandUrl',
            fn: commandUrl.bind($)
        }
    ])

    function command($) {
        const ul = document.createElement('ul')
        ul.classList.add('stage-compute-view', 'stage-command')

        // 系统信息
        const system = document.createElement('li')
        system.textContent = '终端系统 1.0.0 版本'

        // 用户提示
        const user = document.createElement('li')
        user.textContent = '用户：admin 验证正确 允许管理员操作'

        ul.appendChild(system)
        ul.appendChild(user)

        //动画
        const animation = document.createElement('span')

        animation.textContent = '|'

        animation.classList.add('animation')

        user.appendChild(animation)

        // 功能区
        for (let i = 2; i < 8; i++) {
            const li = document.createElement('li')

            let str = undefined
            let type = undefined

            switch (i) {
                case 2:
                    str = '金币 +10'
                    type = 'woyaozhuanxiaoqian'
                    break

                case 3:
                    str = '金币 +100'
                    type = 'woyaozhuandaqian'
                    break

                case 4:
                    str = '点数 +10'
                    type = 'woyaoxuexi'
                    break

                case 5:
                    str = '点数 +100'
                    type = 'woyaoduoxuexi'
                    break

                case 6:
                    str = '初始化'
                    type = 'wochongshengle'
                    break

                case 7:
                    str = '重制'
                    type = 'huidaodianfeng'
                    break
            }

            str += '：点击操作数据'

            const title = document.createTextNode(str)

            li.appendChild(title)

            li.addEventListener('click', () => {
                const $ = this
                $.m.commandUrl(type)
            })

            ul.appendChild(li)
        }

        return ul
    }

    component.key = 'command'
    component.element = [command]

    return component

    function commandUrl(type) {
        const $ = this
        const { id, password } = $.receiveData.main()
        const userMsg = $.e.encrypt(id, password)

        $.e.ajaxGetToken(userMsg[0], userMsg[1]).then(r => {
            if (r.code === 200) {
                return new Promise((resolve, reject) => {
                    const xhr = new XMLHttpRequest()
                    xhr.open('GET', `https://localhost:3000/command?type=${type}&id=${userMsg[0]}&password=${userMsg[1]}&token=${r.msg}`, true)
                    xhr.onreadystatechange = () => {
                        if (xhr.readyState === 4 && xhr.status === 200) {
                            resolve(JSON.parse(xhr.responseText))
                        }
                    }
                    xhr.send()
                })
            }
            if (r.code === 400) return Promise.reject(r.msg)
        }).then(r => {
            if (r.code === 200) {
                return $.e.ajaxGetToken(userMsg[0], userMsg[1])
            }
            if (r.code === 400) return Promise.reject(r.msg)
        }).then(r => {
            if (r.code === 200) {
                return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
            }
            if (r.code === 400) return Promise.reject(r.msg)
        }).then(r => {
            if (r.code === 200) {
                $._components.main.context.m.render(r.msg)
            }
        }).catch(e => {
            if (e === 'adminError') {
                alert('非管理员账号')
                return
            }
            if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'network_timeout') {
                $.e.backSignIn($, e, ['main'])
            } else {
                $.e.ajaxGetToken(userMsg[0], userMsg[1]).then(r => {
                    if (r.code === 200) return $.e.ajaxReset(userMsg[0], userMsg[1], r.msg)
                    return Promise.reject(r.msg)
                }).then(r => {
                    if (r.code === 200) return $.e.ajaxUserMsg(userMsg[0], userMsg[1], r.msg)
                    return Promise.reject(r.msg)
                }).then(r => {
                    if (r.code === 200) $._components.main.context.m.render(r.msg)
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
        })
    }
}