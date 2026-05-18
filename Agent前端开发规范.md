# Agent 前端开发规范

> 依据本仓库（`gree-order-monorepo`）现有代码与根目录工程配置整理，供 Agent 与人工协作时统一风格。  
> 适用范围：`packages/oms`（主）、`packages/shopping`、`shared` 等含 `src` 的前端子包；子包间以各自 `vite.config.ts` / `tsconfig.json` 的 `paths` 为准。  
> 本文档位于**仓库根目录**，与同级的 `.prettierrc`、`.eslintrc.js`、`tsconfig.base.json` 一并维护。

---

## 1. 技术栈与工程约定

| 项 | 约定 |
| --- | --- |
| 运行时 | React 17、TypeScript（`strict: true`）、Vite 6 |
| UI | Ant Design 5（通过 `@shared/deps/antd` 引入）；**表单**须走 `form-render` 与本包封装的 `@/components/form-render`（见第 7.1 节），**禁止**以 `Form` / `Form.Item` 等 `antd` Form 为主方案搭新表单；**标准列表页**须优先 `@/components/table`、`@/components/tab-table`（见第 7.2 节） |
| 状态 | Redux Toolkit（`configureStore`，slice 置于 `store/features`） |
| 路由 | `react-router-dom` v6；业务页由布局内 `import.meta.glob` 按路径懒加载 |
| 样式 | SCSS / Less；组件样式优先 `*.module.scss`；颜色、间距、圆角等须使用 `src/assets/style/var.scss` 中的 design token（见第 10 节），禁止硬编码 |
| 包管理 | pnpm workspace，根目录脚本聚合子包 |

---

## 2. 路径别名（以 OMS 为例）

- `@/`、`@oms/` → 当前子包 `src/`（如 `packages/oms/src`）
- `@shared/` → 仓库根下 `shared/`（与 `packages/oms` 的相对路径见各包 `vite.config.ts` / `tsconfig.json`）

**Shopping** 子包中 `@oms/` 可能指向 `../oms/src`，跨包引用时以该包配置为准，禁止硬编码相对路径穿越多层目录（除非现有代码已如此且需保持一致）。

---

## 3. 共享依赖入口（`@shared/deps/*`）

对 React、ahooks、dayjs、antd、axios、lodash 等已在 monorepo 根 `package.json` 统一定义的依赖，业务代码优先从 `@shared/deps/...` 引入，而不是直接从 `react` / `antd` 安装包路径分散引用，以保持版本与 treeshaking 策略一致。

示例：

```ts
import React, { useEffect, useRef } from '@shared/deps/react'
import { Divider, Modal } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import dayjs from '@shared/deps/dayjs'
```

`@ant-design/icons` 等未统一 re-export 的包，可按现有文件从 `@ant-design/icons` 引用。

**例外（form-render）**：`@shared/deps/form-render` 仅用于 **统一 npm 版本**；**业务页面禁止**从 `@shared/deps/form-render` 引入根表单组件并直接渲染（会绕过本包默认 `widgets` 与封装）。表单 UI 入口一律 **`import ... from '@/components/form-render'`**，原因见第 7.1 节「依赖边界」。

**className 拼接**：节点上需要组合多个类名、或按条件切换类名时，须使用 **classnames**（`cx`），禁止手写字符串拼接（如 `` `${a} ${b}` ``、`a + ' ' + b`）。

```ts
import { cx } from '@shared/deps'

<div className={cx(style.root, className, { [style.active]: isActive })} />
```

部分历史文件使用 `import cx from 'classnames'`，**新代码优先** `import { cx } from '@shared/deps'` 与 monorepo 依赖版本一致；改动旧文件时可顺带统一为前者。

---

## 4. 代码风格（Prettier / ESLint）

以仓库根目录 `.prettierrc` 为准（各子包若存在本地 `.prettierrc` 应与其一致）：

- 缩进：**Tab**（`useTabs: true`），`tabWidth: 4`
- 行宽：`printWidth: 120`
- 分号：`semi: false`
- 引号：字符串使用**单引号** `singleQuote: true`
- 尾逗号：`trailingComma: "none"`
- 箭头函数单参数：`arrowParens: "avoid"`

ESLint（根 `.eslintrc.js`）：`eslint:recommended`、`@typescript-eslint/recommended`、`react-hooks/recommended`；提交前可执行根目录 `pnpm lint`。

---

## 5. 目录与文件命名

