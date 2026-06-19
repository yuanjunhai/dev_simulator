// 一个专门处理请求的API的类，追求一个入口多态黑盒
module.exports = class ApiKit {
    constructor() {
        this.data = {
            save(dataType, fs, path) {
                let data = null

                switch (dataType) {
                    case 'user':
                        data = this.user
                        break

                    default:
                        console.warn('不支持的数据类型')
                        break
                }

                data = JSON.stringify(data)

                fs.writeFile(path, data, e => {
                    if (e) {
                        console.error('数据保存失败', e)
                    } else {
                        console.log('数据保存成功')
                    }
                })
            }
        }

        this._method = {}

        // 初始化入口
        this.init = data => {
            const keyList = Object.keys(data)
            const targetKeyList = Object.keys(this.data)

            for (const key of keyList) {
                if (!targetKeyList.includes(key)) {
                    this.data[key] = data[key]
                } else continue
            }
        }

        // 处理静态文件
        this.parsePublic = info => {
            const { pathname, res, path, fs } = info

            if (pathname === '/') {
                const publicPath = path.join(__dirname.slice(0, -7), 'src', 'index.html')

                fs.readFile(publicPath, (err, content) => {
                    if (err) {
                        res.writeHead(500, { 'Content-Type': 'text/plain' })
                        res.end('Server Error')
                    } else {
                        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
                        res.end(content)
                    }
                })

                return true
            }

            if (pathname.endsWith('.js')) {
                res.writeHead(200, { 'Content-Type': 'text/javascript' })

                const pathList = pathname.split('/')
                let publicPath = path.join(__dirname.slice(0, -7), 'src')

                if (pathList[pathList.length - 1] === 'main.js') {
                    if (pathList[pathList.length - 2] === 'components') {
                        publicPath = path.join(publicPath, 'components/', pathList[pathList.length - 1])
                    } else {
                        publicPath = path.join(publicPath, 'main.js')
                    }
                }

                if (pathList[pathList.length - 2] === 'script') {
                    publicPath = path.join(publicPath, 'script/', pathList[pathList.length - 1])
                }

                if (pathList[pathList.length - 2] === 'components' && pathList[pathList.length - 1] !== 'main.js') {
                    publicPath = path.join(publicPath, 'components/', pathList[pathList.length - 1])
                }

                // 读取文件
                fs.readFile(publicPath, (err, content) => {
                    if (err) {
                        res.writeHead(500, { 'Content-Type': 'text/plain' })
                        res.end('Server Error')
                    } else {
                        res.end(content)
                    }
                })

                return true
            }

            if (pathname.endsWith('.css')) {
                res.writeHead(200, { 'Content-Type': 'text/css' })

                const pathList = pathname.split('/')

                const publicPath = path.join(__dirname.slice(0, -7), 'src/style/', pathList[pathList.length - 1])

                fs.readFile(publicPath, (err, content) => {
                    if (err) {
                        res.writeHead(500, { 'Content-Type': 'text/plain' })
                        res.end('Server Error')
                    } else {
                        res.end(content)
                    }
                })

                return true
            }
        }

        // 处理GET接口
        this.parseGETAPI = info => {
            const { res, queryObj, path, fs } = info

            console.log('GETAPI解析启动', queryObj.type)

            // API接口
            // 查证
            if (queryObj.type === 'verify') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const result = {
                    code: 200,
                    msg: null
                }

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                if (verifyResult === 'success') {
                    result.msg = 'success'
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                if (result.code === 200) {
                    this.data.user[userMsg[0]].token = this.createFixedFactor(userMsg[0], userMsg[1]).toString()
                    this.data.status = Date.now()

                    const filePath = path.join(__dirname, 'user.json')

                    this.data.save('user', fs, filePath)
                }

                return true
            }
            // 获取token
            if (queryObj.type === 'token') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password } = queryObj

                const userMsg = this.decode(id, password)

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user)

                const result = {
                    code: 200,
                    msg: null
                }

                if (verifyResult === 'success') {
                    result.msg = this.data.user[userMsg[0]].token
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                console.log('token验证完成', result, userMsg)

                res.end(JSON.stringify(result))

                return true
            }
            // 重制token（写入token）
            if (queryObj.type === 'reset') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj

                const result = {
                    code: 200,
                    msg: null
                }

                const userMsg = this.decode(id, password)

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user)

                if (verifyResult == 'success') {
                    if (this.data.user[userMsg[0]].token === token) {
                        const newToken = this.createFixedFactor(userMsg[0], userMsg[1]).toString()

                        const userInfo = this.data.user[userMsg[0]]

                        result.msg = newToken

                        userInfo.token = newToken
                        userInfo.status = Date.now()
                    } else {
                        result.code = 400
                        result.msg = 'tokenError'
                    }
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                console.log('reset刷新成功', result, userMsg)

                res.end(JSON.stringify(result))

                if (result.code === 200) {
                    const filePath = path.join(__dirname, 'user.json')

                    this.data.save('user', fs, filePath)
                }

                return true
            }
            // 登录
            if (queryObj.type === 'login') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const result = {
                    code: 200,
                    msg: null
                }

                // 解码
                const userMsg = this.decode(id, password)

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                if (verifyResult === 'success') {
                    result.msg = 'success'
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('登录验证结果', result, userMsg, token)

                return true
            }
            // 发送固定因子（写入token）
            if (queryObj.type === 'fixedFactor') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password } = queryObj
                const result = {
                    code: 200,
                    msg: null
                }

                // 解码
                const userMsg = this.decode(id, password)

                // 测试解码的id是否真的存在
                if (userMsg[0] in this.data.user === false) {
                    result.code = 400
                    result.msg = 'idError'
                } else {
                    if (this.data.user[userMsg[0]].password !== userMsg[1]) {
                        result.msg = 'passwordError'
                    } else {
                        // 生成固定因子
                        result.msg = this.createFixedFactor(userMsg[0], userMsg[1]).toString()
                    }
                }

                // 发送固定因子
                res.end(JSON.stringify(result))

                if (result.code === 200) {
                    this.data.user[userMsg[0]].token = result.msg.toString()
                    this.data.user[userMsg[0]].status = Date.now()

                    const filePath = path.join(__dirname, 'user.json')

                    this.data.save('user', fs, filePath)
                }

                console.log('固定因子发送结果', result, userMsg)

                return true
            }
            // 目前不支持注册，故此直接给管理员账号
            if (queryObj.type === 'signup') {
                const userInfo = this.data.user.admin
                const result = {
                    code: 200,
                    msg: null
                }

                res.writeHead(200, { 'content-type': 'application/json' })

                userInfo.token = this.createFixedFactor(userInfo.username, userInfo.password).toString()

                userInfo.status = Date.now()

                result.msg = {
                    token: userInfo.token,
                    username: userInfo.username,
                    password: userInfo.password
                }

                res.end(JSON.stringify(result))

                const filePath = path.join(__dirname, 'user.json')

                this.data.save('user', fs, filePath)

                console.log('注册结果验证成功', result)

                return true
            }
            // user_msg数据请求
            if (queryObj.type === 'user_msg') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj

                const userMsg = this.decode(id, password)

                const result = {
                    code: 200,
                    msg: null
                }

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                if (verifyResult === 'success') {
                    result.msg = this.data.user[userMsg[0]].msg
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('user_msg返回成功', result, userMsg, token)

                return true
            }
            // skill数据请求
            if (queryObj.type === 'user_skill') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj

                const userMsg = this.decode(id, password)

                const result = {
                    code: 200,
                    msg: null
                }

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                if (verifyResult === 'success') {
                    result.msg = this.data.user[userMsg[0]].skill
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('user_skill返回成功', result, userMsg, token)

                return true
            }
            // attribute数据请求
            if (queryObj.type === 'user_attribute') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj

                const userMsg = this.decode(id, password)

                const result = {
                    code: 200,
                    msg: null
                }

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                if (verifyResult === 'success') {
                    result.msg = this.data.user[userMsg[0]].attribute
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('user_attribute返回成功', result, userMsg, token)

                return true
            }
            // model数据请求
            if (queryObj.type === 'model') {
                res.writeHead(200, { 'content-type': 'application/json' })
                res.end(JSON.stringify({ code: 200, msg: this.data.model }))
                return true
            }
            // 工具数据请求
            if (queryObj.type === 'kit') {
                res.writeHead(200, { 'content-type': 'application/json' })
                res.end(JSON.stringify({ code: 200, msg: this.data.kit }))
                return true
            }
            // 获取任务
            if (queryObj.type === 'task_list') {
                res.writeHead(200, { 'content-type': 'application/json' })
                res.end(JSON.stringify({ code: 200, msg: this.data.taskList }))
                return true
            }
            // 查验任务进度
            if (queryObj.type === 'task_verify') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const result = { code: 200, msg: null }

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                if (verifyResult === 'success') {
                    const user = this.data.user[userMsg[0]]
                    const completedItems = []

                    for (let name in user.msg.item) {
                        const item = user.msg.item[name]

                        if (item.status !== 'end') {
                            const elapsed = Date.now() - item.status
                            const required = item.pay.minute * 60 * 1000

                            if (elapsed >= required) {
                                item.status = 'end'
                                user.msg.gold += item.gain.gold
                                user.msg.point += item.gain.point
                                user.msg.token += item.token

                                completedItems.push({
                                    name: name,
                                    payGold: item.pay.gold,
                                    gainGold: item.gain.gold,
                                    gainPoint: item.gain.point
                                })
                            }
                        }
                    }

                    if (completedItems.length > 0) {
                        this.data.save('user', fs, path.join(__dirname, 'user.json'))
                    }

                    result.msg = completedItems
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('task_verify响应完成', result)

                return true
            }
            // 管理员验证
            if (queryObj.type === 'woyaoyanpai') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const result = { code: 200, msg: null }

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                if (verifyResult === 'success') {
                    if (userMsg[0] === 'admin') {
                        result.msg = verifyResult
                    } else {
                        result.code = 400
                        result.msg = 'adminError'
                    }
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log(result)

                return true
            }
        }

        // 单纯写入数据
        this.parsePOSTAPI = info => {
            const { res, req, queryObj, fs, path } = info

            console.log('POSTAPI解析启动', queryObj.type)

            if (queryObj.type === 'skill_points') {
                res.writeHead(200, { 'content-type': 'appliction/json' })

                const { id, password, token, mode } = queryObj
                const userMsg = this.decode(id, password)
                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const p = new Promise((resolve, reject) => {
                    if (verifyResult === 'success') {
                        resolve('success')
                    } else {
                        reject(verifyResult)
                    }
                })

                p.then(() => {
                    return this.getPostData(req)
                }).then(r => {
                    const result = {
                        code: 200,
                        msg: null
                    }

                    const user = this.data.user[userMsg[0]]

                    const computeResult = this.computeSkill(mode, r, user)

                    if (computeResult.err !== null) {
                        result.code = 400
                        result.msg = computeResult.err
                    } else {
                        if (mode === 'add') {
                            const gold = user.msg.gold
                            const point = user.msg.point

                            if (gold - computeResult.gold < 0) {
                                result.code = 400
                                result.msg = 'goldMinError'
                            }

                            if (point - computeResult.point < 0) {
                                result.code = 400
                                result.msg = 'pointMinError'
                            }
                        }

                        if (result.code === 200) {
                            const keyList = r.target.split('-')

                            if (keyList.length > 1) {
                                result.msg = mode === 'min' ? user.skill[keyList[0]][keyList[1]] - 1 : user.skill[keyList[0]][keyList[1]] + 1
                            } else {
                                result.msg = mode === 'min' ? user.skill[r.target] - 1 : user.skill[r.target] + 1
                            }
                        }
                    }

                    console.log('skill_proint响应成功', result)

                    res.end(JSON.stringify(result))

                    if (result.code === 200) {
                        const { target } = r

                        const keyList = target.split('-')

                        if (keyList.length > 1) {
                            const num = user.skill[keyList[0]][keyList[1]]

                            user.skill[keyList[0]][keyList[1]] = mode === 'min' ? num - 1 : num + 1
                        } else {
                            const num = user.skill[keyList[0]]

                            user.skill[keyList[0]] = mode === 'min' ? num - 1 : num + 1
                        }

                        const filePath = path.join(__dirname, 'user.json')

                        this.data.save('user', fs, filePath)
                    }
                }).catch(e => {
                    if (e === 'idError' || e === 'passwordError' || e === 'tokenError' || e === 'tokenExpired') {
                        const result = {
                            code: 400,
                            msg: e
                        }

                        res.end(JSON.parse(result))
                    } else {
                        console.error(e)
                    }
                })
            }

            if (queryObj.type === 'attribute_points') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token, mode } = queryObj
                const userMsg = this.decode(id, password)

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const p = new Promise((resolve, reject) => {
                    if (verifyResult === 'success') {
                        resolve('success')
                    } else {
                        reject(verifyResult)
                    }
                })

                p.then(() => {
                    return this.getPostData(req)
                }).then(r => {
                    const result = {
                        code: 200,
                        msg: null
                    }

                    const user = this.data.user[userMsg[0]]

                    const computeResult = this.computeAttribute(mode, r, user)

                    if (computeResult.err !== null) {
                        result.code = 400
                        result.msg = computeResult.err
                    } else {
                        const gold = user.msg.gold
                        const point = user.msg.point

                        if (mode === 'add') {
                            if (gold - computeResult.gold < 0) {
                                result.code = 400
                                result.msg = 'goldMinError'
                            }

                            if (point - computeResult.point < 0) {
                                result.code = 400
                                result.msg = 'pointMinError'
                            }
                        }

                        if (result.code === 200) {
                            result.msg = mode === 'min' ? user.attribute[r.target] - 1 : user.attribute[r.target] + 1
                        }
                    }

                    res.end(JSON.stringify(result))

                    console.log('attribute_points响应成功', result)

                    if (result.code === 200) {
                        user.attribute[r.target] = mode === 'min' ? user.attribute[r.target] - 1 : user.attribute[r.target] + 1

                        const gold = user.msg.gold
                        const point = user.msg.point

                        if (mode === 'add') {
                            user.msg.gold = gold - computeResult.gold
                            user.msg.point = point - computeResult.point
                        } else {
                            user.msg.gold = gold + computeResult.gold
                            user.msg.point = point + computeResult.point
                        }

                        const filePath = path.join(__dirname, 'user.json')

                        this.data.save('user', fs, filePath)
                    }
                }).catch(e => {
                    if (e === 'idError' || e === 'passwordError' || e === 'tokenExpired' || e === 'tokenError') {
                        const result = {
                            code: 400,
                            msg: e
                        }

                        res.end(JSON.stringify(result))
                    } else {
                        console.error(e)
                    }
                })
            }

            //通用包含kit
            if (queryObj.type === 'set_user_model') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token, mode } = queryObj

                const userMsg = this.decode(id, password)

                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const result = {
                    code: 200,
                    msg: null
                }

                if (verifyResult === 'success') {
                    const p = this.getPostData(req)

                    p.then(r => {
                        const filePath = path.join(__dirname, 'user.json')
                        const user = this.data.user[userMsg[0]]

                        if (mode === 'model') {
                            user.msg.model = r.model
                        }

                        if (mode === 'kit') {
                            user.msg.kit = r.kit
                        }

                        this.data.save('user', fs, filePath)

                        result.msg = 'success'

                        res.end(JSON.stringify(result))

                        console.log('set_user_model', result, queryObj)
                    })
                } else {
                    result.code = 400
                    result.msg = verifyResult

                    res.end(JSON.stringify(result))
                }
            }

            if (queryObj.type === 'user_msg_item') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const result = {
                    code: 200,
                    msg: null
                }

                if (verifyResult === 'success') {
                    const p = this.getPostData(req)

                    p.then(r => {
                        const user = this.data.user[userMsg[0]]

                        if (r.name in user.msg.item) {
                            result.code = 400
                            result.msg = '重复添加项目'
                        } else {
                            const settlement = this.computeItem(this.data.user[userMsg[0]], r, this.data.model, this.data.kit)

                            if (user.msg.gold - settlement.pay.gold < 0) {
                                result.code = 400
                                result.msg = 'goldMinError'
                            } else {
                                user.msg.gold = user.msg.gold - settlement.pay.gold

                                user.msg.item[r.name] = r.item
                                user.msg.item[r.name].status = r.status
                                user.msg.item[r.name].pay = settlement.pay
                                user.msg.item[r.name].gain = settlement.gain
                                user.msg.item[r.name].score = settlement.score
                                user.msg.item[r.name].model = r.model
                                user.msg.item[r.name].kit = r.kit
                                user.msg.item[r.name].token = this.computeToken(r.item.timeMultiplier, settlement.pay.gold)

                                const jobResult = this.computeJob(user)
                                user.msg.job = jobResult.job
                                user.msg.honor = jobResult.honor

                                this.data.save('user', fs, path.join(__dirname, 'user.json'))

                                result.msg = 'success'
                            }
                        }

                        res.end(JSON.stringify(result))

                        console.log('user_msg_item响应完成', result)
                    })
                } else {
                    result.code = 400
                    result.msg = verifyResult

                    res.end(JSON.stringify(result))
                }
            }
        }

        // 计算+POST处理模式
        this.POSTComputeCommand = info => {
            const { res, queryObj, fs, path } = info

            // 金币 +10
            if (queryObj.type === 'woyaozhuanxiaoqian') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const result = {
                    code: 200,
                    msg: null
                }

                if (verifyResult === 'success') {
                    if (userMsg[0] === 'admin') {
                        const user = this.data.user[userMsg[0]]
                        user.msg.gold += 10
                        this.data.save('user', fs, path.join(__dirname, 'user.json'))
                        result.msg = 'success'
                    } else {
                        result.code = 400
                        result.msg = 'adminError'
                    }
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('woyaozhuanxiaoqian', result)
            }

            // 金币 +20
            if (queryObj.type === 'woyaozhuandaqian') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const result = {
                    code: 200,
                    msg: null
                }

                if (verifyResult === 'success') {
                    if (userMsg[0] === 'admin') {
                        const user = this.data.user[userMsg[0]]
                        user.msg.gold += 100
                        this.data.save('user', fs, path.join(__dirname, 'user.json'))
                        result.msg = 'success'
                    } else {
                        result.code = 400
                        result.msg = 'adminError'
                    }
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('woyaozhuandaqian', result)
            }

            // 点数 +10
            if (queryObj.type === 'woyaoxuexi') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const result = {
                    code: 200,
                    msg: null
                }

                if (verifyResult === 'success') {
                    if (userMsg[0] === 'admin') {
                        const user = this.data.user[userMsg[0]]
                        user.msg.point += 10
                        this.data.save('user', fs, path.join(__dirname, 'user.json'))
                        result.msg = 'success'
                    } else {
                        result.code = 400
                        result.msg = 'adminError'
                    }
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('woyaoxuexi', result)
            }

            // 点数 +100
            if (queryObj.type === 'woyaoduoxuexi') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const result = {
                    code: 200,
                    msg: null
                }

                if (verifyResult === 'success') {
                    if (userMsg[0] === 'admin') {
                        const user = this.data.user[userMsg[0]]
                        user.msg.point += 100
                        this.data.save('user', fs, path.join(__dirname, 'user.json'))
                        result.msg = 'success'
                    } else {
                        result.code = 400
                        result.msg = 'adminError'
                    }
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('woyaoduoxuexi', result)
            }

            // 初始化
            if (queryObj.type === 'wochongshengle') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const result = {
                    code: 200,
                    msg: null
                }

                if (verifyResult === 'success') {
                    if (userMsg[0] === 'admin') {
                        const user = this.data.user[userMsg[0]]

                        user.msg.gold = 0
                        user.msg.point = 0
                        user.skill = {
                            frontend: {
                                framework: 0,
                                language: 0,
                                debug: 0
                            },
                            backend: {
                                framework: 0,
                                language: 0,
                                debug: 0
                            },
                            algorithm: 0,
                            tool: 0,
                            test: 0,
                            design: 0
                        }
                        user.attribute = {
                            code: 0,
                            algorithm: 0,
                            design: 0,
                            lowLevel: 0,
                            review: 0,
                            thinking: 0
                        }

                        this.data.save('user', fs, path.join(__dirname, 'user.json'))

                        result.msg = 'success'
                    } else {
                        result.code = 400
                        result.msg = 'adminError'
                    }
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('wochongshengle', result)
            }

            // 重制
            if (queryObj.type === 'huidaodianfeng') {
                res.writeHead(200, { 'content-type': 'application/json' })

                const { id, password, token } = queryObj
                const userMsg = this.decode(id, password)
                const verifyResult = this.verify(userMsg[0], userMsg[1], this.data.user, token)

                const result = {
                    code: 200,
                    msg: null
                }

                if (verifyResult === 'success') {
                    if (userMsg[0] === 'admin') {
                        const user = this.data.user[userMsg[0]]

                        user.msg.gold = 9999999
                        user.msg.point = 9999999
                        user.msg.job = 'AI工程师'
                        user.msg.honor = '无极限'
                        user.msg.token = 0
                        user.msg.item = {}
                        user.msg.model = '星河'
                        user.msg.kit = '鉴微'
                        user.skill = {
                            frontend: {
                                framework: 50,
                                language: 50,
                                debug: 100
                            },
                            backend: {
                                framework: 50,
                                language: 50,
                                debug: 100
                            },
                            algorithm: 100,
                            tool: 100,
                            test: 100,
                            design: 100
                        }
                        user.attribute = {
                            code: 100,
                            algorithm: 100,
                            design: 100,
                            lowLevel: 100,
                            review: 100,
                            thinking: 100
                        }

                        this.data.save('user', fs, path.join(__dirname, 'user.json'))

                        result.msg = 'success'
                    } else {
                        result.code = 400
                        result.msg = 'adminError'
                    }
                } else {
                    result.code = 400
                    result.msg = verifyResult
                }

                res.end(JSON.stringify(result))

                console.log('huidaodianfeng', result)
            }
        }

        this.setCORSHeader = res => {
            res.setHeader('Access-Control-Allow-Origin', '*')
            res.setHeader('Access-Control-Allow-Methods', 'GET, POST')
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        }
    }

    // 固定因子
    createFixedFactor(id, password) {
        const str = id + password
        let token = 5381

        for (let i = 0; i < str.length; i++) {
            const charCode = str.charCodeAt(i)

            token = (token * 33) ^ charCode
        }

        return token >>> 0
    }

    // 解码
    decode(id, password) {
        let decodeID = false
        let decodePassword = false

        for (let i = 0; i < 13; i++) {
            if (id[i] === '2' && id[i + 1] === '1' && decodeID === false) {
                decodeID = lockEnd(i, id, 'id21')
            }

            if (id[i] === '2' && id[i + 1] === '3' && decodeID === false) {
                decodeID = lockEnd(i, id, 'id23')
            }

            if (password[i] === '4' && password[i + 1] === '5' && decodePassword === false) {
                decodePassword = lockEnd(i, password, 'password45')
            }

            if (password[i] === '6' && password[i + 1] === '7' && decodePassword === false) {
                decodePassword = lockEnd(i, password, 'password67')
            }

            if (decodeID !== false && decodePassword !== false) break
        }

        return [decodeID, decodePassword]

        function lockEnd(index, str, type) {
            const statusCode = type[type.length - 2] + type[type.length - 1]
            const status = type[0] === 'i' && type[1] === 'd' ? 'id' : 'password'
            let result = ''

            for (let i = index + 2; i < str.length; i++) {
                result += str[i]

                if (status === 'id') {
                    if (statusCode === '21' && str[i] === '0' && str[i + 1] === '9') {
                        result = result.slice(0, -1)
                        break
                    }

                    if (statusCode === '23' && str[i] === '9' && str[i + 1] === '0') {
                        result = result.slice(0, -1)
                        break
                    }
                }

                if (status === 'password') {
                    if (statusCode === '45' && str[i] === '0' && str[i + 1] === '9') {
                        result = result.slice(0, -1)
                        break
                    }

                    if (statusCode === '67' && str[i] === '9' && str[i + 1] === '0') {
                        result = result.slice(0, -1)
                        break
                    }
                }
            }

            return result
        }
    }

    // 验证账号
    verify(id, password, user, token = null) {
        let result = false

        if (id in user === false) {
            result = 'idError'
        } else {
            const userInfo = user[id]

            if (userInfo.password !== password) {
                result = 'passwordError'
            } else {
                if (token !== null) {
                    if (token === userInfo.token && (Date.now() - userInfo.status <= 30 * 60 * 1000)) {
                        result = 'success'
                    } else {
                        if (token !== userInfo.token) {
                            result = 'tokenError'
                        } else {
                            result = 'tokenExpired'
                        }
                    }
                } else {
                    result = 'success'
                }
            }
        }

        return result
    }

    // path解析
    parsePath(path, data) {
        const pathList = path.split('-')

        let result = data

        for (let key of pathList) {
            if (Array.isArray(result)) {
                if (Number.isNaN(Number(key))) {
                    console.error('你在数组中使用非下标读取数据')

                    return false
                } else {
                    result = result[key]
                }
            } else {
                result = result[key]
            }
        }

        return result
    }

    // 获取post数据
    getPostData(req) {
        const p = new Promise((resolve, reject) => {
            let postData = ''

            req.on('data', chunk => {
                postData += chunk.toString()
            })

            req.on('end', () => {
                try {
                    const data = JSON.parse(postData)

                    resolve(data)
                } catch (e) {
                    reject(e)
                }
            })
        })

        return p
    }

    // 计算项目数据
    computeItem(user, task, models, kits) {
        const { model: modelName, kit: kitName, item } = task
        let minute = 1// 时间基准
        let gold = 150 // 金币基准
        let point = 1 // 点数基准
        let model = undefined
        let kit = undefined
        const settlement = {
            pay: {
                gold: null,
                minute: null
            },
            gain: {
                gold: null,
                point: null
            },
            score: null
        }

        for (let item of kits) {
            if (item.name === kitName) {
                kit = item

                break
            }
        }

        for (let item of models) {
            if (item.name === modelName) {
                model = item

                break
            }
        }

        minute = Math.round(minute * item.timeMultiplier * model.speedMultiplier * 10) / 10
        gold = kit.gold

        let goldModel = model.goldMultiplier

        if (kit.type === 'cli') {
            let count = 0
            const skillKeyList = Object.keys(kit.skill)

            for (key of skillKeyList) {
                if (key === 'frontend') {
                    const frontendKeyList = Object.keys(kit.skill[key])
                    const userFrontend = user.skill.frontend

                    for (let frontendKey of frontendKeyList) {
                        if (userFrontend[frontendKey] < kit.skill[key][frontendKey]) {
                            count += kit.skill[key][frontendKey] - userFrontend[frontendKey]
                        }
                    }

                    continue
                }

                if (key === 'backend') {
                    const backendKeyList = Object.keys(kit.skill[key])
                    const userBackend = user.skill.backend

                    for (let backendKey of backendKeyList) {
                        if (userBackend[backendKey] < kit.skill[key][backendKey]) {
                            count += kit.skill[key][backendKey] - userBackend[backendKey]
                        }
                    }

                    continue
                }

                if (user.skill[key] < kit.skill[key]) {
                    count += kit.skill[key] - user.skill[key]
                }
            }

            const attributeKeyList = Object.keys(kit.attribute)

            for (let key of attributeKeyList) {
                if (user.attribute[key] < kit.attribute[key]) {
                    count += kit.attribute[key] - user.attribute[key]
                }
            }

            if (count !== 0) {
                const multiple = count / 100

                goldModel += goldModel + multiple
            }
        }

        gold += Math.round(100 * goldModel * 100) / 100

        settlement.pay.gold = gold
        settlement.pay.minute = minute

        const skillKeyList = Object.keys(item.skill)

        let count = 0
        let userProint = 0

        for (let key of skillKeyList) {
            if (key === 'frontend') {
                const frontendKeyList = Object.keys(item.skill[key])
                const userFrontend = user.skill.frontend

                for (let frontendKey of frontendKeyList) {
                    if (userFrontend[frontendKey] < item.skill[key][frontendKey]) {
                        count += item.skill[key][frontendKey] - userFrontend[frontendKey]
                    } else {
                        userProint += userFrontend[frontendKey]
                    }
                }

                continue
            }

            if (key === 'backend') {
                const backendKeyList = Object.keys(item.skill[key])
                const userBackend = user.skill.backend

                for (let backendKey of backendKeyList) {
                    if (userBackend[backendKey] < item.skill[key][backendKey]) {
                        count += item.skill[key][backendKey] - userBackend[backendKey]
                    } else {
                        userProint += userBackend[backendKey]
                    }
                }

                continue
            }

            if (user.skill[key] < item.skill[key]) {
                count += item.skill[key] - user.skill[key]
            } else {
                userProint += user.skill[key]
            }
        }

        const attributeKeyList = Object.keys(item.attribute)

        for (let key of attributeKeyList) {
            if (user.attribute[key] < item.attribute[key]) {
                count += item.attribute[key] - user.attribute[key]
            } else {
                userProint += user.attribute[key]
            }
        }

        settlement.gain.gold = 150// 最低奖励金币
        settlement.gain.point = point // 最低奖励点数
        settlement.score = 60 // 分数

        if (count !== 0) {
            settlement.score = '不合格'
        } else {
            const max = 1400

            const score = Math.floor(item.passingScore / (max / 100)) + Math.floor(userProint / (max / 100) - 60)

            settlement.score = score
            settlement.gain.gold = settlement.gain.gold * score
            settlement.gain.point = settlement.gain.point * score
        }

        return settlement
    }

    // 计算token
    computeToken(level, gold) {
        const START_VALUE = 10000000
        const newGold = gold
        let result = START_VALUE * level

        const randomNum = Math.floor(Math.random() * (40 - 2) + 2)
        const goldToken = newGold + 1000000 * randomNum

        result += goldToken

        return result
    }

    // 计算头衔与职业
    computeJob(user) {
        const { item } = user.msg
        const keyList = Object.keys(item)
        const taskClass = {
            softwareDevelopment: ['软件开发', 0],
            backendDevelopment: ['后端开发', 0],
            toolDevelopment: ['工具开发', 0],
            webDevelopment: ['Web开发', 0],
            mobileDevelopment: ['移动开发', 0],
            multiPlatformDevelopment: ['多平台开发', 0],
            gameDevelopment: ['游戏开发', 0],
            systemDevelopment: ['系统开发', 0],
            embeddedDevelopment: ['嵌入式开发', 0],
            aIDevelopment: ['AI开发', 0]
        }

        for (const key of keyList) {
            const taskName = item[key].taskName
            for (const [_, value] of Object.entries(taskClass)) {
                if (value[0] === taskName) {
                    value[1]++
                    break
                }
            }
        }

        const taskClassKeyList = [...Object.keys(taskClass)]
        const len = taskClassKeyList.length

        for (let i = 0; i < len - 1; i++) {
            for (let j = 0; j < len - 1 - i; j++) {
                if (taskClass[taskClassKeyList[j]][1] > taskClass[taskClassKeyList[j + 1]][1]) {
                    [taskClassKeyList[j], taskClassKeyList[j + 1]] = [taskClassKeyList[j + 1], taskClassKeyList[j]]
                }
            }
        }

        const lastKey = taskClassKeyList[taskClassKeyList.length - 1]
        const secondLastKey = taskClassKeyList[taskClassKeyList.length - 2]
        const L1 = taskClass[lastKey]
        const L2 = taskClass[secondLastKey]

        const result = { job: null, honor: null }

        const frontend = ['Web开发', '移动开发', '多平台开发']
        const backend = ['后端开发', '系统开发', '嵌入式开发', '工具开发', '游戏开发']

        if (L1[0] === 'AI开发') {
            result.job = 'AI工程师'
        } else if (L1[0] === '软件开发') {
            result.job = '软件开发'
        } else if (frontend.includes(L1[0])) {
            result.job = (L2[1] !== 0 && backend.includes(L2[0])) ? '全栈开发' : '前端开发'
        } else {
            result.job = (L2[1] !== 0 && frontend.includes(L2[0])) ? '全栈开发' : '后端开发'
        }

        const total = keyList.length
        if (total <= 9) result.honor = '学徒一枚'
        else if (total <= 49) result.honor = '新锐'
        else if (total <= 99) result.honor = '中级'
        else if (total <= 149) result.honor = '高级'
        else if (total <= 199) result.honor = '工程师'
        else result.honor = '无极限枚'

        return result
    }

    // 计算attribute加点
    computeAttribute(type, data, user) {
        const result = {
            status: 'pedding',
            gold: null,
            point: null,
            err: null
        }

        const startPoint = 1
        const startGold = 100

        const attribute = user.attribute
        const { target, value } = data
        const level = attribute[target]
        const multiple = Math.floor(level / 10) - 1
        const gold = Math.round(startGold * 1.2 ** multiple)
        const point = Math.round(startPoint * 2 ** multiple)

        if (value !== 1) {
            result.status = 'end'
            result.err = 'valueError'
        }

        if (type === 'add' && result.status === 'pedding') {
            if (level + 1 > 100) {
                result.status = 'end'
                result.err = 'maxError'
            } else {
                result.status = 'end'
                result.gold = gold
                result.point = point
            }
        }

        if (type === 'min' && result.status === 'pedding') {
            if (level - 1 < 0) {
                result.status = 'end'
                result.err = 'minError'
            } else {
                result.status = 'end'
                result.gold = Math.floor(gold / 2)
                result.point = Math.floor(point / 2)
            }
        }

        delete result.status

        return result
    }

    // 计算skill加点
    computeSkill(type, data, user) {
        const result = {
            status: 'pedding',
            gold: null,
            point: null,
            err: null
        }

        const startProint = 1
        const startGolb = 100

        const skill = user.skill
        const { target, value } = data
        const newTarget = target.split('-')
        const level = newTarget.length === 1 ? skill[newTarget[0]] : skill[newTarget[0]][newTarget[1]]
        const multiple = Math.floor(level / 10) - 1
        const point = Math.round(startProint * 2 ** multiple)
        const gold = Math.round(startGolb * 1.2 ** multiple)

        if (value !== 1) {
            result.status = 'end'
            result.err = 'valueError'
        }

        if (type === 'add' && result.status === 'pedding') {
            let maxLevel = 100

            if (newTarget.length > 1) {
                if (newTarget[1] === 'debug') {
                    maxLevel = 100
                } else {
                    maxLevel = 50
                }
            } else {
                maxLevel = 100
            }

            if (level + 1 > maxLevel) {
                result.status = 'end'
                result.err = 'maxError'
            } else {
                result.status = 'end'
                result.point = point
                result.gold = gold
            }
        }

        if (type === 'min' && result.status === 'pedding') {
            if (level - 1 < 0) {
                result.status = 'end'
                result.err = 'minError'
            } else {
                result.status = 'end'
                result.gold = gold
                result.point = point
            }
        }

        delete result.status

        return result
    }
}