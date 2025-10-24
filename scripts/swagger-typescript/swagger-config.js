/* eslint-disable no-tabs */
/* eslint-disable indent */
import path from 'path'

// 常用路径
export const API_MAPPING = {
	// 认证/管理
	'/gree-business-order-auth/oauth': 'OAUTH',
	'/gree-business-order-admin/admin-api/v1': 'ADMIN_API',
	'/gree-business-order/api/v1': { oms: null, shopping: 'API' },

	// 工具
	'/gree-business-order-tool/tool-api/v1': 'TOOL_API',
	'/gree-business-order-tool/admin-api/v1': 'TOOL_ADMIN_API',

	// 线索/商机
	'/gree-business-order-clue/admin-api/v1': 'CLUE_API',
	'/gree-business-order-oppty/oppty-api/v1': 'OPPTY_API',

	// 客户/渠道
	'/gree-cos-customer/admin-api/v1': 'CUSTOMER_API',
	'/gree-cos-channel/admin-api/v1': 'CHANNEL_API',
	'/gree-cos-channel/admin-api/v2': 'CHANNEL_API_V2',
	'/gree-crm-channel/admin-api/v2': { oms: null, shopping: 'CHANNEL_ADMIN_API' },

	// 任务
	'/gree-business-order-task/admin-api/v1': 'TASK_API',

	// 财务
	'/gree-cos-finance/admin-api/v1': 'FINANCE_API',
	'/gree-cos-finance/admin-api/v2': { oms: null, shopping: 'FINANCE_V2_API' },

	// 商品
	'/gree-cos-commodity/admin-api/v1': 'COMMODITY_API',
	'/gree-cos-commodity/admin-api/v2': { oms: 'COMMODITY_API_V2', shopping: null },

	// 工作流
	'/gree-crm-activiti/activiti-api/v1': 'ACTIVITI_API',
	'/gree-crm-activiti/admin-api/v1': 'ACTIVITI_ADMIN_API',

	// 合同/通知
	'/gree-business-order-contract/contract-api/v1': 'CONTRACT_API',
	'/gree-business-order-notice/admin-api/v1': 'NOTICE_API',

	// 抽奖
	'/prize-draw/admin-api/v1': { oms: null, shopping: 'PRICE_DRAW_API' },

	// 库存
	'/gree-cos-stock/admin-api/v1': 'STOCK_API',

	// 咨询
	'/gree-business-order-consult/consult-api/v1': 'CONSULT_API',

	// 客户工具
	'/gree-business-order-client-tool/client-tool-api/v1': 'CLIENT_TOOL_API',

	// 订单
	'/gree-business-order-order/order-api/v1': { oms: null, shopping: 'ORDER_API' },
	'/gree-business-order-order/order-api/v1/client': { oms: null, shopping: 'ORDER_CLIENT_API' },
	'/gree-business-order-order/order-api/v1/manager': { oms: 'ORDER_API', shopping: null },

	// 订单管理端
	'/gree-business-order-order/admin-api/v1/manager': { oms: 'ORDER_ADMIN_API', shopping: null },
	'/gree-business-order-order/admin-api/v1/client': { oms: 'ORDER_API_V2', shopping: 'MERCHANT_API' },

	// 订单报表
	'/gree-business-order-order-report/order-api/v1/client': { oms: null, shopping: 'ORDER_REPORT_API' },
	'/gree-business-order-order-report/order-api/v1/manager': { oms: 'ORDER_REPORT_API', shopping: null },
	'/gree-business-order-order-report/admin-api/v1/manager': { oms: 'ORDER_REPORT_ADMIN_API', shopping: null }
}
// 配置参数
const config = {
	name: 'api.ts', // 生成的TS文件名称
	output: path.resolve(process.cwd(), './scripts/swagger-typescript/api-generate-tmp'), // 输出目录
	// url: 'http://106.55.144.157:8401/gateway/gree-crm-consult/v2/api-docs', // Swagger文档URL
	// 或者使用本地文件
	// input: path.resolve(process.cwd(), './swagger.json'),

	// 模板配置
	templates: path.resolve(process.cwd(), './scripts/swagger-typescript/api-templates'), // 自定义模板目录
	fileName: 'api',
	// 生成选项
	generateClient: true, // 生成HTTP客户端
	generateResponses: true, // 生成响应类型
	generateRouteTypes: false, // 生成路由类型
	generateUnionEnums: true, // 生成联合枚举
	extractRequestParams: false, // 提取请求参数
	extractResponseBody: true, // 提取响应体
	modular: true, // 模块化生成
	cleanOutput: true, // 清理输出目录
	// 特殊情况处理配置
	httpClientType: 'axios', // HTTP客户端类型：axios, fetch
	defaultResponseType: 'void', // 默认响应类型
	singleHttpClient: true, // 单一HTTP客户端实例
	unwrapResponseData: true, // 解包响应数据
	apiMapping: API_MAPPING,
	prettier: {
		// Prettier配置
		printWidth: 120,
		tabWidth: 2,
		trailingComma: 'all',
		parser: 'typescript'
	}
}

export default config
