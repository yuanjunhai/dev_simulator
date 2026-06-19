# Dev\_Simulator

> 体验开发者面对的日常和挑战

一个基于 HTML + CSS + JS 开发的 Web 游戏，采用自研 ViewLinkData v0.0.1 SPA 框架，零运行时依赖，通过简化的开发流程让玩家体验开发者的日常工作和挑战。

## ✨ 功能特性

- 🎮 **沉浸式游戏体验** - 模拟真实的开发工作流程
- 🎯 **简化开发流程** - 通过简化开发流程体验开发
- 🖥️ **桌面端应用** - 720px 以上桌面浏览器（暂不支持移动端）
- ⚡ **零构建工具** - 原生 ES Modules，无 Webpack/Vite 等

## 📁 项目结构

```
dev_simulator/
├── server/                    # 后端服务
│   ├── server.js              # HTTPS 服务器入口
│   ├── tools.js               # ApiKit 业务逻辑
│   └── *.json                 # 数据文件（user/taskList/kit/model）
├── src/
│   ├── components/            # 10 个游戏组件
│   ├── script/
│   │   └── viewLinkData.js    # 自研 ViewLinkData 框架
│   ├── style/                 # 10 个 CSS 文件
│   └── index.html             # 游戏主页面
├── .gitignore                 # Git 忽略文件配置
├── AGENTS.md                  # 开发规范文档
├── LICENSE                    # MIT 许可证
├── README.md                  # 项目说明文档
└── 更新日志.md                # 更新日志
```

## 🛠️ 技术栈

- Node.js v25.9.0
- ViewLinkData v0.0.1（自研 SPA 框架）
- 零构建工具 / 零运行时依赖 / 强制 HTTPS

## 🎯 游戏玩法

登录后从任务市场选择开发任务，挂机等待完成，结算获得金币与计算力，
用于升级技能/属性、购买 LLM 模型与装备，逐步解锁更高难度的任务。

## ⚡️ 启动

1. 下载项目到本地
2. 在 `server/` 目录下放置自签证书 `cert.pem` 和 `key.pem`
3. 在项目根目录执行 `node server/server.js` 启动服务器
4. 打开浏览器访问 `https://localhost:3000` 即可体验游戏

默认账号：`admin` / 密码：`123456`（可直接登录）

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

***

**开发者模拟器** - 让你在游戏中体验程序员的快乐与烦恼 😄
