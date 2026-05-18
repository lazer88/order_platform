# 产品-前端 AI 协同工作手册

本手册面向产品经理、业务方及非专职前端同事，说明如何在本仓库（**gree-order-monorepo**，商用订单前端 Monorepo）中与 AI 安全、高效地协同。**具体代码风格、目录约定与 Agent 行为细则**以同目录下的《Agent 前端开发规范》为准；协同前请让 AI 阅读或引用该文档（Cursor 中可用 `@Agent前端开发规范.md`）。**凡涉及终端命令**，若你不熟悉命令行，可直接使用 **第二节「0. 不熟悉命令行时如何协作」** 及各小节中的 **「交给 AI（可复制）」** 整段提示词交给 Cursor Agent 执行。

---

## 一、文档关系与适用范围

| 文档                       | 用途                                                         |
| -------------------------- | ------------------------------------------------------------ |
| **本手册**                 | 环境准备、流程闭环、Prompt 习惯、账户与协作安全              |
| **《Agent 前端开发规范》** | gree-order-monorepo 技术栈、Monorepo 子包路径、API/样式/Git 约定、Lint 与参考文件路径 |

**若两处表述不一致**：以仓库内真实配置为准——根目录 `.prettierrc`、`.eslintrc.js`、`tsconfig.base.json`，以及**当前子包**（如 `packages/oms`）的 `vite.config.ts`、`tsconfig.json`、`package.json` 和**当前业务模块邻近文件**的写法优先。

---

## 二、基础环境与工程配置

> **目标：** 本地环境与团队一致，减少「在我机器上能跑」类问题。

### 0. 不熟悉命令行时如何协作

若你**很少使用终端**，可优先用 **Cursor** 打开本仓库（或空窗口并指向正确文件夹），在对话里 **@本手册** 或 **@《Agent 前端开发规范》**，把下文各处的 **「交给 AI」** 整段复制给 AI，由其在**已授权终端**的环境下代为执行或给出逐步说明。

**请注意：**

-   发送给 AI 前，自行把提示词里的占位符（如 `<仓库地址>`、`<分支名>`）换成真实值；**不要**在对话中粘贴 Git 密码、Token、私钥等敏感信息。
-   **系统类型**请在提示词里写清楚 **macOS** 或 **Windows**，便于 AI 选用正确命令（例如 Windows 上 nvm 为 nvm-windows）。
-   安装 **Git / nvm / Node 安装包** 等图形向导类操作，AI 无法替你点「下一步」时，可请 AI **用文字列出每一步要点**，你在本机完成安装后再让 AI 执行校验命令。

---

### 1. 底层工具链

以下为 **macOS** 与 **Windows** 的常见安装方式；链接以官方为准，若打不开请在公司网络环境下重试或让 IT 协助。

#### 1.1 Git（版本管理）

