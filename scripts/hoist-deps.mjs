// scripts/hoist-deps.mjs
import { execSync } from 'child_process';
import fs from 'fs';

async function hoistDependencies() {
  console.log('🚀 开始提取公共依赖...');
  
  // 1. 获取两个项目的依赖列表
  const getDependencies = (project) => {
    const output = execSync(`pnpm --filter ${project} list --depth 0 --json`, { encoding: 'utf-8' });
    //   console.log('====',output)
      const data = JSON.parse(output)[0];
    return data.dependencies || {};
  };

    const omsDeps = getDependencies('gree-oms');
    const shoppingDeps = getDependencies('gree-shopping');
  
  console.log(`🔍 找到 OMS 依赖 ${Object.keys(omsDeps).length} 个`);
  console.log(`🔍 找到 Shopping 依赖 ${Object.keys(shoppingDeps).length} 个`);
  
  // 2. 找出共同依赖
  const commonDeps = {};
  
  Object.keys(omsDeps).forEach(dep => {
      if (shoppingDeps[dep]) {
          console.log(omsDeps[dep], shoppingDeps[dep])
      commonDeps[dep] = {
        omsVersion: omsDeps[dep].version,
          shoppingVersion: shoppingDeps[dep].version,
          isSame: omsDeps[dep].version === shoppingDeps[dep].version
      };
    }
  });
  
  console.log(`✨ 发现 ${Object.keys(commonDeps).length} 个公共依赖`);
  
  // 3. 处理可提升的依赖
  const toHoist = [];
  
  Object.entries(commonDeps).forEach(([dep, versions]) => {
    if (versions.isSame) {
      toHoist.push(`${dep}@${versions.omsVersion}`);
      console.log(`✅ ${dep} (v${versions.omsVersion}) - 版本一致，可提升`);
    } else {
      console.log(`⚠️  ${dep} - 版本冲突 (OMS:${versions.omsVersion}, Shopping:${versions.shoppingVersion})`);
    }
  });
  
  // 4. 提升依赖到根目录
  if (toHoist.length > 0) {
    console.log('\n🚧 开始提升依赖到根目录...');
    
    // 添加到根依赖
    execSync(`pnpm add -wD ${toHoist.join(' ')}`, { stdio: 'inherit' });
    
    // 从子项目中移除
    execSync('pnpm --filter oms remove ' + toHoist.map(d => d.split('@')[0]).join(' '), { stdio: 'inherit' });
    execSync('pnpm --filter shopping remove ' + toHoist.map(d => d.split('@')[0]).join(' '), { stdio: 'inherit' });
    
    console.log('\n🎉 依赖提升完成！');
    
    // 保存提升记录
    const hoistRecord = {
      date: new Date().toISOString(),
      dependencies: toHoist
    };
    
    fs.writeFileSync('.hoist-record.json', JSON.stringify(hoistRecord, null, 2));
    console.log('📝 提升记录已保存到 .hoist-record.json');
  } else {
    console.log('\nℹ️ 没有可提升的依赖（所有公共依赖存在版本冲突）');
  }
}

hoistDependencies().catch(console.error);