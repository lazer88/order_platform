#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '../..');
const DEFAULT_TARGET_BRANCH = 'dev';
const PROMOTION_BRANCHES = ['qa', 'uat', 'prod'];
const PROMOTION_BRANCH_CHAIN = [DEFAULT_TARGET_BRANCH, ...PROMOTION_BRANCHES];
const DEFAULT_CONFIG_FILES = [
  path.resolve(__dirname, 'mr-config.local.json'),
  path.resolve(__dirname, 'mr-config.json'),
];

function log(message) {
  console.log(`[ps-mr] ${message}`);
}

function fail(message, code = 1) {
  console.error(`[ps-mr] ${message}`);
  process.exit(code);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    ...options,
  });

  if (result.error) {
    fail(`执行失败: ${command} ${args.join(' ')}\n${result.error.message}`);
  }

  if (typeof result.status === 'number' && result.status !== 0) {
    process.exit(result.status);
  }
}

function runCapture(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  });

  if (result.error) {
    fail(`执行失败: ${command} ${args.join(' ')}\n${result.error.message}`);
  }

  if (typeof result.status === 'number' && result.status !== 0) {
    const errorOutput = (result.stderr || result.stdout || '').trim();
    fail(errorOutput || `命令执行失败: ${command} ${args.join(' ')}`);
  }

  return (result.stdout || '').trim();
}

function parseArgs(argv) {
  const options = {
    merge: false,
    dryRun: false,
    configPath: '',
    directTarget: '',
    branches: [],
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    }

    if (arg === '--merge') {
      options.merge = true;
      continue;
    }

    if (arg === '--dry-run') {
      options.dryRun = true;
      continue;
    }

    if (arg === '--config') {
      const nextValue = argv[index + 1];
      if (!nextValue) {
        fail('--config 需要传入文件路径');
      }
      options.configPath = nextValue;
      index += 1;
      continue;
    }

    if (arg === '--target' || arg === '-t') {
      const nextValue = argv[index + 1];
      if (!nextValue) {
        fail(`${arg} 需要传入目标分支`);
      }
      options.directTarget = nextValue;
      index += 1;
      continue;
    }

    if (arg.startsWith('--')) {
      fail(`不支持的参数: ${arg}`);
    }

    options.branches.push(arg);
  }

  return options;
}

function printHelp() {
  console.log(`
用法:
  npm run ps-mr
  npm run ps-mr -- qa
  npm run ps-mr -- --target uat
  npm run ps-mr -- -t uat
  npm run ps-mr -- dev qa uat
  npm run ps-mr -- qa --merge
  npm run ps-mr -- dev qa --config ./scripts/git/mr-config.json

规则:
  1. 不传分支: 当前分支 -> dev
  2. 传 1 个分支: 当前分支 -> dev -> <分支>
     qa/uat/prod 会按发布链路补齐，例如 uat => 当前分支 -> dev -> qa -> uat
  3. 传多个分支: 按相邻分支依次创建 MR，例如 dev qa uat => dev -> qa, qa -> uat
  4. 传 --target 或 -t: 当前分支直接 -> 指定目标分支，不经过 dev

配置:
  默认读取 scripts/git/mr-config.local.json 和 scripts/git/mr-config.json
  也可以用 --config 指定额外 JSON 配置文件

配置示例:
  {
    "branches": {
      "dev": { "reviewer": ["a"], "assignee": ["yiki"] },
      "qa": { "reviewer": ["b"], "assignee": ["yiki"] }
    }
  }
`);
}

function deepMerge(baseValue, incomingValue) {
  if (Array.isArray(baseValue) && Array.isArray(incomingValue)) {
    return incomingValue.slice();
  }

  if (
    baseValue &&
    incomingValue &&
    typeof baseValue === 'object' &&
    typeof incomingValue === 'object' &&
    !Array.isArray(baseValue) &&
    !Array.isArray(incomingValue)
  ) {
    const mergedValue = { ...baseValue };
    Object.keys(incomingValue).forEach((key) => {
      mergedValue[key] = deepMerge(baseValue[key], incomingValue[key]);
    });
    return mergedValue;
  }

  return incomingValue;
}

function readJsonConfig(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    fail(`读取配置失败: ${path.relative(ROOT_DIR, filePath)}\n${error.message}`);
  }
}

