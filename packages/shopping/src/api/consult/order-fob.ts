import { ADMIN_API, COMMODITY_API, CONSULT_API, OPPTY_API, ORDER_CLIENT_API, del, get, post } from '../request'
import { IListResponseData } from '@/interface/api'
import {
	ICategoryListItem,
	IConsultFobListItem,
	IConsultOrderDeliveryDetail,
	IConsultSubmitOrderListItem,
	IEditConsultOrderDeliveryDetail,
	IMachineEnvItem,
	IMachineTypeItem,
	INonstandardPointListItem,
	IUsageEnvItem
} from '@/interface/consult-order'
import { ICheckDispatchRulerUsingPOSTParams, IConsultDispatchRuleCheckResultVO } from '@/interface/consult/order-fob';
import {
	IOrderDeliveryReplyRecordListItem,
	IOrderHistoryConsultListItem
} from '@/views/consult/consult-order/delivery/order-delivery/interface'

// 咨询单-货期咨询列表
export const getConsultOrderFobList = (data: object) =>
	post<IListResponseData<IConsultFobListItem[]>>(`${CONSULT_API}/client/consultOrderDelivery/getPageList`, { data })

// 咨询单-二类咨询列表
export const getConsultOrderSecondList = (data: object) =>
	post<IListResponseData<IConsultFobListItem[]>>(`${CONSULT_API}/client/second-order-consult/getPageList`, { data })

// 获取产品系列
export const getCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getAuthorizationCategoryTree`)

// 删除货期咨询模板
export const delConsultOrderDelivery = (data: { consultId: number; consultType?: number }) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/deleteTemplate`, {
		data
	})

// 编辑货期咨询模板(回显)
export const getEditConsultOrderDeliveryDetail = (data: { consultId: number; consultType?: number }) =>
	post<IEditConsultOrderDeliveryDetail>(`${CONSULT_API}/client/consultOrderDelivery/editDeliveryConsultTemplate`, {
		data
	})

// 通用模板提交
export const addCommonConsultOrderDelivery = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/saveAndSubmitCommonTemplate`, { data })

// 大机组模板提交
export const addMachineConsultOrderDelivery = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/saveAndSubmitMachineTemplate`, { data })

// 货期咨询单提交
export const addConsultOrderDelivery = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/saveAndSubmitDeliveryTemplate`, { data })

// 通用模板提交存草稿
export const addCommonConsultOrderDeliveryDraft = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/saveCommonTemplateDraft`, { data })

// 大机组模板提交存草稿
export const addMachineConsultOrderDeliveryDraft = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/saveMachineTemplateDraft`, { data })

// 提交存草稿
export const addConsultOrderDeliveryDraft = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/saveDeliveryTemplateDraft`, { data })

// 根据咨询单id查询货期咨询模板
export const getConsultOrderDeliveryByCode = (data: { consultId: number; consultType?: number }) =>
	post<IConsultOrderDeliveryDetail>(`${CONSULT_API}/client/consultOrderDelivery/viewDeliveryConsult`, {
		data
	})

// 获取可能存在的腐蚀物质信息
export const getConsultWaterMachineUsageEnvCorrosive = (usageScenariosId: string) =>
	get<IMachineEnvItem[]>(
		`${CONSULT_API}/client/consultWaterMachineUsageEnvironment/listWaterMachineCorrosiveSubstanceInfoById/${usageScenariosId}`
	)

// 获取通用模板水机使用环境信息
export const getWaterMachineUsageEnvironment = () =>
	post<{ id: string; name: string }[]>(
		`${CONSULT_API}/client/consultWaterMachineUsageEnvironment/listWaterMachineUsageEnvironmentInfo`
	)

// 获取通用模板水机使用场合信息
export const getWWaterMachineUsage = (usageEnvironmentId: string) =>
	get<IUsageEnvItem[]>(
		`${CONSULT_API}/client/consultWaterMachineUsageEnvironment/listWaterMachineUsageScenarioInfoById/${usageEnvironmentId}`
	)

