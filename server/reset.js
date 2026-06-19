const fs = require('fs')
const path = require('path')

const initialUser = {
    "admin": {
        "username": "admin",
        "password": "123456",
        "token": "2553086477",
        "status": 1781316320027,
        "msg": {
            "gold": 9964148,
            "job": "无限制",
            "honor": "高级开发",
            "token": 0,
            "item": {},
            "point": 10001743,
            "model": "星河",
            "kit": "鉴微"
        },
        "skill": {
            "frontend": {
                "framework": 50,
                "language": 50,
                "debug": 100
            },
            "backend": {
                "framework": 50,
                "language": 50,
                "debug": 100
            },
            "algorithm": 100,
            "tool": 100,
            "test": 100,
            "design": 100
        },
        "attribute": {
            "code": 100,
            "algorithm": 100,
            "design": 100,
            "lowLevel": 100,
            "review": 100,
            "thinking": 100
        }
    },
    "001": {
        "username": "001",
        "password": "kekeke",
        "token": "941684474",
        "status": 1779793836593,
        "msg": {
            "gold": 0,
            "job": "前端开发",
            "honor": "学徒一枚",
            "token": 0,
            "item": {},
            "point": 0,
            "model": "苔痕",
            "kit": "慧羽"
        },
        "skill": {
            "frontend": {
                "framework": 0,
                "language": 0,
                "debug": 0
            },
            "backend": {
                "framework": 0,
                "language": 0,
                "debug": 0
            },
            "algorithm": 0,
            "tool": 0,
            "test": 0,
            "design": 0
        },
        "attribute": {
            "code": 0,
            "algorithm": 0,
            "design": 0,
            "lowLevel": 0,
            "review": 0,
            "thinking": 0
        }
    }
}

const filePath = path.join(__dirname, 'user.json')
fs.writeFileSync(filePath, JSON.stringify(initialUser, null, 4), 'utf8')

console.log('user.json 已重置')