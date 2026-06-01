import { ColumnsType } from 'antd/es/table'
import { AllMaterialItem, CommodityItem } from '../../../components/spare-parts-commodity/config'
import { FormInstance } from '@/components/form-render'
import { ConsultData, IOpptyPermissionKeyRes, TModelOrlData, TPricingReplies } from './interface'

export enum REPLY_TYPE {
	/**咨询答复vo，包含产品选型、交货周期和待报价*/
	DELIVERYREPLY = 'deliveryReply',
	/**技术信息答复vo*/
	TECHNICALREPLY = 'technicalReply',
	/**核价物料信息vo*/
	PRICINGREPLIES = 'pricingReplies',
	/**货期信息-采购信息VO*/
	PROCUREMENTREPLY = 'procurementReply',
	/**货期信息-生产答复vo*/
	PRODUCTIONREPLY = 'productionReply'
}

// ==================== 表格列定义 ====================
export const getMaterialColumns = (outRecord: CommodityItem) => {
	return [
		{
			title: '序号',
			dataIndex: 'index',
			width: 60,
			align: 'center',
			render: (_: any, __: any, index: number) => index + 1
		},
		{
			title: '物料名称',
			dataIndex: 'materialName',
			width: 120
		},
		{
			title: '物料编码',
			dataIndex: 'materialCode',
			width: 120,
			render: (text: string) => text || '--'
		},
		{
			title: '单位',
			dataIndex: 'unit',
			width: 60,
			render: (text: string) => text || '--'
		},
		{
			title: '下挂数量',
			dataIndex: 'quantity',
			width: 80,
			render: (text: number, _record: AllMaterialItem) => {
				return (
					<div>
						<span>{text}</span> x <span>{outRecord.quantity || '--'}</span>
					</div>
				)
			}
		}
	] as ColumnsType<AllMaterialItem>
}

// ==================== 权限检查 ====================

type PermissionItem = { check: boolean; edit?: boolean; name?: string }
type PermissionSection = Record<string, PermissionItem>
export type PermissionData = Record<string, PermissionSection>

/** 权限初始化数据结构 */
export const PERMISSION_INIT_DATA: PermissionData = {
	deliveryReply: {
		productType: { check: false, edit: false },
		referenceModel: { check: false, edit: false },
		referenceModelMaterialCode: { check: false, edit: false },
		applicationModel: { check: false, edit: false },
		series: { check: false, edit: false },
		selectionReportFile: { check: false, edit: false },
		description: { check: false, edit: false },
		deliveryCycle: { check: false, edit: false, name: 'deliveryCycle' },
		financialQuotation: { check: false, edit: false },
		sparePartsCommodityList: { check: false, edit: false, name: 'sparePartsCommodityList' }
	},
	technicalReply: {
		isCompressorNonstandard: { check: false, edit: false },
		compressorNonstandardDesc: { check: false, edit: false },
		isInverterNonstandard: { check: false, edit: false },
		inverterNonstandardDesc: { check: false, edit: false },
		isShellNonstandard: { check: false, edit: false },
		shellNonstandardDesc: { check: false, edit: false },
		nonstandardDescription: { check: false, edit: false },
		longTermDevCycle: { check: false, edit: false },
		graphicAndTextDevCycle: { check: false, edit: false }
	},
	pricingReplies: {
		pricingReplies: { check: false, edit: false }
	},
	procurementReply: {
		compressorProcurementCycle: { check: false, edit: false },
		shellProcurementCycle: { check: false, edit: false },
		inverterProcurementCycle: { check: false, edit: false },
		longTermProcurementCycle: { check: false, edit: false }
	},
	productionReply: {
		isCompressorStock: { check: false, edit: false },
		compressorProductionDays: { check: false, edit: false },
		wholeMachineProductionCycle: { check: false, edit: false }
	}
}

/**
 * 根据权限key计算最终的字段可见/可编辑状态
 */