function loadConfig(configPath) {
  const configFiles = [];

  if (configPath) {
    configFiles.push(path.isAbsolute(configPath) ? configPath : path.resolve(ROOT_DIR, configPath));
  }

  configFiles.push(...DEFAULT_CONFIG_FILES);
  const loadedFiles = new Set();
  let mergedConfig = {};

  configFiles.forEach((filePath) => {
    if (!filePath || loadedFiles.has(filePath) || !fs.existsSync(filePath)) {
      return;
    }

    const config = readJsonConfig(filePath);
    mergedConfig = deepMerge(mergedConfig, config);
    loadedFiles.add(filePath);
    log(`已加载配置: ${path.relative(ROOT_DIR, filePath)}`);
  });

  return mergedConfig;
}

function ensureCommandExists(command) {
  const result = spawnSync(command, ['--version'], {
    cwd: ROOT_DIR,
    stdio: 'ignore',
  });

  if (result.error || result.status !== 0) {
    fail(`未检测到 ${command}，请先安装并完成登录`);
  }
}

function ensureGitRepo() {
  const isGitRepo = runCapture('git', ['rev-parse', '--is-inside-work-tree']);
  if (isGitRepo !== 'true') {
    fail('当前目录不是 git 仓库');
  }
}

function getCurrentBranch() {
  return runCapture('git', ['branch', '--show-current']);
}

function getLatestCommitTitle(branchName) {
  const title = runCapture('git', ['log', '-1', '--pretty=%s', branchName]);
  return title || `${branchName} update`;
}

function normalizeBranchList(inputBranches, currentBranch, directTarget) {
  if (directTarget) {
    if (inputBranches.length > 0) {
      fail('--target 不能与位置分支参数同时使用');
    }

    return [currentBranch, directTarget];
  }

  if (inputBranches.length === 0) {
    return [currentBranch, DEFAULT_TARGET_BRANCH];
  }

  if (inputBranches.length === 1) {
    const targetBranch = inputBranches[0];
    const promotionTargetIndex = PROMOTION_BRANCH_CHAIN.indexOf(targetBranch);

    if (promotionTargetIndex >= 0) {
      if (currentBranch === DEFAULT_TARGET_BRANCH) {
        return [currentBranch, ...PROMOTION_BRANCH_CHAIN.slice(1, promotionTargetIndex + 1)];
      }

      return [currentBranch, ...PROMOTION_BRANCH_CHAIN.slice(0, promotionTargetIndex + 1)];
    }

    if (currentBranch === DEFAULT_TARGET_BRANCH) {
      return [currentBranch, targetBranch];
    }

    return [currentBranch, DEFAULT_TARGET_BRANCH, targetBranch];
  }

  return inputBranches;
}

function validateBranchChain(branches) {
  if (branches.length < 2) {
    fail('至少需要两个有效分支');
  }

  branches.forEach((branch, index) => {
    if (!branch || typeof branch !== 'string') {
      fail(`第 ${index + 1} 个分支无效`);
    }
  });

  for (let index = 0; index < branches.length - 1; index += 1) {
    if (branches[index] === branches[index + 1]) {
      fail(`相邻分支不能相同: ${branches[index]} -> ${branches[index + 1]}`);
    }
  }
}