// 订单结算（货期咨询下单）
export const orderSettleDeliveryConsult = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderInfo/orderSettleDeliveryConsult`, { data })

// 咨询单创建产品选择
export const getProductList = (data: any) =>
	post(`${CONSULT_API}/client/commodityCategory/getCategoryTreeByGreeEnableCommodity`, { data })

// 获取非标点数据
export const getNonStandardPoint = (categoryId: string) =>
	get<INonstandardPointListItem[]>(`${COMMODITY_API}/commodityNonstandardPointItem/getItemListByCategoryId`, {
		params: { categoryId }
	})

// 根据指定用户获取项目分页列表
export const getUserProjectPageList = (data: any) => post(`${OPPTY_API}/pc/opptyProjectInfo/pageByUserId`, { data })

// 获取格力已启用状态商品范围的类目树
export const getCommodityCategoryTree = () =>
	get<ICategoryListItem[]>(`${COMMODITY_API}/commodityCategory/getCategoryTreeByGreeEnableCommodity`)

// 获取所有类目树
export const getCommodityCategoryTreeV2 = () =>
	get<ICategoryListItem[]>(`${COMMODITY_API}/commodityCategory/getCategoryTreeWithinUserProductLinePermissions`)

// 获取所有类目树
export const getCommodityCategoryTreeV3 = () =>
	get<ICategoryListItem[]>(`${COMMODITY_API}/commodityCategory/getCategoryTreeWithinUserProductLinePermissionsV2`)

// 获取机组类型配置列表
export const getOrderMachineType = (categoryIdList: number[]) =>
	post<IMachineTypeItem[]>(`${ORDER_CLIENT_API}/orderMachineTypeConfig/list`, {
		data: {
			categoryIdList
		}
	})

// 货期咨询-答复记录列表
export const getConsultOrderDeliveryReplyRecord = (id: number) =>
	get<IOrderDeliveryReplyRecordListItem[]>(`${CONSULT_API}/client/consultOrderDeliveryReplyRecord/list/${id}`)

// 货期咨询-二类查询项目关联的历史咨询单
export const getConsultHistoryList = (data: any) =>
	post<IListResponseData<IOrderHistoryConsultListItem[]>>(
		`${CONSULT_API}/client/consultOrderDelivery/pageConsultDeliveryHistoryList`,
		{
			data
		}
	)

// 货期咨询分页-申请成品码
export const consultApplyFinishProductCodeExport = (id: number) =>
	post<any>(`${CONSULT_API}/client/consultOrderDelivery/applyFinishProductCode`, {
		data: {
			id
		},
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})

// 货期咨询分页,下订单操作
export const getConsultListOrderForSubmit = (consultOrderDeliveryIds: number[]) =>
	post<IConsultSubmitOrderListItem[]>(`${CONSULT_API}/client/consultOrderDeliveryReply/listForOrder`, {
		data: {
			consultOrderDeliveryIds
		}
	})

// 二列咨询-标记为已完结不涉及下单
export const markSecondFinished = (data: { consultIdList: number[] }) =>
	post(`${CONSULT_API}/client/second-order-consult/markAsFinishedNoOrder`, { data })

//下载设备清单模版
export const secondOrderConsultClientImportTemplateDownload = () =>
	get(`${CONSULT_API}/client/second-order-consult/secondOrderConsultImportTemplateDownload`)

// 货期咨询-二类订单-审批-确定导入
export const secondOrderConsultClientImportSure = (params: object) =>
	get(`${CONSULT_API}/client/second-order-consult/secondOrderConsultImportPriceImportSure`, { params })

// 货期咨询-二类订单-审批-导入失败数据下载
export const secondOrderConsultClientImportFailList = (params: object) =>
	get(`${CONSULT_API}/client/second-order-consult/secondOrderConsultImportFailList`, {
		params,
		responseType: 'blob'
	})

// 导入设备清单获取数据
export const secondOrderConsultClientImportDeviceList = (data: object) =>
	post(`${CONSULT_API}/client/second-order-consult/secondOrderConsultImportPriceImport`, {
		data
	})

// 导入价格获取
export const getConsultOrderManageDeliveryByCode = (data: { consultId: number; consultType?: number }) =>
	post<IConsultOrderDeliveryDetail>(
		`${CONSULT_API}/client/consultOrderDelivery/viewDeliveryConsultForManagerApproval`,
		{
			data
		}
	)

// 导入价格
export const submitConsultOrderClientImportDevice = (data: { consultId: number; consultType?: number }) =>
	post<IConsultOrderDeliveryDetail>(
		`${CONSULT_API}/client/second-order-consult/secondOrderConsultImportPriceSubmit`,
		{
			data
		}
	)
// 备品备件草稿提交
export const saveSparePartsTemplateDraft = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/saveSparePartsTemplateDraft`, { data })

// 备品备件提交
export const submitSparePartsTemplate = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/saveAndSubmitSparePartsDeliveryTemplate`, { data })
/**
 * No description
 *
 * @tags 咨询单派单规则表接口
 * @name CreateCheckDispatchRuler
 * @summary 是否维护咨询单派单规则
 * @request POST:/consult-api/v1/client/consultDispatchRule/checkDispatchRuler
 * @secure
 * @response `200` `ICreateCheckDispatchRulerData` OK
 * @response `201` `void` Created
 * @response `401` `void` Unauthorized
 * @response `403` `void` Forbidden
 * @response `404` `void` Not Found
 */
export const checkConsultOrderDispatchRuler = (
	dispatchRuleCheckDTO: ICheckDispatchRulerUsingPOSTParams,
) =>
	post<IConsultDispatchRuleCheckResultVO>(
		`${CONSULT_API}/client/consultDispatchRule/checkDispatchRuler`,
		{
			data: dispatchRuleCheckDTO
		},
	);