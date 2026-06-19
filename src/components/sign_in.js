export default function signIn($) { // this和参数$都是context
    const component = {}

    const data = {
        username: '',
        password: ''
    }

    // 组件渲染函数（箭头、普通函数都可以，因为this和参数$都是context）
    const ul = function () {
        const $ = this

        const ul = document.createElement('ul')
        const title = document.createElement('li')
        const username = document.createElement('li')
        const password = document.createElement('li')
        const btn = document.createElement('li')
        const usernameInput = document.createElement('input')
        const passwordInput = document.createElement('input')
        const sign = document.createElement('button')
        const change = document.createElement('button')

        ul.id = 'sign-in'
        title.textContent = '登录'
        title.classList.add('login-title')
        username.classList.add('login-username')
        password.classList.add('login-password')
        btn.classList.add('login-button')
        usernameInput.setAttribute('type', 'text')
        passwordInput.setAttribute('type', 'password')
        usernameInput.placeholder = '请输入账号'
        passwordInput.placeholder = '请输入密码'
        sign.textContent = '登录'
        change.textContent = '注册/修改'

        ul.appendChild(title)
        ul.appendChild(username)
        ul.appendChild(password)
        ul.appendChild(btn)
        btn.appendChild(sign)
        btn.appendChild(change)
        username.appendChild(usernameInput)
        password.appendChild(passwordInput)

        // 必须是箭头函数，否则this指向错误
        sign.addEventListener('click', () => {
            const $ = this
            // 发送登录请求
            const username = $.data.username
            const password = $.data.password
            const xhr = new XMLHttpRequest()

            const promise = new Promise((resolve, reject) => {
                const newUserMsg = $.e.encrypt(username, password)

                xhr.open('GET', `https://localhost:3000/api?type=fixedFactor&id=${newUserMsg[0]}&password=${newUserMsg[1]}`, true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        // 连接服务器失败，提示用户重试
                        const isLoop = confirm('连接服务器失败，是否重试？')

                        if (isLoop) {
                            const p = $.e.loop('GET', `https://localhost:3000/api?type=fixedFactor&id=${newUserMsg[0]}&password=${newUserMsg[1]}`)

                            p.then(r => {
                                resolve(r)
                            }, e => {
                                reject(e)
                            })
                        } else {
                            // 用户选择不重试，提示用户检查网络设置
                            reject('network_tiemout')
                        }
                    }
                }

                xhr.send()
            })

            promise.then(r => {
                if (r.code === 200) {
                    const newUserMsg = $.e.encrypt(username, password)

                    const p = new Promise((resolve, reject) => {
                        xhr.open('GET', `https://localhost:3000/api?type=login&token=${r.msg}&id=${newUserMsg[0]}&password=${newUserMsg[1]}`, true)

                        xhr.onreadystatechange = () => {
                            if (xhr.readyState === 4 && xhr.status === 200) {
                                const responseObj = JSON.parse(xhr.responseText)

                                resolve(responseObj)
                            }

                            if (xhr.readyState === 4 && xhr.status === 400) {
                                const isLoop = confirm('登录失败，是否重试？')

                                if (isLoop) {
                                    const p = $.e.loop(`https://localhost:3000/api?type=login&token=${r.msg}&id=${newUserMsg[0]}&password=${newUserMsg[1]}`)

                                    p.then(r => {
                                        resolve(r)
                                    }, () => {
                                        reject('network_timeout')
                                    })
                                } else {
                                    reject('network_timeout')
                                }
                            }
                        }

                        xhr.send()
                    })

                    return p
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).then(r => {
                if (r.code === 200) {
                    $.unView(['sign_in'])
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).catch(e => {
                console.log(e)

                switch (e) {
                    case 'idError':
                        alert('账号错误，请检查账号')
                        break

                    case 'passwordError':
                        alert('密码错误，请检查密码')
                        break

                    case 'network_timeout':
                        alert('网络连接失败，请检查网络设置')
                        break

                    case 'tokenExpired':
                        alert('登录状态过期，请重新登录')
                        break

                    case 'tokenError':
                        alert('登录状态异常，请重新登录')
                        break
                }
            })
        })

        // 目前不支持注册，点击注册直接管理员账号登录
        change.addEventListener('click', () => {
            const xhr = new XMLHttpRequest()
            const $ = this

            const p = new Promise((resolve, reject) => {
                xhr.open('GET', 'https://localhost:3000/api?type=signup', true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('连接服务器失败，是否重试？')

                        if (isLoop) {
                            const p = $.e.loop('GET', 'https://localhost:3000/api?type=signup')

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
                const { username, password, token } = r.msg

                const newUserMsg = $.e.encrypt(username, password)

                $.data.username = username
                $.data.password = password

                const p = new Promise((resolve, reject) => {
                    xhr.open('GET', `https://localhost:3000/api?type=login&token=${token}&id=${newUserMsg[0]}&password=${newUserMsg[1]}`, true)

                    xhr.onreadystatechange = () => {
                        if (xhr.readyState === 4 && xhr.status === 200) {
                            const responseObj = JSON.parse(xhr.responseText)

                            resolve(responseObj)
                        }

                        if (xhr.readyState === 4 && xhr.status === 400) {
                            const isLoop = confirm('登录失败，是否重试？')

                            if (isLoop) {
                                const p = $.e.loop('GET', `https://localhost:3000/api?type=login&token=${token}&id=${newUserMsg[0]}&password=${newUserMsg[1]}`)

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

                return p
            }).then(r => {
                if (r.code === 200) {
                    $.unView(['sign_in'])
                }

                if (r.code === 400) {
                    return Promise.reject(r.msg)
                }
            }).catch(e => {
                switch (e) {
                    case 'idError':
                        alert('账号错误，请检查账号')
                        break

                    case 'passwordError':
                        alert('密码错误，请检查密码')
                        break

                    case 'tokenExpired':
                        alert('登录状态过期，请重新登录')
                        break

                    case 'tokenError':
                        alert('登录状态异常，请重新登录')
                        break

                    case 'network_timeout':
                        alert('网络连接失败，请检查网络设置')
                        break
                }
            })
        })

        usernameInput.addEventListener('input', (e) => {
            $.getData('username', e.target.value)
        })

        passwordInput.addEventListener('input', (e) => {
            $.getData('password', e.target.value)
        })

        return ul
    }

    component.key = 'sign_in'
    component.element = [ul]
    component.data = data
    component.appClass = ['sign-in-app']
    component.lifeCycleTree = {
        unmount($) { // 箭头函数、普通函数都可以
            const context = {
                username: $.data.username,
                password: $.data.password
            }

            // 传递数据
            $._components.main.context.receive('sign_in', getUser.bind(context))

            $.data.username = ''
            $.data.password = ''

            // 挂载主视图
            $.mountView(['main'])

            function getUser() {
                const $ = this

                return {
                    id: $.username,
                    password: $.password
                }
            }
        }
    }

    return component
}
