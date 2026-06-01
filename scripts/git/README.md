# GitLab MR 脚本操作指南

## 文件说明

- `ps-mr.js`：创建或合并 GitLab MR 的脚本。
- `mr-config.example.json`：审批人和指派人配置示例。
- `mr-config.local.json`：建议你的本地实际配置文件，不提交到仓库。
- `mr-config.json`：可选的团队共享配置文件。

脚本默认按以下顺序读取配置，后加载的文件会覆盖前面的同名字段：

1. `--config` 指定的 JSON 配置文件
2. `scripts/git/mr-config.local.json`
3. `scripts/git/mr-config.json`

## 安装 glab

### macOS

```bash
brew install glab
```

### Windows

使用 `winget`：

```powershell
winget install glab.glab
```

如果你的机器没有 `winget`，也可以使用：

```powershell
choco install glab
```

或：

```powershell
scoop install glab
```

## 登录 glab

当前仓库的 Git remote 主机是 `ds-git.gree.com`，GitLab API 主机是 `ds-git.gree.com:8888`，推荐使用下面这条命令登录：

```bash
glab auth login --hostname ds-git.gree.com --api-host ds-git.gree.com:8888 --api-protocol https --git-protocol ssh --token xxx
```

说明：

- `--hostname ds-git.gree.com`：用于匹配当前仓库的 Git remote。
- `--api-host ds-git.gree.com:8888`：用于访问 GitLab API。
- `--api-protocol https`：当前 API 使用 HTTPS。
- `--git-protocol ssh`：仓库使用 SSH remote。
- `--token`：使用个人访问令牌登录。

Token 建议至少包含以下权限：

- `api`
- `write_repository`

如果之前错误登录过，也可以先退出再重新登录：

```bash
glab auth logout --hostname ds-git.gree.com:8888
glab auth logout --hostname ds-git.gree.com
glab auth login --hostname ds-git.gree.com --api-host ds-git.gree.com:8888 --api-protocol https --git-protocol ssh --token
```

## 检测 glab 是否可用

### 1. 检查版本

```bash
glab --version
```

### 2. 检查登录状态

```bash
glab auth status
```

### 3. 检查当前仓库能否识别

```bash
glab repo view
```

### 4. 检查当前仓库能否访问 MR

```bash
glab mr list
```

如果出现 `None of the git remotes configured for this repository point to a known GitLab host`，通常是 `hostname` 和仓库 remote 对不上。当前项目应使用：

- 仓库主机：`ds-git.gree.com`
- API 主机：`ds-git.gree.com:8888`

## 配置审批人和指派人

将 `mr-config.example.json` 复制一份为 `mr-config.local.json`：

```bash
cp scripts/git/mr-config.example.json scripts/git/mr-config.local.json
```

然后按目标分支配置审批人和指派人：

```json
{
  "branches": {
    "dev": {
      "reviewer": ["a"],
      "assignee": ["b"]
    },
    "qa": {
      "reviewer": ["b"],
      "assignee": ["b"]
    },
    "uat": {
      "reviewer": ["c"],
      "assignee": ["b"]
    }
  }
}
```

说明：

- `reviewer`：审批人，可写字符串数组。
- `assignee`：指派人，可写字符串数组。
- 脚本是按目标分支读取配置。
- MR 标题默认取源分支最新一条 commit 的 subject。

例如：

- `feature-1 -> dev` 会取 `branches.dev`
- `dev -> qa` 会取 `branches.qa`
- `qa -> uat` 会取 `branches.uat`

## 命令使用方式

当前项目在 `package.json` 中提供了命令：

```bash
npm run ps-mr
```

说明：

- `npm run` 后面如果要继续传脚本参数，需要加一个单独的 `--`
- 所以 `npm run ps-mr -- --target uat` 里的第一个 `--` 是给 `npm` 用的，不是给 `ps-mr` 用的
- 如果不写这个分隔符，`npm` 会把参数当成自己的参数处理，所以不能直接写成 `npm run ps-mr --target uat`

### 1. 当前分支 -> dev

```bash
npm run ps-mr
```

例如当前分支是 `dev-xxx`，则创建：