| 类型 | 约定 |
| --- | --- |
| 目录 | **kebab-case**（如 `invoice-application`、`order-management`） |
| 页面入口 | 业务视图放在 `src/views/.../index.tsx`，由路由 / `import.meta.glob('@/views/**/index.tsx')` 解析 |
| 组件目录 | 文件夹 kebab-case，入口多为 `index.tsx` |
| 样式模块 | 常见命名：`style.module.scss`、`index.module.scss`；导入名多用 `style` 或项目内已有习惯（如 `import style from './style.module.scss'`） |
| 类型 / 配置 | `interface.ts`、`config.ts`、`utils.ts`、`const.tsx` 等与现有同级目录保持一致 |
| 临时/占位 | 谨慎新增；已有 `_template.tsx`、`_oms-push-records` 等前缀 `_` 的用法，新代码非必要不引入新特例 |

---

## 6. 路由与页面组件

- 布局内通过菜单 `path` 映射到 `src/views/` 下文件路径；路径中某一段可为 `$$$`，用于匹配动态段（见 `components/layouts/components/content.tsx` 中对 `pathlist` 的拼接规则）。
- 页面级组件常见写法：默认导出名为 **`Index`** 的 `React.FC`，末尾 `export default Index`；需要时用 `React.memo`、`forwardRef` 包裹后再导出（与 `Template`、`layouts` 子组件写法一致）。
- 懒加载错误页等：`lazy(() => import('@/views/error'))`，外层配合 `Suspense`。

---

## 7. React 组件编写习惯

- 函数组件 + Hooks；类型使用 `React.FC<Props>` 或显式 props 类型。
- 条件渲染：广泛使用封装组件 **`Template`**（`open` 为真渲染 `children`，否则 `fillers`），与权限组件 `_template` / `getBtnJurisdiction` 组合使用处保持现有模式。
- 审批流：使用 **`Approval`** 等封装，通过 `ref` 调用暴露的命令式 API（如 `toggle`、`onAsyncInit`），与现有审批页一致。
- 跨组件事件：可使用项目内 **`ReactBus`**（`$emit` / 订阅）等工具，新增前先看同模块是否已有订阅点。

### 7.1 表单（form-render，禁止 antd.Form）

- **统一方案**：业务表单须使用 **schema 驱动的 form-render**，并通过各子包封装的 **`@/components/form-render`**（源码路径：`src/components/form-render/index.tsx`）渲染。底层库版本由 **`@shared/deps/form-render`** 在 monorepo 内统一；**封装层内部**（如上述 `index.tsx`）从 `@shared/deps/form-render` 引入核心 `FormRender` / `useForm` 等与裸库对接，**业务视图不要重复这一路径**。
- **依赖边界（为何不能直接用 `@shared/deps/form-render`）**：`src/components/form-render/widgets/` 下大量内置控件会调用 **本包业务 API**（如 `@/api/...`）、鉴权、网关与运行环境配置；这些与 **当前子包（OMS / Shopping 等）的后端服务** 绑定。若在页面中直接从 `@shared/deps/form-render` 挂载表单，将无法自动合并本包默认 **`widgets`**，且易出现请求未走本应用封装、行为与现网不一致等问题。**业务代码**的表单根组件只允许 `import FormRender, { FormInstance, ... } from '@/components/form-render'`（类型也可随该入口 re-export 使用）；**禁止**在 `views/` 等业务目录中 `import { FormRender, useForm } from '@shared/deps/form-render'` 作为页面表单入口。
- **禁止使用 Ant Design `Form` 作为主实现**：不要新建以 `Form` + `Form.Item` + `Form.useForm()` 为主的页面级表单；**仅在维护既有历史代码**且任务范围明确限制为局部修补时，可保持原状。**新需求、新页面、新模块**一律采用 `FormRender` + `schema`（+ 按需 `watch` / `mapping` 等）描述表单。
- **公共 widgets**：默认表单项已在 `src/components/form-render/widgets/` 实现并在同目录 **`widgets/index.ts`** 汇总注册，随 `FormRender` 自动注入。业务侧通过 `widgets={{ ...业务自定义, ... }}` 与默认合并扩展；**可复用的新控件**应优先放在 `widgets/` 下并在 `widgets/index.ts` 导出，避免在页面里散落裸 `Input`/`Select` 拼装。
- **内置 widget 名称（以当前子包 `widgets/index.ts` 为准，OMS / Shopping 略有差异）**：常见包括 `inlineUpload`、`uploadBlock`、`uploadFile`、`password`、`cascader`、`titleBar`（别名 `title`）、`monthRange`、`table`、`dateRangePlus`、`verifyCode`、`sensitive`、`fileView`、`fileSelect` 等；Shopping 另有如 `enhancedTableList` 等，**以你正在修改的包内注册表为准**，勿跨包硬抄 widget 名。
- **类型与引用**：`import FormRender, { FormInstance, ... } from '@/components/form-render'`；`schema` 与表单项协议遵循 `form-render` 与本项目 `interface.ts` 中的 `Schema` / `FRP` 等定义。