export function computeEditPermission(
	consultDetail: ConsultData | undefined,
	permissionKey: IOpptyPermissionKeyRes,
	showType?: string
): PermissionData {
	const data: PermissionData = JSON.parse(JSON.stringify(PERMISSION_INIT_DATA))
	if (!consultDetail?.id) return data

	permissionKey?.visibleFieldTags?.forEach((i: string) => {
		Object.values(data).map(v => {
			if (v[i]) {
				v[i].check = true
			}
		})
	})
	permissionKey?.editableFieldTags?.forEach((i: string) => {
		Object.values(data).map(v => {
			if (v[i]) {
				v[i].edit = true
			}
		})
	})

	// 如果是查看，所有的可编辑变成不可编辑
	if (showType == 'see' || showType == 'receive') {
		Object.values(data).map(v => {
			Object.values(v)?.map(val => {
				val.check = true
			})
		})
		Object.values(data).map(v => {
			Object.keys(v)?.map(item => {
				if (consultDetail?.invisibleFieldTags?.includes(item)) {
					v[item].check = false
				}
			})
		})
	}

	return data
}

/**
 * 解析 deliveryReply 数据为表单回填需要的格式
 */
export function parseDeliveryReplyForForm(deliveryReply: any) {
	if (!deliveryReply) return {}

	const referenceModelMaterialCode = deliveryReply?.referenceModelMaterialCode?.split('/')
	const referenceModel = {
		series: deliveryReply?.series,
		category: deliveryReply?.categoryId,
		commodityModel: deliveryReply?.referenceModel,
		commodityId: deliveryReply?.referenceModelCommodityId,
		commodityCode: referenceModelMaterialCode?.[0],
		productionCode: referenceModelMaterialCode?.[1],
		label: `${deliveryReply?.series ? deliveryReply?.series + '/' : ''}${
			deliveryReply?.referenceModel ? deliveryReply?.referenceModel : ''
		}${deliveryReply?.referenceModelMaterialCode ? '/' + deliveryReply?.referenceModelMaterialCode : ''}`
	}
	const applicationModel = {
		value: deliveryReply?.applicationModel,
		label: deliveryReply?.applicationModel,
		commodityModel: deliveryReply?.applicationModel,
		commodityId: deliveryReply?.applicationModelCommodityId
	}

	return {
		referenceModel,
		applicationModel,
		consultFormValues: {
			productType: deliveryReply?.productType ? deliveryReply?.productType?.toString() : null,
			referenceModel: referenceModel.label,
			referenceModelMaterialCode:
				referenceModelMaterialCode?.length > 1
					? referenceModelMaterialCode?.[1]
					: referenceModelMaterialCode?.[0],
			applicationModel: applicationModel.label,
			series: deliveryReply?.series,
			selectionReportFile: deliveryReply?.selectionReportFile
				? JSON.parse(deliveryReply?.selectionReportFile)?.map((v: { fileName: any; fileUrl: any }) => ({
						name: v.fileName,
						src: v.fileUrl
				  }))
				: null,
			description: deliveryReply?.description
		}
	}
}

/**
 * 解析备品备件列表数据为表单格式 , 如果是已完结状态，展示物料列表只跟replyMaterialVOList是否有数据关联
 */
export function parseSparePartsForForm(partsCommodityVOList: any[], dictMap: any, isCompleted: boolean): any[] {
	if (!partsCommodityVOList?.length) return []

	return partsCommodityVOList.map((v: any, index: number) => {
		let replyMaterialVOList = v?.replyMaterialVOList?.map((item: any) => ({
			...item,
			consultOrderDeliveryMaterialId: item?.consultOrderDeliveryMaterialId,
			hangingQty: item?.quantity ?? 0
		}))
		return {
			...v,
			key: (index + 1).toString(),
			hasMaterial: isCompleted ? Boolean(v?.replyMaterialVOList?.length ?? 0 > 0) : v?.isMaterialLink === 2,
			commodityModel: v?.commodityModel,
			commodityId: v?.commodityId,
			unit: dictMap?.map?.consult_commodity_unit?.find((item: any) => item?.label == v?.unit)?.value || '',
			qty: v.quantity,
			materialList:
				isCompleted && v?.replyMaterialVOList?.length > 0
					? replyMaterialVOList
					: v?.isMaterialLink === 2
					? replyMaterialVOList
					: [],
			materials:
				isCompleted && v?.replyMaterialVOList?.length > 0
					? replyMaterialVOList
					: v?.isMaterialLink === 2
					? replyMaterialVOList
					: []
		}
	})
}

