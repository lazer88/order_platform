/* eslint-disable indent */
/* eslint-disable no-tabs */
/* eslint-disable no-console */
import { generateApi } from 'swagger-typescript-api'
import path from 'path'
import fs from 'fs'
import config from './swagger-config.js'
import SwaggerParser from '@apidevtools/swagger-parser'
import { processSwaggerSchema } from './util.js'
import FileExecute from './file-execute.js'

class GenerateApiClient {
	constructor(generatePrefix) {
		this.tempDir = config.output
		this.swaggerJsonPath = path.resolve(process.cwd(), './scripts/swagger-typescript/processed-output.json')
		this.fileExecute = new FileExecute()
		this.JsonPath = path.resolve(process.cwd(), './scripts/swagger-typescript/data.json')
		this.generatePrefix = generatePrefix || ''
	}

	async getPathConfig() {
		// 同步读取
		try {
			const data = fs.readFileSync(path.resolve(this.JsonPath), 'utf8')
			const jsonData = JSON.parse(data)
			return jsonData
		} catch (error) {
			console.error('读取文件出错:', error)
		}
	}

	async init() {
		console.log('开始生成TypeScript API...')
		const configJson = await this.getPathConfig()
		if (!configJson || !Object.keys(configJson).length) {
			console.error('请先增加配置文件再进行该操作')
			return
		}
		// 获取文件里面需要生成的接口和输出地址
		const urlConfig = this.getUrlConfig(configJson)
		for await (const [key, config] of Object.entries(urlConfig)) {
			const [filePath, apiUrl] = key.split('@')
			const filename = filePath.split(':')[1] || filePath
			const pathArr = filePath.split(':')
			const scope = pathArr?.length === 2 ? pathArr[0] : ''
			// 通过链接生成api文件
			const files = await this.generateTypeScriptAPI(apiUrl, config.urlList, scope)
			for (const i of files) {
				switch (i.fileName) {
					case 'http-client':
						break
					default: {
						// 2. 读取生成的内容
						let newContent = i.fileContent
						const genPathPrefix = `${this.generatePrefix}${scope}`
						let genPath = `.${genPathPrefix ? '/' + genPathPrefix : ''}/src/api/`
						if (i.fileName === 'data-contracts') {
							genPath = `.${genPathPrefix ? '/' + genPathPrefix : ''}/src/interface/`
						} else {
							// 修改interface引入
							newContent = newContent.replace(
								'from "./data-contracts"',
								`from \'@/interface/${filename}\'`
							)
						}
						await this.fileExecute.mergeContent(newContent, filename, genPath)

						break
					}
				}
			}

			// 4. 清理临时文件
			this.fileExecute.cleanup(this.tempDir)
			// 删除processed-output.json文件
			this.fileExecute.cleanup(this.swaggerJsonPath)
		}
		console.log('✅ API文件生成完成！')
	}

	getUrlConfig(configList) {
		const config = {}
		Object.entries(configList).forEach(([filePath, urls]) => {
			urls.forEach(i => {
				const url = new URL(decodeURI(i))
				const arr = url.hash.split('/')
				const [, model] = arr
				const fetchUrl = `http://${url.host}/gateway/${model}/v2/api-docs`
				const key = `${filePath}@${fetchUrl}`
				if (!config[key]) {
					config[key] = {
						filePath,
						urlList: []
					}
				}
				config[key].urlList.push(i)
			})
		})
		return config
	}
	async generateTypeScriptAPI(apiUrl, includePaths, scope) {
		try {
			const api = await SwaggerParser.parse(apiUrl)
			// 生成API
			// 处理 schema
			const processedSchema = processSwaggerSchema(api, [], includePaths)

			// 保存处理后的 schema
			fs.writeFileSync(path.resolve(this.swaggerJsonPath), JSON.stringify(processedSchema, null, 2))

			const file = await generateApi({
				...config,
                scope, // 自定义作用域
				input: path.resolve(this.swaggerJsonPath),
				hooks: {
					onCreateRoute: routeData => {
						// 对路由进行过滤
						// if (routeData.raw.route === '/consult-api/v1/manager/consultDispatchRule/detail/{id}') {
						// 	console.log('routeData', routeData.responseBodySchema)
						// 	return routeData
						// }
						return routeData
					},
					onFormatRouteName: (routeInfo, templateRouteName) => {
						const { route, method } = routeInfo
						// 应用名称转换
						return this.transformOperationName(routeInfo.operation, route, method)
					},
					onFormatTypeName: (typeName, rawTypeName, schemaType) => {
						if (typeName.startsWith('I')) {
							return typeName
						}
						return 'I' + typeName
					},
					onParseSchema: (originalSchema, parsedSchema) => {
						// console.log('originalSchema', originalSchema)
						// console.log('parsedSchema', parsedSchema)
						// parsedSchema.name = 'aaaaaaaa' // 改变引入
						// parsedSchema.content = 'bbbbbbbb' // 改变填写
						// 处理枚举值
						if (parsedSchema.isEnum) {
							// 确保枚举名称有意义
							if (!parsedSchema.name || parsedSchema.name === 'undefined') {
								const enumValues = parsedSchema.enum.join('_')
								parsedSchema.name = `Enum${enumValues}`.substring(0, 50) // 限制名称长度
							}
						}

						return parsedSchema
					}
				}
			})
			// 删除 HTTP 客户端文件
			const httpClientFiles = ['http-client.ts', 'base-http-client.ts', 'HttpClient.ts']

			httpClientFiles.forEach(file => {
				const filePath = path.join(config.output, file)
				if (fs.existsSync(filePath)) {
					fs.unlinkSync(filePath)
					console.log(`已删除: ${file}`)
				}
			})
			return file.files
		} catch (error) {
			console.error('生成TypeScript API时出错:', error)
			process.exit(1)
		}
	}
	transformOperationName(operation, route, method) {
		// 示例：将驼峰命名转换为帕斯卡命名
		const pascalCase = str => str.replace(/([A-Z])/g, ' $1').replace(/^./, str[0].toUpperCase())

		// 移除路径参数
		const cleanRoute = route.replace(/\/\{[^}]+\}/g, '')
		const routeParts = cleanRoute.split('/').filter(part => part.length > 0)

		// 生成有意义的接口名称
		const lastPart = routeParts[routeParts.length - 1] || 'default'
		const methodName = method.toLowerCase()

		let operationName = ''

		if (methodName === 'get' && routeParts.length === 1) {
			operationName = `get${pascalCase(lastPart)}List`
		} else if (methodName === 'get') {
			operationName = `get${pascalCase(lastPart)}`
		} else if (methodName === 'post') {
			operationName = `create${pascalCase(lastPart)}`
		} else if (methodName === 'put' || methodName === 'patch') {
			operationName = `update${pascalCase(lastPart)}`
		} else if (methodName === 'delete') {
			operationName = `delete${pascalCase(lastPart)}`
		} else {
			operationName = `${methodName}${pascalCase(lastPart)}`
		}

		return operationName
	}
}
const generate = new GenerateApiClient('packages/')
// 执行生成
generate.init()
