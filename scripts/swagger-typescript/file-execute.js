/* eslint-disable no-console */
/* eslint-disable no-tabs */
/* eslint-disable indent */

import fs from 'fs'
import path from 'path'

class FileExecute {
	mergeContent(newContent, filename, genPath) {
		const fileName = path.join(process.cwd(), genPath + filename + '.ts')
		const fileExist = fs.existsSync(fileName)
		if (fileExist) {
			const existingFileContent = fs.readFileSync(fileName, 'utf-8')
			const mergedContent = this.mergeImportsAndContent(existingFileContent, newContent)
			this.writeNewFile(fileName, mergedContent)
		} else {
			this.writeNewFile(fileName, newContent)
		}
	}

	writeNewFile(outputPath, content) {
		const dir = path.dirname(outputPath)
		if (!fs.existsSync(dir)) {
			fs.mkdirSync(dir, { recursive: true })
		}
		fs.writeFileSync(outputPath, content, 'utf-8')
	}

	mergeImportsAndContent(existingContent, newContent) {
		// 1. 解析现有文件中的导入
		const existingImports = this.parseImports(existingContent)
		// 2. 解析新内容中的导入
		const newImports = this.parseImports(newContent)
		// 3. 合并导入
		const mergedImports = this.mergeImportMaps(existingImports, newImports)
		// 4. 移除新内容中的导入部分，只保留类型定义
		const newContentWithoutImports = this.removeImports(newContent)
		// 5. 重新构建文件内容
		return this.rebuildFileContent(existingContent, mergedImports, newContentWithoutImports)
	}

	parseImports(content) {
		const importMap = new Map()
		const importRegex = /import\s+(?:type\s+)?{([^}]+)}\s+from\s+['"]([^'"]+)['"];?/g

		let match
		while ((match = importRegex.exec(content)) !== null) {
			const [, imports, modulePath] = match
			const importItems = imports
				.split(',')
				.map(item => item.trim())
				.filter(Boolean)

			if (!importMap.has(modulePath)) {
				importMap.set(modulePath, {
					modulePath,
					imports: new Set(),
					importLine: match[0]
				})
			}

			const existing = importMap.get(modulePath)
			importItems.forEach(item => existing.imports.add(item))
		}

		return importMap
	}

	mergeImportMaps(existing, newImports) {
		const merged = new Map(existing)

		for (const [modulePath, newImportInfo] of newImports) {
			if (merged.has(modulePath)) {
				// 合并到现有导入
				const existingImportInfo = merged.get(modulePath)
				newImportInfo.imports.forEach(importItem => {
					existingImportInfo.imports.add(importItem)
				})
				// 更新 importLine
				existingImportInfo.importLine = this.buildImportLine(existingImportInfo)
			} else {
				// 添加新导入
				merged.set(modulePath, {
					...newImportInfo,
					importLine: this.buildImportLine(newImportInfo)
				})
			}
		}

		return merged
	}
	buildImportLine(importInfo) {
		const sortedImports = Array.from(importInfo.imports).sort()
		return `import { ${sortedImports.join(', ')} } from '${importInfo.modulePath}';`
	}

	removeImports(content) {
		// 移除所有的 import 语句
		const importRegex = /import\s+(?:type\s+)?(?:(?:{[\s\S]*?})|(?:\* as \w+))\s+from\s+['"][^'"]+['"];?\n?/g
		return content.replace(importRegex, '').trim()
	}

	rebuildFileContent(existingContent, mergedImports, newContentWithoutImports) {
		// 1. 移除原文件中的所有导入
		const contentWithoutImports = this.removeImports(existingContent)
		// 2. 构建新的导入块
		const importBlocks = this.buildImportBlocks(mergedImports)

		// 3. 合并内容
		const lines = contentWithoutImports.split('\n')
		let result = []

		// 添加导入块
		if (importBlocks.length > 0) {
			if (result.length > 0 && result[result.length - 1] !== '') {
				result.push('')
			}
			result.push(...importBlocks)
			result.push('')
		}

		// 添加文件顶部的注释（如果有）
		let i = 0
		while (
			i < lines.length &&
			(lines[i].trim().startsWith('//') || lines[i].trim().startsWith('/*') || lines[i].trim() === '')
		) {
			result.push(lines[i])
			i++
		}

		// 添加剩余内容
		const remainingContent = lines.slice(i).join('\n').trim()
		if (remainingContent) {
			result.push(remainingContent)
		}

		// 添加新生成的内容
		if (newContentWithoutImports) {
			if (result.length > 0 && result[result.length - 1] !== '') {
				result.push('')
			}
			result.push(newContentWithoutImports)
		}

		return result.join('\n')
	}

	buildImportBlocks(imports) {
		const blocks = []
		const sortedImports = Array.from(imports.values()).sort((a, b) => a.modulePath.localeCompare(b.modulePath))

		sortedImports.forEach(importInfo => {
			if (importInfo.importLine) {
				blocks.push(importInfo.importLine)
			}
		})
		return blocks
	}

	cleanup(tempDir) {
		fs.rm(tempDir, { recursive: true }, () => {
			console.log('✅ 删除临时文件完成！')
		})
	}
}

export default FileExecute