// ==================== 提交数据构建 ====================

/**
 * 构建 deliveryReply 提交数据
 */
export function buildDeliveryReply({
	consultRes,
	modelOrlData,
	consultDetail,
	checkEditPermission,
	deliveryCycleEdit
}: {
	consultRes: any
	modelOrlData: TModelOrlData
	consultDetail?: ConsultData
	checkEditPermission: PermissionData
	deliveryCycleEdit: { value?: number; edit?: boolean }
}) {
	const { applicationModel, referenceModel } = modelOrlData
	const {
		applicationModel: conRes_applicationModel,
		referenceModel: conRes_referenceModel,
		description,
		productType,
		referenceModelMaterialCode
	} = consultRes

	const hasDeliveryEdit =
		Object.values(checkEditPermission[REPLY_TYPE.DELIVERYREPLY]).findIndex(
			v => v.edit && v?.name != 'deliveryCycle' && v?.name != 'sparePartsCommodityList'
		) > -1

	let deliveryReply = null
	if (hasDeliveryEdit) {
		const file = consultRes?.selectionReportFile ?? []
		deliveryReply = {
			applicationModel: applicationModel ? applicationModel?.commodityModel : conRes_applicationModel,
			applicationModelCommodityId: applicationModel?.commodityId,
			consultOrderDeliveryId: consultDetail?.id,
			description: description,
			productType: productType,
			categoryId: referenceModel?.category,
			referenceModel: referenceModel ? referenceModel?.commodityModel : conRes_referenceModel,
			referenceModelCommodityId: referenceModel?.commodityId,
			referenceModelMaterialCode: referenceModel?.productionCode
				? referenceModel?.commodityCode + '/' + referenceModel?.productionCode
				: referenceModel?.commodityCode
				? referenceModel?.commodityCode
				: referenceModelMaterialCode,
			selectionReportFile: JSON.stringify(
				file?.map((v: { name: any; src: any }) => ({
					fileName: v.name,
					fileUrl: v.src
				}))
			),
			series: consultRes?.series,
			id: consultDetail?.deliveryReply?.id
		}
	}

	// 如果有交货周期编辑权限，追加 deliveryCycle
	if (checkEditPermission?.deliveryReply?.deliveryCycle?.edit && deliveryCycleEdit.value) {
		deliveryReply = {
			...deliveryReply,
			id: consultDetail?.deliveryReply?.id,
			deliveryCycle: deliveryCycleEdit.value
		}
	}

	return deliveryReply
}

/**
 * 校验核价物料信息，返回错误消息或 null
 */
export function validatePricingReplies(pricingRes: any, satisfyReceiveCondition?: number): string | null {
	const { pricingReplies, editingKey }: { pricingReplies: TPricingReplies[]; editingKey: string } =
		pricingRes?.pricingReplies ?? {}

	const config: Record<string, boolean> = {
		1: pricingReplies?.length === 0 && satisfyReceiveCondition === 1,
		2: !!editingKey && editingKey !== '修改' && satisfyReceiveCondition === 1,
		3: pricingReplies?.length > 100,
		4: pricingReplies?.findIndex(v => v.type == 3) == -1 && satisfyReceiveCondition === 1
	}
	const values: Record<string, string> = {
		1: '请添加核价物料信息',
		2: '先保存核价物料信息数据',
		3: '加减物料明细最多100行',
		4: '必须包含一个参考机型'
	}

	return (
		Object.keys(config)
			.map(key => (config[key] ? values[key] : undefined))
			.find(e => e) ?? null
	)
}

