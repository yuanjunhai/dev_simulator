import ViewLinkData from './script/viewLinkData.js'
import signIn from './components/sign_in.js'
import main from './components/main.js'
import stageCompute from './components/stage_compute.js'
import searchTaskList from './components/search_task_list.js'
import taskView from './components/task_view.js'
import skill from './components/skill.js'
import ide from './components/ide.js'
import command from './components/command.js'
import enterprise from './components/enterprise.js'
import modelConfig from './components/model_config.js'

const vld = new ViewLinkData(document.getElementById('app'))

// 挂载组件到vld
vld.mountComponents({
    signIn,
    main,
    stageCompute,
    searchTaskList,
    taskView,
    skill,
    ide,
    command,
    enterprise,
    modelConfig
})

// 初始化(若带有子组件，需要先挂载到vld，再初始化起始组件)
vld.start(signIn)

console.log('vld', vld)

/**
 * 1. taskView的移动端
 * 2. skill的移动端
 */

vld.globalEvent([
    {
        key: 'ajaxUserMsg',
        fn(id, password, token) {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', `https://localhost:3000/api?type=user_msg&token=${token}&id=${id}&password=${password}`)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网络异常，是否重试？')

                        if (isLoop) {
                            const p = this.loop('GET', `https://localhost:3000/api?type=user_msg&token=${token}&id=${id}&password=${password}`)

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
        }
    },
    {
        key: 'ajaxUserSkill',
        fn(id, password, token) {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', `https://localhost:3000/api?type=user_skill&id=${id}&password=${password}&token=${token}`, true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网络异常，是否重试？')

                        if (isLoop) {
                            const p = this.loop('GET', `https://localhost:3000/api?type=user_skill&id=${id}&password=${password}&token=${token}`)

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
        }
    },
    {
        key: 'ajaxUserAttribute',
        fn(id, password, token) {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', `https://localhost:3000/api?type=user_attribute&id=${id}&password=${password}&token=${token}`, true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网络异常，是否重试？')

                        if (isLoop) {
                            const p = this.loop('GET', `https://localhost:3000/api?type=user_attribute&id=${id}&password=${password}&token=${token}`)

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
        }
    },
    {
        key: 'ajaxGetToken',
        fn(id, password) {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', `https://localhost:3000/api?type=token&id=${id}&password=${password}`, true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网络异常，是否重试？')

                        if (isLoop) {
                            const p = this.loop('GET', `https://localhost:3000/api?type=token&id=${id}&password=${password}`)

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
        }
    },
    {
        key: 'ajaxVerify',
        fn(id, password, token) {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', `https://localhost:3000/api?type=verify&id=${id}&password=${password}&token=${token}`, true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网络异常，是否重试？')

                        if (isLoop) {
                            const p = this.loop('GET', `https://localhost:3000/api?type=reset&token=${token}&id=${id}&password=${password}`)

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
        }
    },
    {
        key: 'ajaxReset',
        fn(id, password, token) {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', `https://localhost:3000/api?type=reset&token=${token}&id=${id}&password=${password}`, true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网络异常，是否重试？')

                        if (isLoop) {
                            const p = this.loop('GET', `https://localhost:3000/api?type=reset&token=${token}&id=${id}&password=${password}`)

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
        }
    },
    {
        key: 'ajaxGetModel',
        fn() {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', 'https://localhost:3000/api?type=model', true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网络异常，是否重试？')

                        if (isLoop) {
                            const p = this.loop('GET', 'https://localhost:3000/api?type=model')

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
        }
    },
    {
        key: 'ajaxGetKit',
        fn() {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', 'https://localhost:3000/api?type=kit', true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网络异常，是否重试？')

                        if (isLoop) {
                            const p = this.loop('GET', 'https://localhost:3000/api?type=kit')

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
        }
    },
    {
        key: 'ajaxTaskVerify',
        fn(id, password, token) {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                xhr.open('GET', `https://localhost:3000/api?type=task_verify&token=${token}&id=${id}&password=${password}`, true)

                xhr.onreadystatechange = () => {
                    if (xhr.readyState === 4 && xhr.status === 200) {
                        const responseObj = JSON.parse(xhr.responseText)

                        resolve(responseObj)
                    }

                    if (xhr.readyState === 4 && xhr.status === 400) {
                        const isLoop = confirm('网络异常，是否重试？')

                        if (isLoop) {
                            const p = this.loop('GET', `https://localhost:3000/api?type=task_verify&token=${token}&id=${id}&password=${password}`)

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
        }
    },
    {
        key: 'loop',
        fn(urlType, url, data = null) {
            const p = new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest()

                if (urlType === 'GET') {
                    xhr.open(urlType, url, true)

                    xhr.onreadystatechange = () => {
                        if (xhr.readyState === 4 && xhr.status === 200) {
                            const responseObj = JSON.parse(xhr.responseText)

                            resolve(responseObj)
                        }

                        if (xhr.readyState === 4 && xhr.status === 400) {
                            reject('network_timeout')
                        }
                    }

                    xhr.send()
                }

                if (urlType === 'POST') {
                    xhr.open(urlType, url, true)

                    xhr.setRequestHeader('Content-type', 'application/json')

                    xhr.onload = () => {
                        if (xhr.status === 200) {
                            const responseObj = JSON.parse(xhr.responseText)

                            resolve(responseObj)
                        }

                        if (xhr.status === 400) {
                            reject('network_tiemout')
                        }
                    }

                    xhr.send()
                }
            })

            return p
        }
    },
    {
        key: 'encrypt',
        fn(id, password) {
            const idIndex = Math.floor(Math.random() * 13)
            const passwordIndex = Math.floor(Math.random() * 13)
            // 字母表
            const alphabet = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z']
            let encryptID = ''
            let encryptPassword = ''

            // 第一阶段加密
            for (let i = 0; i < 13; i++) {
                let isStr = Math.floor(Math.random() * 2) === 0 ? false : true

                if (i === idIndex && encryptID.length < 13) {
                    let type = Math.floor(Math.random() * 2) === 0 ? false : true

                    if (type) {
                        encryptID += '21'

                        encryptID += id

                        encryptID += '09'
                    } else {
                        encryptID += '23'

                        encryptID += id

                        encryptID += '90'
                    }
                } else if (encryptID.length < 13) {
                    if (isStr) {
                        encryptID += alphabet[Math.floor(Math.random() * 26)]
                    } else {
                        let num = Math.floor(Math.random() * 10)

                        if (num === 2) {

                            let random = Math.random()

                            if (Math.floor(random * 4) !== 0) {
                                num = num + Math.floor(random * 4)
                            } else {
                                num = 0
                            }
                        }

                        encryptID += num.toString()
                    }
                }

                if (i === passwordIndex && encryptPassword.length < 13) {
                    let type = Math.floor(Math.random() * 2) === 0 ? false : true

                    if (type) {
                        encryptPassword += '45'

                        encryptPassword += password

                        encryptPassword += '09'
                    } else {
                        encryptPassword += '67'

                        encryptPassword += password

                        encryptPassword += '90'
                    }
                } else if (encryptPassword.length < 13) {
                    if (isStr) {
                        encryptPassword += alphabet[Math.floor(Math.random() * 26)]
                    } else {
                        let num = Math.floor(Math.random() * 10)

                        if (num === 5) {
                            let random = Math.random()

                            if (Math.floor(random * 4) !== 0) {
                                num = num + Math.floor(random * 4)
                            } else {
                                num = 0
                            }
                        }

                        if (num === 6) {
                            let random = Math.random()

                            if (Math.floor(random * 3) !== 0) {
                                num = num + Math.floor(random * 3)
                            } else {
                                num = 0
                            }
                        }

                        encryptPassword += num.toString()
                    }
                }
            }

            let idEnd = false
            let passwordEnd = false

            if (encryptID.length === 32) {
                idEnd = true
            }

            if (encryptPassword.length === 32) {
                passwordEnd = true
            }

            // 二阶段补充
            for (let i = 0; i < 33; i++) {
                if (idEnd && passwordEnd) break

                let isStr = Math.floor(Math.random() * 2) === 0 ? false : true

                if (!idEnd) {
                    if (isStr) {
                        encryptID += alphabet[Math.floor(Math.random() * 26)]
                    } else {
                        let num = Math.floor(Math.random() * 10)

                        if (num == 9) num -= 1

                        encryptID += num.toString()
                    }

                    if (encryptID.length === 32) idEnd = true
                }

                if (!passwordEnd) {
                    if (isStr) {
                        encryptPassword += alphabet[Math.floor(Math.random() * 26)]
                    } else {
                        let num = Math.floor(Math.random() * 10)

                        if (num == 9) num -= 1

                        encryptPassword += num.toString()
                    }

                    if (encryptPassword.length === 32) passwordEnd = true
                }
            }

            console.log('原账号', id, '原密码', password, '加密内容', encryptID, encryptPassword)

            return [encryptID, encryptPassword]
        }
    },
    {
        key: 'backSignIn',
        fn($, e, unList) {
            let error = null

            switch (e) {
                case 'idError':
                    error = '账号错误'
                    break

                case 'paswordError':
                    error = '密码错误'
                    break

                case 'tokenError':
                    error = '验证错误'
                    break

                case 'network_timeout':
                    error = '网络异常'
                    break
            }

            alert(`游戏运行异常，错误：${error}`)

            $.unView(unList)

            $.mountView(['sign_in'])
        }
    },
    {
        key: 'toPage',
        fn($, unname, mountname) {
            const element = $.c.element[1]

            $.removeChild({
                $,
                element
            }, unname)

            $.addChild(element, mountname)
        }
    },
    {
        key: 'toPageVerify',
        fn(toPage, page, canPass = undefined) {
            let result = false

            if (page === toPage) return false

            if (page === 'main' || page === 'modelConfig' || page === 'searchTaskList' || page === 'enterprise' || page === 'taskView' || page === 'command' || page === 'ide') {
                result = true
            }

            if (page === 'skill' || page === 'attribute') {
                if (toPage === 'skill' || toPage === 'attribute') {
                    result = 'pedding'

                    if (page === 'skill' && toPage === 'skill') {
                        result = false
                    }

                    if (page === 'attribute' && toPage === 'attribute') {
                        result = false
                    }

                    if (result === 'pedding') result = 'change'
                } else {
                    result = true
                }
            }

            return result
        }
    },
    {
        key: 'formatToken',
        fn(num) {
            const units = ['', 'k', 'm', 'G', 'T']
            let i = 0
            while (num >= 1000 && i < units.length - 1) {
                num /= 1000
                i++
            }
            return num + units[i]
        }
    }
])