```text
dev-xxx -> dev
```

此时 MR 标题默认使用 `dev-xxx` 分支最新一条 commit 的 subject。

只有目标分支为 `dev` 时，脚本才会使用源分支最新一条 commit 的 subject 作为 MR 标题。

### 2. 当前分支 -> dev -> qa

```bash
npm run ps-mr -- qa
```

例如当前分支是 `dev-xxx`，则创建：

```text
dev-xxx -> dev
dev -> qa
```

如果当前分支本身就是 `dev`，则只会创建：

```text
dev -> qa
```

不会出现 `dev -> dev`。

此时：

- `dev-xxx -> dev` 的标题取 `dev-xxx` 分支最新一条 commit 的 subject
- `dev -> qa` 的标题保持 `dev -> qa`

### 3. 当前分支 -> dev -> qa -> uat

```bash
npm run ps-mr -- uat
```

例如当前分支是 `dev-xxx`，则创建：

```text
dev-xxx -> dev
dev -> qa
qa -> uat
```

### 4. 当前分支 -> dev -> qa -> uat -> prod

```bash
npm run ps-mr -- prod
```

例如当前分支是 `dev-xxx`，则创建：

```text
dev-xxx -> dev
dev -> qa
qa -> uat
uat -> prod
```

`qa`、`uat`、`prod` 会按上述发布链路自动补齐；其他目标分支仍然是 `当前分支 -> dev -> 目标分支`。

### 5. 当前分支直接到指定目标分支

如果你不希望经过 `dev`，只想让当前分支直接提到某个目标分支，可以使用：

```bash
npm run ps-mr -- --target uat
```

也可以使用短参数：

```bash
npm run ps-mr -- -t uat
```

例如当前分支是 `dev-xxx`，则创建：

```text
dev-xxx -> uat
```

这种模式下不会自动补 `dev`，标题保持：

```text
dev-xxx -> uat
```

### 6. 指定链式分支

```bash
npm run ps-mr -- dev qa uat
```

会依次创建：

```text
dev -> qa
qa -> uat
```

标题规则：

- 只有目标是 `dev` 的 MR 才会取最新 commit 标题
- `dev -> qa` 保持 `dev -> qa`
- `qa -> uat` 保持 `qa -> uat`

### 5. 预览命令，不真正执行

```bash
npm run ps-mr -- qa --dry-run
```

### 6. 创建后直接尝试合并

```bash
npm run ps-mr -- qa --merge
```

## 重复 MR 保护

脚本已内置以下保护：

- 如果当前分支是 `dev`，执行 `npm run ps-mr -- qa` 时不会创建 `dev -> dev`
- 如果同一组 `source -> target` 已存在打开中的 MR，会跳过重复创建

## 常见问题

### 1. token 失效

如果出现类似下面的错误：

```text
401 {error: invalid_token}, {error_description: Token was revoked. You have to re-authorize from the user.}
```

说明旧 token 已失效或被撤销，需要重新生成 token 并重新登录：

```bash
glab auth logout --hostname ds-git.gree.com:8888
glab auth logout --hostname ds-git.gree.com
glab auth login --hostname ds-git.gree.com --api-host ds-git.gree.com:8888 --api-protocol https --git-protocol ssh --token
```

### 2. 仓库识别不到 GitLab host

如果出现：

```text
None of the git remotes configured for this repository point to a known GitLab host.
```

通常是 `glab auth login` 时配置的 `hostname` 不正确，当前项目应该使用：

```bash
glab auth login --hostname ds-git.gree.com --api-host ds-git.gree.com:8888 --api-protocol https --git-protocol ssh --token
```

### 3. 删除错误的 glab 认证配置

```bash
glab auth logout --hostname ds-git.gree.com:8888
glab auth logout --hostname ds-git.gree.com
```

## 推荐使用顺序

```bash
glab --version
glab auth login --hostname ds-git.gree.com --api-host ds-git.gree.com:8888 --api-protocol https --git-protocol ssh --token
glab auth status
glab mr list
cp scripts/git/mr-config.example.json scripts/git/mr-config.local.json
npm run ps-mr -- qa --dry-run
npm run ps-mr -- qa
```