/**
 * 构建 pricingReplies 提交数据
 */
export function buildPricingReplies(pricingReplies: TPricingReplies[], stateId?: number) {
	return pricingReplies?.map((v: TPricingReplies) => ({
		type: v?.type,
		code: v?.code,
		qty: v?.qty,
		commodityCode: v?.topCode,
		unit: v?.unit,
		modelOrName: v?.model,
		signalCode: v?.signalCode,
		warningMsg: v?.warningMsg,
		id: v?.id,
		consultOrderDeliveryId: stateId
	}))
}

/**
 * 构建备品备件提交数据
 */
export function buildSparePartsCommodityList(
	sparePartsCommodityList: CommodityItem[],
	consultDetailId?: number,
	dictUnitMap?: Record<string, any>
) {
	return sparePartsCommodityList?.map((item: CommodityItem) => ({
		id: item?.id,
		commodityModel: item?.commodityModel,
		consultOrderDeliveryId: consultDetailId,
		quantity: item?.qty,
		unit: item?.unit ? dictUnitMap?.[item?.unit] : '',
		isMaterialLink: item?.hasMaterial ? 2 : 1,
		materialList: item?.hasMaterial
			? item?.materials?.map((v: AllMaterialItem) => ({
					...v,
					consultOrderDeliveryId: consultDetailId,
					quantity: v?.hangingQty
			  }))
			: []
	}))
}

// ==================== 表单 watch 联动 ====================

/**
 * 创建表单联动 watch 配置
 */
export function createFormWatch(
	consultDetail: ConsultData | undefined,
	setConsultDetail: React.Dispatch<React.SetStateAction<ConsultData | undefined>>,
	setSatisfyReceiveCondition: React.Dispatch<React.SetStateAction<number | undefined>>,
	setLastProductTypeVal: React.Dispatch<React.SetStateAction<string | undefined>>,
	setResultModalConfig: any,
	setModelOrlData: any,
	modelOrlData: TModelOrlData,
	consultFormRef: React.RefObject<FormInstance>,
	lastProductTypeVal?: string
) {
	return {
		wholeMachineProductionCycle: (e: any) => {
			let { deliveryReply, procurementReply, technicalReply } = (consultDetail ?? {}) as any
			if (consultDetail?.templateType == 1) return
			setConsultDetail({
				...consultDetail,
				deliveryReply: {
					...deliveryReply,
					deliveryCycle:
						(e ?? 0) +
						(procurementReply?.longTermProcurementCycle ?? 0) +
						(technicalReply?.longTermDevCycle ?? 0)
				}
			} as ConsultData)
		},
		referenceModel: (e: any) => {
			if (!modelOrlData.referenceModel?.label && e) {
				let seriesSpl = consultDetail?.categoryName?.split('/')
				consultFormRef?.current?.setValues({
					series: seriesSpl?.[seriesSpl?.length - 1]
				})
			} else if (!e) {
				consultFormRef?.current?.setValues({
					series: void 0
				})
			}
		},
		satisfyReceiveCondition: (e?: number) => {
			setSatisfyReceiveCondition(e)
		},
		productType: (e?: string) => {
			if (e == '1' && Number(lastProductTypeVal)) {
				setResultModalConfig({
					title: '提示',
					open: true,
					contTxt: {
						title: '更改提醒',
						txt: `标准机的申请型号必须是已上架的产品`,
						warn: '更改产品类型后需要重新选择申请型号，你还要继续吗？'
					}
				})
			} else {
				setLastProductTypeVal(e)
				if (modelOrlData.submitApplicationModelErr === '商品未上架，请修改产品类型为衍生机或者全新开发') {
					consultFormRef?.current?.removeErrorField('applicationModel')
					setModelOrlData({ submitApplicationModelErr: '' })
				}
			}
		}
	}
}
