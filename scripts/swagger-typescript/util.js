/* eslint-disable complexity */
/* eslint-disable no-console */
/* eslint-disable max-depth */
/* eslint-disable indent */
/* eslint-disable no-trailing-spaces */
/* eslint-disable no-tabs */

// 基础类型
const baseTypeSchemaMap = {
	string: {
		type: 'string'
	},
	number: {
		type: 'number'
	},
	integer: {
		type: 'number'
	},
	boolean: {
		type: 'boolean'
	},
	ref: {
		type: 'string'
	}
}

/**
 * 处理 Swagger schema，过滤路径并处理 originalRef 引用
 * @param {Object} schema - 原始 Swagger schema
 * @param {Array|String} pathsToInclude - 要包含的路径或路径数组（用于模糊匹配）
 * @returns {Object} - 处理后的 schema
 */
// 找到接口200的schema的originalRef属性，看是否有值
// 提取Result《》中的内容，去definitions中找对应的key
// 修改originalRef的值为Result《》中的内容
// definitions中找对应的key,然后遍历里面的properties属性，看是否还有originalRef属性
// 有的话继续在definitions中找对应的key,然后遍历里面的properties属性，看是否还有originalRef属性
// 递归直到没有originalRef属性
// 修改definitions中有遍历到的key保留，去掉没有遍历到的key
export function processSwaggerSchema(schema, pathsToInclude, pathUrlList = []) {
	// 深拷贝 schema 以避免修改原始对象
	const processedSchema = JSON.parse(JSON.stringify(schema))
	const usedDefinitions = new Set()
	const usedDefinitionsMap = {} // 名称映射

	// 将单个路径转换为数组
	const pathsArray = Array.isArray(pathsToInclude) ? pathsToInclude : [pathsToInclude]

	// 过滤路径
	const filteredPaths = {}
	const keyMap = {}
	pathUrlList.forEach(i => {
		const url = new URL(decodeURI(i))
		const arr = url.hash.split('/')
		const [, , tag, operationId] = arr
		keyMap[`${tag}${operationId}`] = true
	})
	for (const [path, methods] of Object.entries(processedSchema.paths)) {
		// 检查路径是否匹配任何包含的路径
		const shouldInclude = pathsArray.some(
			includePath => path.includes(includePath) || path.toLowerCase().includes(includePath.toLowerCase())
		)

		if (shouldInclude) {
			filteredPaths[path] = methods
		}
		// 过滤url路径地址
		for (const [, methodData] of Object.entries(methods)) {
			const key = `${methodData.tags[0]}${methodData.operationId}`
			if (keyMap[encodeURI(key)]) {
				filteredPaths[path] = methods
			}
		}
	}

	// 替换过滤后的路径
	processedSchema.paths = filteredPaths

	// 处理 originalRef 引用
	for (const [path, methods] of Object.entries(filteredPaths)) {
		for (const method of Object.values(methods)) {
			// 获取200相应的ts数据
			if (method.responses && method.responses['200'] && method.responses['200'].schema) {
				const schema200 = method.responses['200'].schema

				// 处理 originalRef
				if (schema200.originalRef) {
					// 检查是否是 Result«xxx» 格式
					const innerType = extractInnermostContent(schema200.originalRef)

					if (innerType) {
						// 提取 Result«» 中的内容

						// 假如是基础类型
						if (baseTypeSchemaMap[innerType]) {
							method.responses['200'].schema = baseTypeSchemaMap[innerType]
						} else {
							let newInnerType = innerType
							// 假如有中文，生成的ts会没有名称，需要改为英文形式
							if (hasChinese(innerType)) {
								if (!usedDefinitionsMap[innerType]) {
									newInnerType = method.operationId + 'Res'
									usedDefinitionsMap[innerType] = newInnerType
								} else {
									newInnerType = usedDefinitionsMap[innerType]
								}
							}
							// 假如是数组类型，为了保证生成的是数组，需要额外处理
							if (/List«.+»/.test(schema200.originalRef)) {
								schema200.type = 'array'
								schema200.items = {
									originalRef: newInnerType,
									$ref: '#/definitions/' + newInnerType
								}
							} else {
								if (/IPage«.+»/.test(schema200.originalRef)) {
									schema200.isPage = true
								}
								// 修改 originalRef 的值
								schema200.originalRef = newInnerType
								// 修改 $ref 的值
								schema200.$ref = '#/definitions/' + newInnerType
							}
						}
						if (!usedDefinitionsMap[innerType]) {
							usedDefinitionsMap[innerType] = innerType
						}
						// 记录使用的 definition
						usedDefinitions.add(innerType)

						// 递归处理 definitions 中的 originalRef
						processDefinitions(processedSchema.definitions, innerType, usedDefinitions, usedDefinitionsMap)
					} else {
						// 不是 Result«xxx» 格式，直接记录
						usedDefinitions.add(schema200.originalRef)
						processDefinitions(
							processedSchema.definitions,
							schema200.originalRef,
							usedDefinitions,
							usedDefinitionsMap
						)
					}
				}
			}
			if (method.parameters) {
				method.parameters = method.parameters.filter(i => {
					if (i.in !== 'path') {
						return true
					} else {
						// 过滤掉没有在path上使用的字段
						const reg = new RegExp(`{${i.name}}`)
						return reg.test(path)
					}
				})

				method.parameters.forEach(i => {
					if (i.in !== 'path' && i.schema && i.schema.originalRef) {
						usedDefinitions.add(i.schema.originalRef)
						if (hasChinese(i.schema.originalRef)) {
							const newName = method.operationId + 'Params'
							usedDefinitionsMap[i.schema.originalRef] = newName
							i.schema.originalRef = newName
							i.schema.$ref = '#/definitions/' + newName
						}
						processDefinitions(
							processedSchema.definitions,
							i.schema.originalRef,
							usedDefinitions,
							usedDefinitionsMap,
							'param'
						)
					}
					// 修改部分后端类型为ref的问题，转为string
					if (i.in === 'path' && i.type === 'ref') {
						i.type = 'string'
					}
				})
			}
		}
	}
	// 只保留使用到的 definitions
	const filteredDefinitions = {}
	for (const defName of usedDefinitions) {
		// console.log(defName, processedSchema.definitions[defName])
		if (processedSchema.definitions[defName]) {
			filteredDefinitions[usedDefinitionsMap[defName] || defName] = processedSchema.definitions[defName]
		}
	}
	// console.log('usedDefinitions', usedDefinitions)
	// console.log('usedDefinitionsMap', usedDefinitionsMap)
	// console.log('filteredDefinitions', filteredDefinitions)
	processedSchema.definitions = filteredDefinitions
	return processedSchema
}