function normalizeUsers(users) {
  if (!users) {
    return [];
  }

  if (Array.isArray(users)) {
    return users.filter(Boolean).map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof users === 'string') {
    return users
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function getBranchConfig(config, branchName) {
  const branchConfig = config.branches && config.branches[branchName] ? config.branches[branchName] : {};
  return {
    reviewer: normalizeUsers(branchConfig.reviewer).join(','),
    assignee: normalizeUsers(branchConfig.assignee).join(','),
  };
}

function buildMrDescription(sourceBranch, targetBranch) {
  return [
    'Auto created by scripts/git/ps-mr.js',
    `Source: ${sourceBranch}`,
    `Target: ${targetBranch}`,
  ].join('\n');
}

function getMrTitle(sourceBranch, targetBranch) {
  if (targetBranch === DEFAULT_TARGET_BRANCH) {
    return getLatestCommitTitle(sourceBranch);
  }

  return `${sourceBranch} -> ${targetBranch}`;
}

function buildCreateArgs(sourceBranch, targetBranch, config, title) {
  const { reviewer, assignee } = getBranchConfig(config, targetBranch);
  const args = [
    'mr',
    'create',
    '--source-branch',
    sourceBranch,
    '--target-branch',
    targetBranch,
    '--title',
    title,
    '--description',
    buildMrDescription(sourceBranch, targetBranch),
    '--yes',
  ];

  if (reviewer) {
    args.push('--reviewer', reviewer);
  }

  if (assignee) {
    args.push('--assignee', assignee);
  }

  return {
    args,
    reviewer,
    assignee,
  };
}

function formatCommand(command, args) {
  return [command].concat(args.map((arg) => JSON.stringify(arg))).join(' ');
}

function ensureRemoteBranch(branchName, currentBranch, pushedBranches, dryRun) {
  if (branchName !== currentBranch || pushedBranches.has(branchName)) {
    return;
  }

  const args = ['push', '-u', 'origin', branchName];
  log(`推送当前分支: ${branchName}`);

  if (dryRun) {
    console.log(formatCommand('git', args));
  } else {
    run('git', args);
  }

  pushedBranches.add(branchName);
}

function createMergeRequest(sourceBranch, targetBranch, config, dryRun) {
  const title = getMrTitle(sourceBranch, targetBranch);
  const { args, reviewer, assignee } = buildCreateArgs(sourceBranch, targetBranch, config, title);
  const extras = [];

  if (reviewer) {
    extras.push(`reviewer=${reviewer}`);
  }

  if (assignee) {
    extras.push(`assignee=${assignee}`);
  }

  extras.push(`title=${title}`);

  log(`创建 MR: ${sourceBranch} -> ${targetBranch}${extras.length ? ` (${extras.join(', ')})` : ''}`);

  if (dryRun) {
    console.log(formatCommand('glab', args));
    return;
  }

  run('glab', args);
}

function getExistingOpenMergeRequest(sourceBranch, targetBranch, dryRun) {
  if (dryRun) {
    log(`检查重复 MR: ${sourceBranch} -> ${targetBranch}`);
    return null;
  }

  const args = [
    'mr',
    'list',
    '--source-branch',
    sourceBranch,
    '--target-branch',
    targetBranch,
    '--output',
    'json',
  ];
  const output = runCapture('glab', args);

  if (!output) {
    return null;
  }

  let mergeRequests = [];

  try {
    mergeRequests = JSON.parse(output);
  } catch (error) {
    fail(`解析 MR 列表失败: ${error.message}`);
  }

  if (!Array.isArray(mergeRequests) || mergeRequests.length === 0) {
    return null;
  }

  return mergeRequests[0];
}

function mergeMergeRequest(sourceBranch, dryRun) {
  const args = ['mr', 'merge', sourceBranch, '--yes', '--auto-merge=false'];
  log(`直接合并 MR: ${sourceBranch}`);

  if (dryRun) {
    console.log(formatCommand('glab', args));
    return;
  }

  run('glab', args);
}

function main() {
  const options = parseArgs(process.argv.slice(2));

  ensureCommandExists('git');
  ensureCommandExists('glab');
  ensureGitRepo();
  const config = loadConfig(options.configPath);

  const currentBranch = getCurrentBranch();

  if (!currentBranch) {
    fail('未检测到当前分支');
  }

  const branchChain = normalizeBranchList(options.branches, currentBranch, options.directTarget);
  validateBranchChain(branchChain);

  log(`分支链路: ${branchChain.join(' -> ')}`);
  if (options.merge) {
    log('已开启 --merge，将按顺序创建并尝试合并每一条 MR');
  }
  if (options.dryRun) {
    log('已开启 --dry-run，只打印命令不执行');
  }

  const pushedBranches = new Set();

  for (let index = 0; index < branchChain.length - 1; index += 1) {
    const sourceBranch = branchChain[index];
    const targetBranch = branchChain[index + 1];

    ensureRemoteBranch(sourceBranch, currentBranch, pushedBranches, options.dryRun);
    const existingMr = getExistingOpenMergeRequest(sourceBranch, targetBranch, options.dryRun);

    if (existingMr) {
      const mrReference = existingMr.web_url || existingMr.webUrl || `!${existingMr.iid || existingMr.id || ''}`;
      log(`已存在打开中的 MR，跳过创建: ${sourceBranch} -> ${targetBranch} ${mrReference}`.trim());
    } else {
      createMergeRequest(sourceBranch, targetBranch, config, options.dryRun);
    }

    if (options.merge) {
      mergeMergeRequest(sourceBranch, options.dryRun);
    }
  }
}

main();