### 7.2 列表页（Table）与多 Tab 列表（TabTable）

- **统一方案（OMS）**：新建或重构**带筛选、分页、工具栏的数据列表页**时，**优先使用**本包封装列表，**不要**在页面里从零拼接 `Form` + `Table` + 分页逻辑（与第 7.1 节表单约束一致：筛选区走 form-render 协议，由封装组件承接）。
  - **单列表（单路由单表）**：使用 **`@/components/table`**（源码：`packages/oms/src/components/table`）。默认导出组件常用别名 **`TableRender`**，与仓库现有页面一致。
  - **同一路由下多份独立列表（Tab 切换、每 Tab 一套筛选/分页/请求）**：使用 **`@/components/tab-table`**（源码：`packages/oms/src/components/tab-table`）。其在内部为每个 Tab 渲染上述 **`Table`**，并统一处理 **`Tabs` 的 `activeKey`** 与 **`location.state.tabKey`**（见该组件内 `eventBus.$emit('update-sub-menu', ...)`）。
- **数据契约**：`Table` / `TabTable` 子表均通过 **`onRequest`** 拉数；实现须返回 **`Promise<{ records, total }>`**，与接口分页字段对齐后在回调中 `resolve`（见 `table/index.tsx` 中 `onQuery` 对返回值的处理）。
- **命令式刷新**：封装通过 **`ref`** 暴露 **`TableReference`**（含 `init`、`searchRef`、`actionsRef`、`tableRef`）。列表外操作（删除成功、手动重推等）后应调用 **`ref.current?.init()`** 重新拉数，而不是各页重复写一套重置逻辑。
- **配置拆分（推荐）**：与现有一致，将 **`properties`（筛选项 schema）**、**`columns`、枚举、请求映射** 等放在同模块的 **`config.tsx` / `interface.ts`**，页面 **`index.tsx`** 只负责组合 `ref`、`onRequest`、权限路径（如 `getBtnJurisdiction`）与交互；参考 **`packages/oms/src/views/sales-task/manage`**、**`packages/oms/src/views/interface-compensation/oms-push-records`** 的目录组织。
- **`TabTable` 的 `items`**：每一项对应一个 Tab 下的完整 **`Table`** 配置（`ref`、`title`、`properties`、`actions`、`table`、`onRequest` 等）。**`Tabs` 项的 `key` 与子表隔离状态用的 `tabKey` 一致**：`tab-table/index.tsx` 将 **`items[].key`**（缺省为 tab 下标字符串）传入子 **`Table`** 的 **`tabKey`**，用于在 **`location.state`** 中按 Tab 分桶保存筛选条件与分页；新增页须为每个 Tab 设置**稳定且唯一**的 **`key`**（例如业务枚举字符串），避免依赖下标。
- **参考路由（菜单 path，实际访问带布局前缀 `/admin`）**：
  - **单表**：`/admin/sales-task/manage` → `views/sales-task/manage/index.tsx`，**`import TableRender, { TableReference } from '@/components/table'`**，组合 `properties`、`actions`、`table`、`onRequest`。
  - **Tab + 多表**：`/admin/interface-compensation/oms-push-records` → `views/interface-compensation/oms-push-records/index.tsx`，**`import TabTable, { Tab, TableReference } from '@/components/tab-table'`**，为每个 Tab 维护独立 **`useRef<TableReference>`** 与 `items` 配置（含行选择、批量操作等与 `table` 配置的配合）。
- **例外**：**仅维护既有历史页**且任务范围明确为局部修补时，可保留页面内裸 **`Table`**；**新需求、新列表页**一律优先 **`@/components/table`** 或 **`@/components/tab-table`**。

---

## 8. 接口层（`src/api`）

- 按业务域拆文件（如 `api/finance/invoicing.ts`），从 `../request` 引入 `get`、`post`、`put`、`del` 及路径常量（如 `FINANCE_API`、`ORDER_API`）。
- 导出函数使用 **camelCase**，语义化动词开头（`get`、`post`、`page` 等组合）。
- 需泛型时在函数上声明 `<T = any>`，与调用方 `Partial<>`、`interface` 配合。
- 长耗时、导出类接口在 `post` 的 config 中设置 `timeout`、`responseType` 等，与现网开票导出等写法一致。

---

## 9. 类型与命名

