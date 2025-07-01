# GREE-ORDER-MONOREPO
采用 Monorepo 架构统一管理两个核心应用：
·OMS (Order Management System) - 订单管理后台系统
·Shopping - 前端商城应用

# 技术栈

react@17.0.2 + redux@4.2 + axios + antd@4.21.3 + es6 + typescript + sass + vite

# 环境要求
Node.js: 18.x 或更高
PNPM: 7.x 或更高
Git: 2.30.x 或更高

# 项目拉取后需下载安装插件

TSLint

# 安装
pnpm install
pnpm --filter gree-oms add antd @antv/x6  # 安装项目特定依赖

# 环境启动变量、示例

pnpm run dev:oms  
pnpm run qa:shopping 
pnpm run uat:oms  

# 运行测试
pnpm test
pnpm --filter oms test # 测试 OMS 项目
pnpm --filter shopping test # 测试 Shopping 项目

# 打包构建
pnpm --filter gree-oms run build:dev
pnpm --filter gree-shopping run build:dev 
pnpm build:dev   # 构建所有项目开发环境

# 目录结构(仅列出重要目录)
gree-order-monorepo/
├── packages/               # 子项目目录
│   ├── oms/                # 订单管理系统 (端口:3000)
│   │   ├── src/            # 源代码
│   │   ├── .env.*          # 环境变量文件
│   │   ├── vite.config.ts  # Vite 配置
│   │   ├── tsconfig.json   # TS 配置
│   │   └── package.json    # 项目配置
│   │
│   └── shopping/           # 商城应用 (端口:3001)
│       ├── src/            # 源代码
│       ├── .env.*          # 环境变量文件
│       ├── vite.config.ts  # Vite 配置
│       ├── tsconfig.json   # TS 配置
│       └── package.json    # 项目配置
│
├── .husky/                 # Git 钩子配置
├── .gitignore              # Git 忽略规则
├── .npmrc                  # PNPM 配置
├── Jenkinsfile             # CI/CD 流水线配置
├── package.json            # 根项目配置
├── pnpm-workspace.yaml     # Monorepo 工作区配置
├── tsconfig.base.json      # TS 基础配置
└── README.md               # 项目文档

# 代码提交规范

提交类型 描述  
feat: 新功能（feature），表示从无到有，新增的功能  
fix: 修补 bug  
docs: 文档（documentation）  
style: 样式（不影响代码运行的改动）  
refactor: 重构（既不是新增功能，也不是修改 bug 的代码改动），或者增强逻辑功能  
test: 增加测试，一般是单测和功能代码一起提交用 feat，但若后面补一些单测，用这个  
chore: 构建过程或辅助工具的变动，比如：pom、Dockfile 等文件的改动  
revert: 代码回退

# 命名规范

总要: 如需简写需要可以快速解读命名、超过两个单词的命名  
1.文件命名(文件夹、组件、ts、scss 等文件)  
统一使用中横线命名  
正确示例: form-views  
错误示例: formViews  
2.常量命名  
采用大写下横线连接  
正确示例: REACT_APP_ENV  
错误示例: ReactAppEnv

# 备注

接口、常量禁止重复声明，使用前先全局查询一次、如已存在直接调用
对于接口请求的按钮操作、必须加上防抖
