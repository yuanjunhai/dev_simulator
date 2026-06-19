const https = require('https')
const fs = require('fs')
const path = require('path')
const ApiKit = require('./tools.js')
const apiKit = new ApiKit()
const dataPathList = ['user.json', 'taskList.json', 'kit.json', 'model.json']
const data = {}

dataPathList.forEach(item => {
    const filePath = path.join(__dirname, item)
    data[item.split('.')[0]] = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
})

apiKit.init(data)

// 端口
const PORT = 3000

console.log('-----------我是服务器脚本，我即将启动服务器------------')

// 生成证书
const keyPath = path.join(__dirname, 'key.pem')
const certPath = path.join(__dirname, 'cert.pem')
const options = {}

if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    options.key = fs.readFileSync(keyPath)
    options.cert = fs.readFileSync(certPath)
} else {
    throw new Error('证书文件不存在')
}

// 服务器
https.createServer(options, (req, res) => {
    const { method } = req
    const parsedUrl = new URL(req.url, `https://${req.headers.host}`)
    const { pathname } = parsedUrl

    // 设置CORS头
    apiKit.setCORSHeader(res)

    console.log('-----------我是服务器，我已收到请求------------', method)

    if (method === 'OPTIONS') {
        res.writeHead(204)
        res.end()
    }

    if (method === 'GET') {
        console.log('---------收到请求GET-----------', parsedUrl.pathname)
        const queryObj = Object.fromEntries(parsedUrl.searchParams)

        if (pathname === '/') {
            apiKit.parsePublic({
                pathname,
                res,
                path,
                fs
            })
        }

        if (pathname.endsWith('.js')) {
            apiKit.parsePublic({
                pathname,
                res,
                path,
                fs
            })
        }

        if (pathname.endsWith('.css')) {
            apiKit.parsePublic({
                pathname,
                res,
                path,
                fs
            })
        }

        // 控制台
        if (pathname === '/command') {
            apiKit.POSTComputeCommand({
                res,
                req,
                path,
                queryObj,
                fs
            })
        }

        if (pathname === '/api') {
            apiKit.parseGETAPI({
                res,
                path,
                queryObj,
                fs
            })
        }
    }

    if (method === 'POST') {
        const queryObj = Object.fromEntries(parsedUrl.searchParams)
        console.log('---------收到请求POST-----------', parsedUrl.pathname, queryObj)

        // 小数据
        if (pathname === '/api') {
            apiKit.parsePOSTAPI({
                res,
                req,
                path,
                queryObj,
                fs
            })
        }
    }
}).listen(PORT)

// 提醒服务器启动成功
console.log('服务器启动成功，端口：', PORT)