- 接口名：`PascalCase`，常见后缀 `Props`、`State`、`Columns`；路由 state 等可与 `useLocation` 断言类型（如 `as Locations`）配合。
- 枚举 / 映射：如 `xxxColorMap`、`dict` 与后端字典 key 对齐，避免魔法字符串散落。
- 组件 props 接口：部分文件使用 **`FCP`**（Form/Feature Component Props）等缩写，新文件优先与**同目录最近文件**保持一致，不强行统一成全称以免与全库风格割裂。

---

## 10. 样式与主题（Design Tokens 与 className）

### 10.1 Design Tokens（`src/assets/style/var.scss`）

- 各前端子包（如 `packages/oms`、`packages/shopping`）均在 **`src/assets/style/var.scss`** 维护 SCSS 设计变量（颜色、间距、圆角、滚动条等），并通过 Vite 的 `css.preprocessorOptions.scss.additionalData` 以 `@use "@/assets/style/var.scss" as *;` 等形式注入到 SCSS 模块，**编写样式时须优先使用这些 token**（例如 `$color-primary`、`$space-base`、`$border-radius-base` 等）。
- **禁止在样式或组件内硬编码**与设计系统重复的字面量（如直接写 `#503fa6`、`16px` 等作为业务样式主值）；若现有 token 无法满足需求，**应将新 token 补充进对应子包的 `src/assets/style/var.scss`**（命名遵循已有 `$语义-层级` / `$类别-用途` 风格），再在 SCSS 或逻辑中引用。
- **行内 `style={{ ... }}`**：尽量避免；确需动态样式时，同样应基于 token（可在 SCSS 中用 CSS 变量承接 token，再在 TSX 中只改变量名），避免在 JSX 中散落魔法数值。
- Ant Design Less 主题色等与 AntD 控件相关的部分，继续在 Vite `less.modifyVars` 与 `var.scss` 之间保持语义一致；新增品牌色等以 `var.scss` 为单一事实来源之一，与 Less 变量同步说明或抽成可共享值（按子包现有做法延续）。

### 10.2 CSS Modules 与类名拼接

- 组件局部类名使用 **CSS Modules**（`*.module.scss`），通过 `style.xxx` 引用，避免全局污染。
- 在 TSX 中拼接 `className`（含 Modules 类名、全局类名、`props.className`、条件类名）时，**必须使用 classnames（`cx`）**，写法见第 3 节示例。

---

## 11. Agent 执行约束（与本仓库协作）

1. **最小改动**：只改任务相关文件与逻辑，不做无关格式化、重命名或「顺手重构」。
2. **先读后写**：修改前阅读同目录邻近文件，匹配既有 import 顺序、命名、Hooks 拆分粒度与注释密度。
3. **依赖引入**：优先 `@shared/deps/*` 与 `@/` / `@shared/`，避免新增重复工具函数。
4. **样式与类名**：样式值须来自 `src/assets/style/var.scss` 的 token，缺则补 token、禁止硬编码；`className` 拼接须用 **classnames（`cx`）**。
5. **路由/菜单**：新增页面需满足 `views/**/index.tsx` 路径约定，并确认菜单 `path` 与 `$$$` 规则能解析到该文件。
6. **表单**：新表单须使用 **`@/components/form-render`（form-render + schema + widgets）**，**禁止**以 **`antd` 的 `Form` / `Form.Item`** 为主方案；**禁止**在业务页面从 **`@shared/deps/form-render`** 直接挂载根表单（须走封装以注入默认 widgets 及本包 API）；公共 widget 放在 `src/components/form-render/widgets/` 并在 `widgets/index.ts` 注册。
7. **列表**：OMS 新建或重构标准列表页须优先 **`@/components/table`**；同一路由多 Tab 多表须优先 **`@/components/tab-table`**；`onRequest` 须返回 **`{ records, total }`**；刷新列表优先 **`ref.current?.init()`**；参考 **`/admin/sales-task/manage`**、**`/admin/interface-compensation/oms-push-records`**（见第 7.2 节）。
8. **类型安全**：在 `strict` 下补齐类型；避免滥用 `any`，必要时与现有代码同样使用 `as unknown as` 等应有注释说明业务原因。
9. **不擅自新增文档**：除非任务要求，不向仓库提交与本需求无关的 Markdown 或大范围 README 变更。

---

## 12. 常用命令（根目录）

```bash
pnpm dev:oms          # OMS 开发
pnpm dev:shopping     # Shopping 开发
pnpm lint             # ESLint 修复式检查
pnpm test             # 子包 Vitest
pnpm generate:api     # Swagger 生成 API（若任务涉及接口定义）
```

---

## 13. 修订说明

本规范随代码演进可增量更新；若 Prettier/ESLint 或 Vite 别名变更，以仓库**当前生效配置文件**为准，并同步修订本节对应表格与示例。