/**
 * 递归处理 definitions 中的 originalRef
 * @param {Object} definitions - 所有定义
 * @param {String} defName - 当前处理的定义名称
 * @param {Set} usedDefinitions - 已使用的定义集合
 * @param {Object} usedDefinitionsMap - 已使用的定义集合映射
 * @param {String} suffix - 后缀
 */
function processDefinitions(definitions, defName, usedDefinitions, usedDefinitionsMap, suffix) {
	const definition = definitions[defName]
	if (!definition) return

	// 处理 properties 中的 originalRef
	if (definition.properties) {
		for (const [propName, propValue] of Object.entries(definition.properties)) {
			// 对应object的情况
			if (propValue.originalRef) {
				// 已经引用过的就直接略过
				if (propValue.isSet) continue
				usedDefinitions.add(propValue.originalRef)
				if (hasChinese(propValue.originalRef)) {
					let newName = (usedDefinitionsMap[defName] || '') + capitalizeWords(propName) + 'Obj'
					if (usedDefinitionsMap[propValue.originalRef]) {
						newName = usedDefinitionsMap[propValue.originalRef]
					} else {
						usedDefinitionsMap[propValue.originalRef] = newName
					}
					propValue.originalRef = newName
					propValue.$ref = '#/definitions/' + newName
				}
				propValue.isSet = true
				// 递归处理
				processDefinitions(definitions, propValue.originalRef, usedDefinitions, usedDefinitionsMap, suffix)
			}

			// 处理对应数组类型
			if (propValue.items && propValue.items.originalRef) {
				// 已经引用过的就直接略过
				if (propValue.items.isSet) continue
				let newName = (usedDefinitionsMap[defName] || '') + capitalizeWords(propName) + 'ListItem'
				// 假如已经存在了同一个引入的ts文件，则将后面的改为同一个引入的ts文件
				if (usedDefinitionsMap[propValue.items.originalRef]) {
					newName = usedDefinitionsMap[propValue.items.originalRef]
				} else {
					usedDefinitionsMap[propValue.items.originalRef] = newName
				}
				usedDefinitions.add(propValue.items.originalRef)
				propValue.items.originalRef = newName
				propValue.items.$ref = '#/definitions/' + newName
				// 解决循环引用造成的死循环
				propValue.items.isSet = true
				// 递归处理
				processDefinitions(
					definitions,
					propValue.items.originalRef,
					usedDefinitions,
					usedDefinitionsMap,
					suffix
				)
			}
		}
	}
}

function hasChinese(str) {
	return /[\u4e00-\u9fff]/.test(str)
}

// 整个字符串每个单词首字母大写
function capitalizeWords(str) {
	return str.replace(/\b\w/g, function (char) {
		return char.toUpperCase()
	})
}

// 提取《》最里面的内容
function extractInnermostContent(str) {
	// 先匹配最外层的内容
	const match = str.match(/«(.+)»/)
	if (!match) return null

	let content = match[1]

	// 如果内容中还包含 « »，继续提取
	while (content.includes('«') && content.includes('»')) {
		const innerMatch = content.match(/«(.+)»/)
		if (innerMatch) {
			content = innerMatch[1]
		} else {
			break
		}
	}

	return content
}