| 系统        | 安装方式                                                                                                                                                                                                                                                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **macOS**   | **方式 A（安装包）：** 打开 [Git 官方下载页](https://git-scm.com/downloads)，选择 macOS，下载并运行安装向导。<br>**方式 B（Homebrew）：** 已安装 [Homebrew](https://brew.sh/) 时，在终端执行：`brew install git`<br>**方式 C（Xcode 命令行工具）：** 终端执行 `xcode-select --install`，按提示安装（内含 `git`，适合轻量使用）。 |
| **Windows** | 打开 [Git for Windows 下载页](https://git-scm.com/downloads)，选择 Windows，下载 **64-bit Git for Windows Setup**，运行安装程序；安装选项保持默认一般即可，注意勾选 **「Git Bash Here」** 便于在文件夹右键打开终端。                                                                                                             |

**交给 AI（可复制，macOS 用 Homebrew 安装或升级 Git）：**

> 我是非开发职能岗位，不熟悉命令行，系统为 **macOS**。请检查是否已安装 Homebrew（`brew --version`）；若未安装，请给出从 [brew.sh](https://brew.sh/) 安装的一条官方推荐命令及注意事项。若已有 Homebrew，请执行 `brew install git` 或 `brew upgrade git`（视情况选择），最后执行 `git --version` 并把结果告诉我。

安装完成后，在 **终端（macOS：Terminal / iTerm；Windows：Git Bash 或 PowerShell）** 中确认：

```bash
git --version
```

**交给 AI（可复制，仅检查 Git 是否已安装）：**

> 我是非开发职能岗位，不熟悉命令行，系统为 **<macOS 或 Windows>**。请在终端执行 `git --version`，把输出原样贴给我，并一句话说明是否算安装成功。

**首次配置身份（两系统命令相同）：**

```bash
git config --global user.name "YourName"
git config --global user.email "YourEmail"
```

**交给 AI（可复制）：**

> 我是非开发职能岗位，不熟悉命令行。当前系统为 **<macOS 或 Windows>**，已在 Cursor 打开本机环境。请用终端依次执行：`git --version`；若 Git 已安装，再执行（我会把下面两行里的姓名、邮箱改成自己的后再发你，你执行时不要改动引号内内容）：  
> `git config --global user.name "YourName"`  
> `git config --global user.email "YourEmail"`  
> 最后执行 `git config --global --get-regexp user\.`，把输出结果和是否成功说明一下。

#### 1.2 nvm（Node 多版本切换，推荐）

**若已安装 nvm，可跳过下一节「从官网单独安装 Node.js」**，仅用 nvm 安装团队约定的 Node 版本即可。

| 系统              | 说明与安装                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **macOS / Linux** | 使用 **[nvm-sh / nvm](https://github.com/nvm-sh/nvm)**。安装步骤与**最新**脚本地址以仓库首页 **Installing and updating** 为准；安装完成后**关闭并重新打开终端**，或按安装提示 `source` 配置文件，再执行 `command -v nvm` 确认已加载。常见一键安装命令见本表下方代码块（版本号以官方 README 为准）。                                                                                   |
| **Windows**       | 使用 **[nvm-windows](https://github.com/coreybutler/nvm-windows)**（与 macOS 上的 nvm **不是**同一项目）。**下载：** 打开 [nvm-windows Releases](https://github.com/coreybutler/nvm-windows/releases)，下载 **`nvm-setup.exe`** 并安装。**注意：** 若本机已单独安装过 Node，安装器可能提示先卸载；按向导处理即可。安装完成后打开**新的** PowerShell 或 CMD，执行 `nvm version` 确认。 |

macOS / Linux 一键安装示例（请与 [nvm 官方 README](https://github.com/nvm-sh/nvm#installing-and-updating) 中的版本号核对后执行；若链接失效请从 README 复制最新命令）：

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
```

**交给 AI（可复制，macOS / Linux 安装 nvm）：**

> 我是非开发职能岗位，不熟悉命令行，系统为 **macOS（或 Linux）**。请根据官方文档确认当前推荐的 nvm 安装命令；若我尚未安装 nvm，请给出应复制执行的一条命令（或分步说明），并说明执行后如何新开终端验证 `command -v nvm`。不要假设我已配置 shell 配置文件，如需 `source` 请写明路径。

**交给 AI（可复制，Windows 安装 nvm-windows）：**

> 我是非开发职能岗位，不熟悉命令行，系统为 **Windows**。请用文字说明如何从 [nvm-windows Releases](https://github.com/coreybutler/nvm-windows/releases) 下载并安装 `nvm-setup.exe`，以及安装后如何在 **新的** PowerShell 里执行 `nvm version` 验证。若检测到已安装独立 Node 可能与 nvm 冲突，请说明应如何处理。

**安装 Node（nvm 与 nvm-windows 命令一致，示例）：**

```bash
nvm install 18.20.4
nvm use 18.20.4
node -v
npm -v
```

具体主版本号以团队约定或 `package.json` / 文档为准，勿与上例数字强行绑定。

**交给 AI（可复制，用 nvm 安装并切换 Node）：**

> 我是非开发职能岗位，不熟悉命令行。系统为 **<macOS / Windows>**，已安装 nvm（Windows 则为 nvm-windows）。请在本仓库根目录或任意目录执行：先 `nvm list` 或 `nvm ls` 看已有哪些版本；请使用团队约定的 Node 主版本 **18**（本仓库 `README.md` 要求 **18.x 或更高**），执行 `nvm install <具体版本号>` 与 `nvm use <具体版本号>`（版本号你根据团队约定推断，不确定时列出可选方案问我）。最后执行 `node -v`、`npm -v`，并确认是否已安装 **pnpm 7+**（`pnpm -v`），把输出贴给我。

#### 1.3 Node.js（未使用 nvm 时）

| 系统                | 安装方式                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **macOS / Windows** | 打开 [Node.js 官网下载页](https://nodejs.org/)，下载 **LTS（长期支持）** 安装包（`.pkg` 或 `.msi`），按向导安装。安装后在终端执行 `node -v`、`npm -v` 确认。 |

**交给 AI（可复制，校验独立安装的 Node）：**

> 我是非开发职能岗位，未使用 nvm，已用官网安装包装好 Node。请在终端执行 `node -v` 和 `npm -v`，把输出告诉我，并说明是否满足本仓库要求（**Node.js 18.x 或更高**，见根目录 `README.md`）。

#### 1.4 pnpm（本仓库包管理器，必装）

本仓库为 **pnpm workspace** Monorepo，**不使用**根目录 `npm install`。需先安装 **pnpm 7.x 或更高**（与 `README.md` 一致）。

| 系统                | 安装方式                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **macOS / Windows** | 已安装 Node 后，在终端执行：`npm install -g pnpm`；或见 [pnpm 官方安装文档](https://pnpm.io/installation)。安装后执行 `pnpm -v` 确认。 |

**交给 AI（可复制，安装并校验 pnpm）：**

> 我是非开发职能岗位，不熟悉命令行，系统为 **<macOS 或 Windows>**。请检查是否已安装 pnpm（`pnpm -v`）；若未安装，请给出适合我系统的安装方式（优先 `npm install -g pnpm`），安装后再执行 `pnpm -v` 并把结果告诉我。

#### 1.5 进入 gree-order-monorepo 工程

克隆仓库后，在 **Monorepo 根目录**（含 `pnpm-workspace.yaml` 与根 `package.json` 的那一层）执行：

```bash
pnpm install
```

**交给 AI（可复制，安装项目依赖）：**

> 我是非开发职能岗位，不熟悉命令行。请在 Cursor 中打开 **gree-order-monorepo 仓库根目录**（含 `pnpm-workspace.yaml` 的那一层，不是 `packages/oms` 子目录），在终端执行 `pnpm install`。若报错，请根据完整报错分析原因并给出下一步（例如 Node 版本、pnpm 版本、网络、镜像），不要让我猜命令。

### 2. 目录与克隆

-   **建议：** 在固定 `Workspace` 下管理多仓（例如 `Gitlab/` 子目录）。
-   **克隆：** `git clone <仓库地址>`（各仓 HTTPS 见下方**多仓对照表**）。

**交给 AI（可复制，克隆仓库）：**

> 我是非开发职能岗位，不熟悉命令行。我要把远程仓库克隆到本机目录 **<例如 ~/Workspace/Gitlab>**（请替换成我希望的父目录路径）。请给出应执行的 `git clone` 完整命令；**本仓库（商用订单 Monorepo）** 的 HTTPS 地址见本手册 **第二节「2. 目录与克隆」多仓对照表**（`https://ds-git.gree.com:8888/business_order/frontend/gree-order-monorepo.git`），若克隆其它仓也用表中对应地址。仓库地址**勿含密码**。克隆完成后请说明如何在 Cursor 里「打开文件夹」——**须打开 Monorepo 根目录**（含 `pnpm-workspace.yaml`），不要只打开 `packages/oms` 等子目录。

**交给 AI（可复制，同步最新代码）：**

> 我是非开发职能岗位，不熟悉命令行，已在 Cursor 打开 gree-order-monorepo 仓库根目录。请在仓库根目录执行 `git status` 和 `git pull`，把结果说明一下；若有冲突或需要登录，用文字告诉我该怎么配合（不要让我猜命令）。

**多仓对照（公司内部 Git，克隆需公司网络与账号；地址以仓库实际为准）：**

| 项目名称                           | 克隆地址 (HTTPS)                                                               | 说明                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| **商用订单（gree-order-monorepo）** | `https://ds-git.gree.com:8888/business_order/frontend/gree-order-monorepo.git` | **本手册默认仓库**；Monorepo，含 `packages/oms`、`packages/shopping` 与 `shared/`     |
| **CRM 系统（gree-crm）**           | `https://ds-git.gree.com:8888/crm/front/gree-crm.git`                          | CRM 前端（独立单仓，非本 Monorepo）                                                     |
| **统一用户管理平台（gree-rms）**   | `https://ds-git.gree.com:8888/crm/front/gree-rms.git`                          | 统一用户与权限相关前端                                                                  |
| **统一业务中台（message-center）** | `https://ds-git.gree.com:8888/crm/front/message-center.git`                    | 消息中心等中台能力前端                                                                  |

克隆示例：`git clone <上表中的 HTTPS 地址>`。与 AI 协同时除仓库名外，请写明**当前子包**（如 `packages/oms`）及业务路径（如 `packages/oms/src/views/finance/...`）。

**本仓库主要目录（便于写 Prompt）：**

```
gree-order-monorepo/          ← Cursor 应打开此层
├── packages/
│   ├── oms/                  ← 订单管理后台（业务多在 src/views/）
│   └── shopping/             ← 商城前端
├── shared/                   ← 跨子包共享（如 deps、工具）
├── pnpm-workspace.yaml
└── package.json              ← 根脚本：dev:oms、dev:shopping、lint 等
```

### 3. 账户与安全

-   **凭据：** 禁止在 AI 对话、截图、文档中**明文**发送账号密码或 Token。
-   **Git 凭据：** 首次 `git pull` 等操作若弹窗要求登录，按公司规范选择凭据保存方式，勿将密码写入仓库文件。

---

## 三、gree-order-monorepo 技术栈速览（给 Prompt 用）

与 AI 对话时请**固定**下列事实，避免误用 Vue / CRM 单仓习惯（本仓为 **React Monorepo**，不是 Vue）：

| 类别       | 选型                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 仓库结构   | **pnpm workspace**；主业务子包 **`packages/oms`**（订单管理后台）、**`packages/shopping`**（商城前端）；公共代码 **`shared/`** |
| 框架       | React 17、TypeScript（`strict: true`）                                                                                               |
| 构建       | Vite 6、`@vitejs/plugin-react`（各子包 `vite.config.ts`）                                                                            |
| UI         | Ant Design 5（经 **`@shared/deps/antd`** 引入）；组件样式优先 **`*.module.scss`**                                                    |
| 路由       | `react-router-dom` v6；业务页由布局内 `import.meta.glob` 按 `src/views/**/index.tsx` 懒加载                                        |
| 状态       | Redux Toolkit + `react-redux`                                                                                                        |
| 表单       | 须走 **`@/components/form-render`**（form-render + schema），**禁止**以 antd `Form` 为主方案搭新表单                                 |
| 依赖引入   | React / antd / ahooks 等优先 **`@shared/deps/*`**；`className` 拼接用 **`cx`（classnames）**                                         |
| 路径别名   | 以当前子包为准：`@/` → 该包 `src/`（如 `packages/oms/src`）；`@shared/` → 仓库根 `shared/`                                          |

**子包与本地端口（以各包 `vite.config.ts` 为准）：**

| 子包      | 说明           | 开发命令（在 Monorepo 根目录） | 默认端口 |
| --------- | -------------- | ------------------------------ | -------- |
| **oms**   | 订单管理后台   | `pnpm dev:oms`（或 `qa:oms` / `uat:oms` / `prod:oms`） | 1300     |
| **shopping** | 商城前端    | `pnpm dev:shopping`（或对应 `qa` / `uat` / `prod`）   | 1500     |

**本地常用命令（以根目录 `package.json` 为准）：**

-   安装依赖：`pnpm install`（仅在 **Monorepo 根目录** 执行）
-   本地开发：`pnpm dev:oms` 或 `pnpm dev:shopping`（按当前需求选子包）
-   **Lint：** 根目录 `pnpm lint`（ESLint）；提交时 **husky** 会跑 **commitlint** 校验 commit message

**交给 AI（可复制，启动本地开发）：**

> 我是非开发职能岗位，不熟悉命令行。已在 Cursor 打开 **gree-order-monorepo 根目录**。我当前要改的子包是 **<oms 或 shopping>**。请先确认依赖已安装（若不确定在根目录执行 `pnpm install`）；再执行 **`pnpm dev:oms`** 或 **`pnpm dev:shopping`**（按我指定的子包）。请把终端里的本地访问地址（OMS 一般为 `http://localhost:1300`，Shopping 一般为 `http://localhost:1500`）告诉我，并说明若端口占用或报错我该如何配合。

**交给 AI（可复制，对指定文件跑 ESLint）：**

> 我是非开发职能岗位，不熟悉命令行。请在 gree-order-monorepo **根目录**对以下文件执行 ESLint，并把结果（通过/报错摘要）告诉我：`pnpm exec eslint <粘贴相对路径，如 packages/oms/src/views/xxx/index.tsx>`。若有报错，请说明是否需要改业务代码还是仅格式问题。

---

## 四、AI 工具选型与配置

> **目标：** 选用能读仓库、能跑终端的工具，便于自动校验。

### 1. 推荐：Cursor

-   能索引工程、用 `@文件` / `@Codebase` 绑定上下文。
-   **Rules for AI：** 建议关联或粘贴《Agent 前端开发规范》中的硬性条款（尤其：`@shared/deps` 引入、form-render 表单、design token、`cx` 拼接类名、最小改动、对齐邻文件）。

### 2. 网络与账号

-   使用对 IP 敏感的服务时，遵守公司网络规范；**避免**不当全局代理导致账号风险。

### 3. 权限

-   需要 AI 执行 `pnpm install`、`pnpm dev:oms`（或 `dev:shopping`）、`pnpm lint` 等时，确认 Agent 具备**终端读写**权限（以当前工具设置为准）。

**交给 AI（可复制，确认 Cursor 能否使用终端）：**

> 我是非开发职能岗位，不熟悉命令行。请你在当前工作区尝试执行一条无害命令 `echo ok` 或 `pwd`（Windows 可用 `cd`），并把输出告诉我。若提示无终端权限，请用文字说明我应在 Cursor 设置里打开哪些开关（路径描述到菜单级即可）。

---

## 五、AI 对话规范与指令工程（Prompt）

> **目标：** 少来回扯皮，产出可直接进评审的改动。

### 1. 上下文对齐（建议首条消息模板）

可按下述要素组织（按需删减）：

1. **仓库与路径：**「当前仓库为 gree-order-monorepo，子包为 `packages/oms`（或 `packages/shopping`），工作目录为 `packages/<子包>/src/views/...`。」
2. **规范：**「请严格遵循仓库内《Agent 前端开发规范》，并与同目录/兄弟页面代码风格一致。」
3. **参考：**「实现方式请对齐 `@某邻近文件`（例如同业务的 `index.tsx`、`config.ts`）。」
4. **需求：** 功能、入口、验收标准（含边界与权限若有）。

### 2. 与规范对齐的检查清单（可粘贴给 AI）

以下摘自《Agent 前端开发规范》核心要求，产品同事可整段引用：

-   **最小改动：** 只改完成任务所需的文件与行，不做无关重构。
-   **对齐邻文件：** 同一目录的 import 顺序、引号、Hooks 写法、**Tab 缩进**、默认导出形式与相邻文件一致。
-   **禁止提交调试代码：** 不留 `console`、`debugger`。
-   **样式：** 颜色/间距/圆角等用**当前子包** `src/assets/style/var.scss` 中的 **design token**；缺 token 时在对应子包的 `var.scss` 增补；**禁止**硬编码魔法色值/尺寸；`className` 须用 **`cx`（`import { cx } from '@shared/deps'`）**。
-   **依赖：** React、antd、ahooks 等优先 **`@shared/deps/*`**，勿与 Monorepo 版本策略冲突。
-   **接口：** 使用当前子包 `@/api/request` 的 `get`/`post` 等；URL 前缀用已有 API 常量，**不**硬编码完整域名。
-   **表单：** 新表单走 **`@/components/form-render`**，**禁止**以 antd `Form` 为主方案；**禁止**在业务页直接从 `@shared/deps/form-render` 挂根表单。
-   **国际化：** 当前以中文业务文案为主，与已有页面语种一致。
-   **新依赖：** 非必要不引入；若必须新增，需在说明里写清原因。

### 3. 验收闭环指令（示例）

-   「修改完成后请自行通过 ESLint（根目录 `pnpm lint` 或对改动文件 `pnpm exec eslint ...`），并列出改了哪些文件、每处改动目的。」
-   「请说明如何本地验证：访问哪个路由、操作步骤、预期现象。」

**交给 AI（可复制，改完后的检查一条龙）：**

> 我是非开发职能岗位，不熟悉命令行。你刚改完的代码请你在本仓库内自行：对本次改动涉及的文件跑 ESLint（根目录 `pnpm exec eslint <路径>` 或 `pnpm lint`）；若需要再在根目录执行 **`pnpm dev:oms`** 或 **`pnpm dev:shopping`**（说明选了哪个子包）让我能预览。最后用文字列出：改了哪些文件、每处目的、我应在浏览器打开哪个地址（含端口）做哪几步验收。

### 4. Git 提交信息（commitlint）

提交类型需在：`feat`、`fix`、`docs`、`style`、`refactor`、`perf`、`test`、`chore`、`revert`、`build`。

示例：`feat(invoice): 开票申请审批页增加敏感字段展示`。可让 AI 按此格式起草 message，由人工确认后提交。

**交给 AI（可复制，查看改动并起草提交说明）：**

> 我是非开发职能岗位，不熟悉命令行。请在 gree-order-monorepo 根目录执行 `git status` 和 `git diff --stat`（若有未跟踪文件也请说明），用中文概括本次改动要点；再按 commitlint 规范给出 **一条** 英文类型的 commit message 建议（格式 `type(scope): 描述`），不要替我执行 `git commit`，我只复制你的建议去客户端里提交。

---

## 六、协同工作流（Workflow）

建议闭环：

1. **Pull：** 开工前 `git pull`，减少冲突。
2. **Branch：** 勿在 `master` / `develop` 上直接改需求代码；先建功能分支，例如 `feat-<功能简述>-<姓名或缩写>`。
3. **Prompt：** 描述需求 + 绑定规范与参考文件 + 验收标准。
4. **Verify：** 在根目录 `pnpm dev:oms` 或 `pnpm dev:shopping`（与改动子包一致）走一遍页面；必要时让 AI 协助 `pnpm lint`。
5. **Commit / MR：** 使用合规的 commit message，按团队流程发起合并请求。

**交给 AI（可复制，创建工作分支）：**

> 我是非开发职能岗位，不熟悉命令行。已在 Cursor 打开 gree-order-monorepo 根目录，当前应先同步再建分支。请依次执行：`git status`、`git pull`（如需我输入密码或点授权请说明）；然后基于当前默认分支创建并切换新分支，分支名为 **`feat-<功能简述>-<我的缩写>`**（我会把尖括号改成实际拼音或英文名）。每步把关键输出说明一下。

**交给 AI（可复制，本地预览与验证）：**

> 我是非开发职能岗位，不熟悉命令行。请在 gree-order-monorepo 根目录根据我指定的子包执行 **`pnpm dev:oms`** 或 **`pnpm dev:shopping`**（若需联调环境可用 `pnpm qa:oms` 等，请根据根目录 `package.json` 的 scripts 说明理由）。把访问地址和控制台里与启动相关的信息发我；若启动失败，请根据报错给出我无需懂命令行也能跟着做的下一步。

---

## 七、避坑指南（FAQ）

-   **Q：AI 写的代码运行报错？**  
    **A：** 把**完整报错**贴给 AI，并说明「当前分支、执行的命令、相关路由或操作步骤」；可附带 `@` 相关文件。

-   **Q：AI 用了 Vue / Element，和项目不符？**  
    **A：** 在首条消息明确 **React 17 + Ant Design 5 + Vite 6 + pnpm Monorepo**，并 `@Agent前端开发规范.md` 或本手册第三节。

-   **Q：AI 找不到组件或路由？**  
    **A：** 说明 **子包**（`packages/oms` 或 `packages/shopping`）及完整路径，例如 `packages/oms/src/views/finance/invoicing/...`；路由由菜单 `path` 映射到 `views/**/index.tsx`。

-   **Q：AI 改错子包或引用了别的包的 API？**  
    **A：** 在 Prompt 中固定子包；跨包引用以各子包 `vite.config.ts` / `tsconfig.json` 的 `paths` 为准（Shopping 中 `@oms/` 可能指向 `../oms/src`）。

-   **Q：依赖安装失败？**  
    **A：** 确认在 **Monorepo 根目录** 执行 `pnpm install`；核对 **Node 18+**、**pnpm 7+** 与网络；可按公司文档配置 npm/pnpm 镜像。

**交给 AI（可复制，`pnpm install` 失败时）：**

> 我是非开发职能岗位，不熟悉命令行，`pnpm install` 报错。请看我下一条消息粘贴的**完整终端报错**。请在 gree-order-monorepo **根目录**先执行 `node -v`、`pnpm -v` 把环境信息带上；若判断为网络或 registry 问题，请给出是否建议配置镜像（如 `https://registry.npmmirror.com`）及如何再试 `pnpm install`。不要让我猜命令。

-   **Q：样式和设计稿不一致？**  
    **A：** 提醒 AI 查**当前子包**的 `src/assets/style/var.scss` 与邻近页面的 `*.module.scss`，避免硬编码色值与间距。

---

## 八、给 AI 的参考文件速查（来自《Agent 前端开发规范》）

需要「照着抄结构」时，可在对话中 `@` 下列路径（路径相对于 **Monorepo 根目录**；OMS 示例如下，Shopping 请在 `packages/shopping` 下找同模式文件）：

| 模式                                   | 路径（OMS 示例）                                                                                      |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 审批流 + `FormRender` + `Approval`     | `packages/oms/src/views/finance/invoicing/approval/index.tsx`                                         |
| 开票申请审批（业务页）                 | `packages/oms/src/views/finance/invoicing/invoice-application/approval/index.tsx`                     |
| 封装审批容器 `forwardRef`              | `packages/oms/src/views/consult/components/approval/index.tsx`                                        |
| 路由入口                               | `packages/oms/src/router/index.tsx`、`packages/oms/src/App.tsx`                                       |
| 条件渲染 `Template`                    | `packages/oms/src/components/template/index.tsx`                                                      |
| 表单封装（业务入口）                   | `packages/oms/src/components/form-render/index.tsx`、`.../widgets/index.ts`                           |
| API 封装                               | `packages/oms/src/api/finance/invoicing.ts`、`packages/oms/src/api/request.ts`                        |
| Design tokens                          | `packages/oms/src/assets/style/var.scss`（Shopping 为 `packages/shopping/src/assets/style/var.scss`） |
| 共享依赖 re-export                     | `shared/deps/`（如 `antd.ts`、`react.ts`）                                                            |

---

_手册版本随协作实践迭代；代码细则变更时请同步更新《Agent 前端开发规范》。_
