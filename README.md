# GREE-ORDER-MONOREPO

# 技术栈

react@17.0.2 + redux@4.2 + axios + antd@4.21.3 + es6 + typescript + sass + vite

# 项目拉取后需下载安装插件

TSLint

# 安装项目特定依赖
pnpm --filter gree-oms add antd @antv/x6

# 环境启动变量、示例

pnpm run dev:oms  
pnpm run qa:shopping 
pnpm run uat:oms  

# 运行测试
pnpm test

# 打包构建
pnpm --filter gree-oms run build:dev

# 目录结构(仅列出重要目录)
gree-monorepo/
├── packages/
│   ├── oms/
│   │   ├── src/
│   │   │   ├── api 接口封装  
│   │   │   ├── assets 静态文件，图片或公共样式等  
│   │   │   ├── components 公共模块  
│   │   │   ├── hooks 自定义 hook  
│   │   │   ├── router 路由封装  
|   │   │   │   ├── index.tsx 默认路由及动态路由处理  
|   │   │   │   ├── dynamic-routes.ts 请求结果返回菜单权限渲染对应路由信息  
│   │   │   ├── store 状态管理（redux）  
│   │   │   ├── types 组件或文件类型声明  
│   │   │   ├── utils 公共函数( lodash 文档地址：https://www.lodashjs.com )  
│   │   │   ├── views 各组件目录  
│   │   │   ├── _\*\*（模块名称）  
│   │   │   ├── index.tsx 组件  
│   │   │   ├── _.modules.scss (样式隔离)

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
