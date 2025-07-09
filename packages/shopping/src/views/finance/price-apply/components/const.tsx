import { Form, Input, message, Select, Space, Table, Tooltip, Typography } from 'antd'
import { Schema } from 'form-render'
import { getBtnJurisdiction, showStringByLength, toPrice } from '@/utils/common'
import dayjs from 'dayjs'
import OverLine from '@/components/overLine'
import _, { isBoolean, isNumber } from 'lodash'
import modules from './const.module.scss'
import { DataType, excelRoundType, PAItem } from './interface'
import { todoTaskType } from '@/views/approval/finance-price-application/view/interface'
import { MenuItemType } from 'antd/es/menu/interface'
import warningIcon from '@/assets/images/icons/warning.png'
import { QuestionCircleOutlined } from '@ant-design/icons'

export const getOrderStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		21: '#F3B617', // 待提交
		22: '#503FA6', // 审批中
		23: '#F03C3C', // 已驳回
		24: '#45AF2E', // 已通过
		33: '#B0AEB9', // 已失效
		39: '#B0AEB9', // 已作废
		68: '#B0AEB9', // 已禁用
		70: '#45AF2E', // 生效中
		73: '#B0AEB9' // 已取消
	}
	return obj[status]
}
export const statusColor = (status: number | string) => {
	const obj: { [key: number | string]: string } = {
		77: '#503fa6',
		124: '#503fa6',
		125: '#F3B617',
		126: '#F03C3C',
		127: '#503fa6',
		128: '#F3B617',
		129: '#F1761C',
		80: '#503fa6',
		81: '#F3B617',
		82: '#F1761C',
		83: '#F3B617',
		17: '#45AF2E',
		84: '#B0AEB9',
		121: '#F3B617',
		122: '#F1761C',
		130: '#F1761C'
		// 17: '#45af2e', //已完成
		// 23: '#f03c3c', //已驳回
		// 77: '#503fa6', //待付款
		// 78: '#503fa6', // 待审核
		// 79: '#f1761c', // 已审核
		// 80: '#503fa6', // 待发货
		// 81: '#f3b617', // 部分发货
		// 82: '#f1761c', // 已发货
		// 83: '#f3b617', // 部分签收
		// 84: '#bcbcbc' // 已取消
	}
	return obj[status]
}
const operatePermiss = [
	{ label: '新增', value: 'add' },
	{ label: '查看', value: 'look' },
	{ label: '审批单', value: 'approve' },
	{ label: '审批进度', value: 'approve-progress' },
	{ label: '编辑', value: 'edit' },
	{ label: '提交', value: 'submit' },
	{ label: '删除', value: 'delete' },
	{ label: '作废', value: 'void' },
	{ label: '禁用', value: 'change-status' },
	{ label: '启用', value: 'change-status' },
	{ label: '调整', value: 'adjust' },
	{ label: '查看预估价', value: 'look-estimated-price' },
	{ label: '查看正式价', value: 'official-price' },
	{ label: '申请延期', value: 'extension' },
	{ label: '申请提前发货', value: 'advance-shipment' },
	{ label: '取消', value: 'cencel' }
]
export const bntList = [
	'查看',
	'审批单',
	'审批进度',
	'编辑',
	'提交',
	'删除',
	'查看预估价',
	'查看正式价',
	'授予预估价',
	'编辑预估价',
	'申请延期',
	'申请提前发货',
	'禁用',
	'启用',
	'作废',
	'取消'
]

export const lodashToFixed = (val: string | number) => _.round(Number(val), 2).toFixed(2)

export const lodashToFixed_Int = (val: string | number, num?: number) => _.round(Number(val), num ?? 2).toFixed(2)

export const formInputList = (dict: Record<string, any>) => {
	const inputList: Schema = {
		statusList: {
			title: '状态',
			widget: 'select',
			type: 'array',
			placeholder: '请选择状态',
			props: {
				mode: 'multiple',
				optionFilterProp: 'label',

				allowClear: true,
				maxTagCount: 'responsive',
				options: dict.map.finance_price_application_status ?? []
			}
		},
		codeAllLike: {
			type: 'string',
			title: '价格单号',
			max: 100,
			widget: 'input',
			placeholder: '请输入价格单号',
			props: {
				allowClear: true
			}
		},
		priceCodeAllLike: {
			type: 'string',
			title: '价格编号',
			max: 100,
			widget: 'input',
			placeholder: '请输入价格编号',
			props: {
				allowClear: true
			}
		},
		advanceDeliveryApplicationStatusList: {
			type: 'string',
			title: '提前发货申请',
			widget: 'select',
			placeholder: '请选择提前发货申请状态',
			props: {
				mode: 'multiple',
				maxTagCount: 'responsive',
				optionFilterProp: 'label',
				allowClear: true,

				options: dict?.map?.finance_price_application_advance_delivery_application_status
			}
		},
		specialApproval: {
			type: 'string',
			title: '是否特批',
			widget: 'select',
			placeholder: '请选择是否特批',
			props: {
				allowClear: true,
				options: [
					{ label: '是', value: 1 },
					{ label: '否', value: 0 }
				]
			}
		},
		sceneTypeList: {
			type: 'string',
			title: '场景类型',
			widget: 'select',
			placeholder: '请选择场景类型',
			props: {
				mode: 'multiple',
				optionFilterProp: 'label',
				maxTagCount: 'responsive',

				allowClear: true,
				options: dict.map.finance_price_application_scene_type ?? []
			}
		},
		applicantNameAllLike: {
			title: '申请方',
			type: 'string',
			widget: 'input',
			max: 100,
			placeholder: '请输入申请方'
		},
		startTime: {
			title: '开始时间',
			type: 'array',
			widget: 'dateRange'
		},
		endTime: {
			title: '结束时间',
			type: 'array',
			widget: 'dateRange'
		},

		modelAllLike: {
			title: '型号',
			type: 'string',
			widget: 'input',
			placeholder: '请输入型号',
			max: 100,
			min: 5,
			props: {
				allowClear: true
			}
		},
		isFinished: {
			type: 'string',
			title: '是否完结',
			widget: 'select',
			placeholder: '请选择是否完结',
			props: {
				allowClear: true,
				options: [
					{ label: '是', value: 1 },
					{ label: '否', value: 0 }
				]
			}
		}
	}
	return inputList
}
export const formHead = (type?: number) => {
	const inputList: Schema = {
		model: {
			type: 'string',
			title: '商品型号',
			max: 100,
			widget: 'input',
			placeholder: '请输入商品型号',
			props: {
				allowClear: true
			}
		},
		code: {
			type: 'string',
			title: '商品编码',
			max: 100,
			widget: 'input',
			placeholder: '请输入商品编码',
			props: {
				allowClear: true
			}
		}
	}
	const code: Schema = {
		codes: {
			type: 'string',
			title: '使用订单号',
			max: 100,
			widget: 'input',
			placeholder: '请输入订单号',
			props: {
				allowClear: true
			}
		}
	}
	return type === 1 ? { ...inputList, ...code } : inputList
}
export const getColumns = (recordBntFun: Record<string, Function>, dict: Record<string, any>, data?: DataType[]) => {
	// let num = 0
	// let nature = false
	// data?.map((i, index) => {
	// 	let lenNum = 0
	// 	i.nature === 2 ? (nature = true) : null
	// 	i.statusActionList?.map((e: string) => {
	// 		if (getBtnJurisdiction(`/finance/price-apply/${operatePermiss.find(j => j.label == e)?.value}`)) {
	// 			e.length ? (lenNum += e.length * 14 + 16) : null
	// 		}
	// 	})
	// 	lenNum > num ? (num = lenNum) : null
	// })
	return [
		{
			title: '序号',
			dataIndex: 'id',
			width: 60,
			fixed: true,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			// width: num > 60 ? num : 60,
			width: 350,
			dataIndex: 'btn',
			fixed: true,
			render: (text: Array<string>, record: DataType) => {
				record.statusActionList?.sort((a, b) => {
					return bntList.indexOf(a) - bntList.indexOf(b)
				})
				return (
					<Space size={16}>
						{record.statusActionList?.map((i: string, index: number) => {
							if (
								getBtnJurisdiction(
									`/finance/price-apply/${operatePermiss.find(j => j.label == i)?.value}`
								)
							) {
								return (
									<a
										key={index}
										style={{ color: ['删除', '取消'].includes(i) ? '#F03C3C' : '#503FA6' }}
										onClick={() => recordBntFun[i]?.(record)}
									>
										{i}
									</a>
								)
							}
						})}
					</Space>
				)
			}
		},
		{
			title: '状态',
			dataIndex: 'status',
			width: 150,
			render: (text: number, record: DataType) => (
				<div>
					<span style={{ color: getOrderStatusColor(text), fontWeight: 'bold' }}>
						{dict?.finance_price_application_status[text]}
					</span>
					{text == 22 ? (
						<div style={{ fontSize: '12px', color: '#666666' }}>
							({showStringByLength(record.processInstanceName, 8)})
						</div>
					) : null}
				</div>
			)
		},
		{
			title: '产品线',
			width: 100,
			dataIndex: 'productLineValue',
			render: (text: number, record: DataType) => dict?.commodity_product_line_value[text]
		},
		{
			title: <span>价格单号</span>,
			width: 170,
			dataIndex: 'code',
			render: (text: number, record: DataType) => (
				<div>
					{record.nature === 2 && (
						<span className={modules.estimatedTip}>
							预估
						</span>
					)}
					<span>{text}</span>
				</div>
			)
		},
		{
			title: '价格编号',
			width: 150,
			dataIndex: 'priceCode',
			render: (text: string, record: DataType) => text
		},
		{
			title: (
				<>
					<span>是否完结</span>
					<span style={{ marginLeft: '5px' }}>
						<Tooltip
							styles={{
								root: { maxWidth: '450px' },
								body: { color: '#333' }
							}}
							color="#fff"
							trigger="hover"
							arrow={{ pointAtCenter: false }}
							placement="top"
							title="完结：价格申请单所有商品可用数量=0"
						>
							<QuestionCircleOutlined />
						</Tooltip>
					</span>
				</>
			),
			width: 120,
			dataIndex: 'isFinished',
			render: (text: string, record: DataType) => (text ? '是' : '否')
		},
		{
			title: '提前发货申请',
			dataIndex: 'advanceDeliveryApplicationStatus',
			width: 130,
			render: (text: number, record: DataType) =>
				text ? (
					<span style={{ color: getOrderStatusColor(text), fontWeight: 'bold' }}>
						{dict?.finance_price_application_advance_delivery_application_status?.[text] ?? ''}
					</span>
				) : (
					'--'
				)
		},
		{
			title: '特批',
			dataIndex: 'specialApproval',
			width: 60,
			render: (text: string, record: DataType) => (text ? '是' : '否')
		},
		{
			title: '场景类型',
			width: 120,
			dataIndex: 'sceneType',
			render: (text: number, record: DataType) => dict?.finance_price_application_scene_type[text]
		},
		{
			title: '申请方',
			width: 230,
			dataIndex: 'applicantName',
			render: (text: string, record: DataType) => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '申请时间',
			dataIndex: 'applicationTime',
			width: 180,
			render: (_: any, record: DataType) => (
				<>{record.applicationTime ? dayjs(record.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.applicationTime)
				const bTime = +new Date(b.applicationTime)
				return aTime - bTime
			}
		},
		{
			title: '开始时间',
			dataIndex: 'startTime',
			width: 180,
			render: (_: any, record: DataType) => (
				<>{record.startTime ? dayjs(record.startTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.startTime)
				const bTime = +new Date(b.startTime)
				return aTime - bTime
			}
		},
		{
			title: '结束时间',
			dataIndex: 'endTime',
			width: 180,
			render: (_: any, record: DataType) => (
				<>{record.endTime ? dayjs(record.endTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.endTime)
				const bTime = +new Date(b.endTime)
				return aTime - bTime
			}
		},
		{
			title: '所属人',
			width: 120,
			dataIndex: 'ownerName',
			render: (text: string, record: DataType) => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '所属组织',
			width: 230,
			dataIndex: 'ownerOrgName',
			render: (text: string, record: DataType) => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '创建时间',
			width: 180,
			dataIndex: 'createdTime',
			render: (_: any, record: DataType) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.createdTime)
				const bTime = +new Date(b.createdTime)
				return aTime - bTime
			}
		}
	]
}
export enum ModalTypeEnum {
	SELECT = 'SELECT', // 选择确认
	DELETE = 'DELETE', //  删除
	BATCH_DEL = 'BATCH_DEL', //  批量删除
	OPERATE_FAIL = 'OPERATE_FAIL', //  操作失败
	SUBMIT = 'SUBMIT', //  提交确认
	ENABLE = 'ENABLE', //  启用确认
	NOENABLE = 'NOENABLE', //  启用确认
	DISABLE = 'DISABLE', // 禁用确认
	CANCEL = 'CANCEL', //  作废确认
	OPERATE_FAIL_TABLE = 'OPERATE_FAIL_TABLE', // 操作失败
	REMOVE = 'REMOVE', //  取消使用政策
	NEW_BATCH_DEL = 'NEW_BATCH_DEL', // 批量调价
	NEW_OPERATE_FAIL_TABLE = 'NEW_OPERATE_FAIL_TABLE', // 操作失败
	APPLY_EXTENSION = 'APPLY_EXTENSION', // 延期申请
	RESULT = 'RESULT', // 批量操作结果
	CURRENT = 'CURRENT', // 通用提示
	PRICE_CANCEL = 'PRICE_CANCEL' // 价格申请取消使用
}

export const textAlignEnd = (val: JSX.Element | string, align?: boolean) => (
	<div style={{ textAlign: align ? 'left' : 'right' }}>{val}</div>
)

export const menuBtnType: Record<string, MenuItemType> = {
	'default-price': { key: '1', label: '申请单价' },
	'default-standard': { key: '2', label: '基准价' },
	'classII-purchase': { key: '3', label: '采购价' },
	'classII-producer': { key: '4', label: '出厂价' }
}

export const menuBtnFillType: Record<string, MenuItemType> = {
	declarationType: { key: '1', label: '申报类型' },
	resourceCategory: { key: '2', label: '资源品类' }
}

export const getMenuBtnList = (sceneType: number, todoTask: todoTaskType, natrue: number) => {
	const todoTaskTags = {
		adjustPrice: todoTask.editableFieldTags?.includes('adjustPrice'),
		applicationUnitPrice: visibleFieldTags(todoTask, 'applicationUnitPrice'),
		standardPrice: visibleFieldTags(todoTask, 'standardPrice'),
		factoryPrice: visibleFieldTags(todoTask, 'factoryPrice'),
		purchasePrice: todoTask.visibleFieldTags?.includes('purchasePrice'),
		declarationType: todoTask.editableFieldTags?.includes('declarationType'),
		resourceCategory: todoTask.editableFieldTags?.includes('resourceCategory'),
		estimatedUnitPrice: todoTask.editableFieldTags?.includes('estimatedUnitPrice')
	}
	const menuBtnAdjust = [
		todoTaskTags.adjustPrice && todoTaskTags.applicationUnitPrice,
		[1, 2, 3].includes(sceneType ?? 0) && todoTaskTags.adjustPrice && todoTaskTags.standardPrice,
		sceneType === 5 && todoTaskTags.adjustPrice && todoTaskTags.purchasePrice,
		sceneType === 5 && todoTaskTags.adjustPrice && todoTaskTags.factoryPrice && !todoTaskTags.purchasePrice
	]

	const menuBtnEstimated = [
		todoTaskTags.estimatedUnitPrice,
		[1, 2, 3].includes(sceneType ?? 0) && todoTaskTags.estimatedUnitPrice,
		sceneType === 5 && todoTaskTags.estimatedUnitPrice && todoTaskTags.purchasePrice,
		sceneType === 5 && todoTaskTags.estimatedUnitPrice && !todoTaskTags.purchasePrice
	]

	const menuBtnFill = [todoTaskTags.declarationType, todoTaskTags.resourceCategory]
	const menuBtnList: MenuItemType[] = []
	const menuBtnFillList: MenuItemType[] = []

	if (natrue === 1) {
		menuBtnAdjust.map((i: boolean | undefined, index: number) => {
			if (i) {
				menuBtnList.push(Object.values(menuBtnType)[index])
			}
		})
	}
	if (natrue === 2) {
		menuBtnEstimated.map((i: boolean | undefined, index: number) => {
			if (i) {
				menuBtnList.push(Object.values(menuBtnType)[index])
			}
		})
	}
	menuBtnFill.map((i: boolean | undefined, index: number) => {
		if (i) {
			menuBtnFillList.push(Object.values(menuBtnFillType)[index])
		}
	})
	return { menuBtnList, menuBtnFillList }
}

export const tabColumnsResultToShoose = [
	{
		title: '商品型号',
		dataIndex: 'commodityModel',
		render: (text: string) => (text ? text : '--')
	},
	{
		title: '商品编号',
		dataIndex: 'commodityCode',
		render: (text: string) => (text ? text : '--')
	},
	{
		title: '生产用编码',
		dataIndex: 'productionCode',
		render: (text: string) => (text ? text : '--')
	},
	{
		title: '失败原因',
		dataIndex: 'failReason',
		render: (text: string) => (text ? text : '--')
	}
]

const excelRound = (val: excelRoundType, num: number) => {
	const factor = Math.pow(10, Number(val.roundNumber))
	const totalNum = val.roundSelectType === 1 ? (Number(num) * (Number(val.roundValue) / 100)) : (Number(num) / (Number(val.roundValue) / 100))
	if (val.roundType === 1) {
		const ROUND = (Math.round(totalNum * factor) / factor).toFixed(2)
		return ROUND
	} else {
		const ROUNDUP = (Math.ceil(totalNum * factor) / factor).toFixed(2)
		return ROUNDUP
	}
}

export const getAdjustRowPrice = (
	row: PAItem,
	type: string,
	val: excelRoundType,
	nature: number,
	title: string
) => {
	if (!['declarationType', 'resourceCategory'].includes(type)) {
		// 调整数值
		const price: Record<string, string> = {
			'default-price': excelRound(val, row.applicationUnitPrice), // 申请单价
			'default-standard': excelRound(val, row.standardPrice), // 基准价
			'classII-purchase': excelRound(val, nature === 1 ? row.formalPurchasePrice : row.estimatePurchasePrice), // 采购价
			'classII-producer': excelRound(val, nature === 1 ? row.formalFactoryPrice : row.estimateFactoryPrice), // 出厂价
		}
		const newPrice = type === 'default-standard' && !row.standardPrice ? title == '调价' ? row.adjustPrice : row.estimatedPrice : price[type]
		return {
			...row,
			[title == '调价' ? 'adjustPrice' : 'estimatedPrice']: newPrice
		}
	} else {
		return {
			...row,
			[type]: val.selectValue ? val.selectValue : type === 'declarationType' ? row.declarationType : row.resourceCategory
		}
	}
}

export const getFileCustomName = (val?: string) => {
	const name = val ?? ''
	const newName = [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.'))]
	const customName =
		newName[0].length > 12 ? `...${newName[0].slice(newName[0].length - 12)}${newName[1]}` : name ?? ''
	return val ? customName : ''
}
const getCol = (props: any) => {

	const {
		sceneType = 0,
		status = 0,
		todoTask = {},
		state,
		detail,
		dict,
		setOperateRowId,
		setModalData,
		setSelectModal,
		changeValues,
		inputOnBlur,
		setCheckState
	} = props ?? {}
	const col = {
		col_0: [], // 空值
		col_1: {
			// 序号
			title: '序号',
			width: 70,
			render: (text: string, record: PAItem, index: number) => <span>{index + 1}</span>
		},
		col_2: {
			// 操作
			title: '操作',
			width: [2, 3].includes(sceneType) ? 250 : 100,
			dataIndex: 'edit',
			render: (text: string, record: PAItem) => (
				<Space size={16}>
					{
						// 已驳回 & 关联预估单
						status === 23 && detail?.naturePriceApplicationId ? (
							<></>
						) : (
							<a
								style={{ borderColor: '#ff4d4f', color: '#ff4d4f' }}
								onClick={() => {
									setOperateRowId([record.key])
									setModalData({
										visible: true,
										operateType: ModalTypeEnum.DELETE
									})
								}}
							>
								删除
							</a>
						)
					}
					{
						// 项目价||指定价 && 非定制
						[2, 3].includes(sceneType) &&
							!(record.isCustomizable || record.customization || record.isCustomize) ? (
							<>
								<a
									onClick={() => {
										setSelectModal &&
											setSelectModal({
												type: 2,
												visible: true,
												key: record.key,
												id: record.commodityId,
												productionCodeId: record.productionCodeId
											})
									}}
								>
									使用政策
								</a>
								{record.policyPriceName ? (
									<a
										onClick={() => {
											setOperateRowId([record.key])
											setModalData({
												visible: true,
												operateType: ModalTypeEnum.REMOVE
											})
										}}
									>
										取消使用
									</a>
								) : null}
							</>
						) : null
					}
				</Space>
			)
		},
		col_3: {
			// 关联订单
			title: '关联订单',
			width: 170,
			dataIndex: 'orderInfoCode',
			render: (text: string, record: PAItem) => text ?? '--'
		},
		col_3_1: {
			// 关联报价单
			title: '关联报价单',
			width: 170,
			dataIndex: 'quotationCode',
			render: (text: string, record: PAItem) => text ?? '--'
		},
		col_4: [
			// 商品型号-商品编码-规格-生产用编码-单位-是否标品
			{
				title: '商品型号',
				width: 160,
				dataIndex: 'commodityModel',
				render: (text: string, record: PAItem) => (
					<div>
						<div>{text ? text : '--'}</div>
						{record.commodityModelErr ? (
							<div style={{ color: '#ff4d4f' }}>{record.commodityModelErr}</div>
						) : null}
					</div>
				)
			},
			{
				title: '商品编码',
				width: 170,
				dataIndex: 'commodityCode',
				render: (text: string, record: PAItem) => (text ? text : '--')
			},
			{
				title: '规格',
				width: 170,
				render: (text: string, record: any) => {
					let tit = ''
					if (record.propertyList) {
						record.propertyList?.map(
							(i: { propertyName: string; propertyValue: string }, index: number) => {
								tit += record.propertyList?.[index + 1]
									? `${i.propertyName} : ${i.propertyValue},`
									: `${i.propertyName} : ${i.propertyValue}`
							}
						)
					}
					if (record.propertyPairVOList) {
						record.propertyPairVOList?.map((i: { propertyName: string; value: string }, index: number) => {
							tit += record.propertyPairVOList?.[index + 1]
								? `${i.propertyName} : ${i.value},`
								: `${i.propertyName} : ${i.value}`
						})
					}
					if (record.commodityPropertyPairList) {
						record.commodityPropertyPairList?.map((i: { name: string; value: string }, index: number) => {
							tit += record.commodityPropertyPairList?.[index + 1]
								? `${i.name} : ${i.value},`
								: `${i.name} : ${i.value}`
						})
					}
					return record.propertyList?.length > 0 ||
						record.propertyPairVOList?.length > 0 ||
						record.commodityPropertyPairList?.length > 0 ? (
						<Tooltip
							placement="topLeft"
							title={
								<div style={{ padding: '12px' }}>
									<div>{record.displayName}</div>
									<div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
									<div>{tit}</div>
								</div>
							}
							color="#fff"
							styles={{
								root: { minWidth: 300, maxWidth: '450px' },
								body: { color: '#333' }
							}}
						>
							{record.displayName?.length > 12
								? `${record.displayName.slice(0, 12)}...`
								: record.displayName}
						</Tooltip>
					) : (
						'--'
					)
				}
			},
			{
				title: '生产用编码',
				width: 170,
				dataIndex: 'productionCode',
				render: (text: string, record: PAItem) => (text ? text : '--')
			},
			{
				title: '单位',
				width: 70,
				dataIndex: 'unit'
			},
			{
				title: '是否标品',
				width: 100,
				dataIndex: 'attribute',
				render: (text: number) => (
					<span style={{ color: text == 1 ? '#503FA6' : '#F1761C', fontWeight: 'bold' }}>
						{dict?.commodity_attribute[text] ?? ''}
					</span>
				)
			}
		],
		col_5: {
			// 是否定制
			title: '是否定制',
			width: 100,
			dataIndex: 'isCustomizable',
			render: (text: boolean, record: PAItem) => {
				const showCustomize = isBoolean(record?.isCustomizable) || isBoolean(record?.customization) || isBoolean(record?.isCustomize) || isNumber(record?.isCustomize)
				const customize = record?.isCustomizable || record?.customization || record?.isCustomize
				return showCustomize ? customize ? '定制' : '非定制' : '--'
			}
		},
		col_6: [
			// 使用政策-政策单价
			{
				title: '使用政策',
				width: 100,
				dataIndex: 'policyPriceName',
				render: (text: string) => (text ? <OverLine overLine={1}>{text}</OverLine> : '--')
			},
			{
				title: '政策单价(元)',
				width: 170,
				dataIndex: 'policyPrice',
				align: 'right',
				render: (text: string, record: PAItem) => {
					return text ? lodashToFixed(text) : '--'
				}
			}
		],
		col_7: {
			// 可使用政策数量
			title: '可使用政策数量',
			width: 175,
			dataIndex: 'availablePolicyNum',
			align: 'right',
			render: (text: string, record: PAItem) => {
				let show = false
				if (record.numConfig != 1 && text) {
					record.policyPriceName &&
						record.applicationQuantity &&
						Number(text) < Number(record.applicationQuantity)
						? (show = true)
						: null
				}
				// 可使用政策数量 !== '不限制' => 使用政策&&申请数量 => 可使用数量<申请数量 => 提示数量不足
				return record.numConfig == 1 ? (
					'不限制'
				) : (
					<div style={{ position: 'relative' }}>
						<div>{text ? text : '--'}</div>
						{show && (
							<div
								style={{
									fontSize: '12px',
									color: 'red',
									lineHeight: '12px',
									position: 'absolute',
									top: '20px',
									right: '0px'
								}}
							>
								<img style={{ width: '12px', margin: '0 3px 2px 0' }} src={warningIcon} />
								数量不足
							</div>
						)}
					</div>
				)
			}
		},
		col_8: {
			// 是否标品
			title: '是否标品',
			width: 100,
			dataIndex: 'attribute',
			render: (text: number) => (
				<span style={{ color: '#503FA6', fontWeight: 'bold' }}>{dict?.commodity_attribute[text] ?? ''}</span>
			)
		},
		col_9: [
			{
				// 申请单价
				title: (
					<span>
						<span className={['add', 'edit', 'import'].includes(state?.type) ? modules.span : ''}></span>
						申请单价(元)
					</span>
				),
				width: 145,
				dataIndex: 'applicationUnitPrice',
				align: `${['add', 'edit', 'import'].includes(state?.type) ? 'left' : 'right'}`,
				render: (text: string, record: PAItem) =>
					['add', 'edit', 'import'].includes(state?.type) ? (
						<Form.Item
							name={[record.key, 'applicationUnitPrice']}
							style={{ margin: 0 }}
							rules={[
								{
									required: true,
									message: '请输入申请单价'
								},
								{
									validator: async (rule, value) => {
										const price =
											['add', 'edit', 'import'].includes(state?.type) &&
												(['add', 'import', 'setPrice'].includes(record.priceType ?? '') || status === 23)
												? record.factoryPrice ?? 0
												: detail?.nature === 1
													? record.formalFactoryPrice ?? 0
													: record.estimateFactoryPrice ?? 0
										if (value && value <= 0) {
											throw new Error('单价需大于0')
										} else if (value && state?.cachesData?.formRefValue_c?.specialApproval !== 1 && sceneType === 5 && value < price) {
											throw new Error('不能小于出厂价')
										} else {
											changeValues('applicationUnitPrice', value, record)
										}
									}
								}
							]}
							getValueFromEvent={e => {
								return e.target.value
									.match(/^[0-9]{0,8}\.([0-9]{0,2})|^[0-9]{0,8}/)[0]
									.replace(/^0\d/g, '')
							}}
						>
							<Input
								maxLength={11}
								onBlur={i => {
									inputOnBlur('applicationUnitPrice', i, record)
								}}
							/>
						</Form.Item>
					) : (
						<span>{text ? `${text}` : '--'}</span>
					)
			},
			{
				// 申请数量
				title: (
					<span>
						<span
							className={
								['add', 'edit', 'import'].includes(state?.type) &&
									!(status === 23 && detail?.naturePriceApplicationId)
									? modules.span
									: ''
							}
						></span>
						申请数量
					</span>
				),
				width: 145,
				total: true,
				dataIndex: 'applicationQuantity',
				align: `${['add', 'edit', 'import'].includes(state?.type) &&
					!(status === 23 && detail?.naturePriceApplicationId)
					? 'left'
					: 'right'
					}`,
				render: (text: string, record: PAItem) =>
					// 已驳回 & 关联预估单
					['add', 'edit', 'import'].includes(state?.type) &&
						!(status === 23 && detail?.naturePriceApplicationId) ? (
						<Form.Item
							name={[record.key, 'applicationQuantity']}
							style={{ margin: 0 }}
							rules={[
								{
									required: true,
									message: '请输入申请数量'
								},
								{
									validator: async (rule, value) => {
										if (value && +value == 0) {
											throw new Error('数量不能小于1')
										} else if (
											value &&
											(record.code || record.orderCode) &&
											record.commodityTotalQty < value
										) {
											throw new Error(`不能大于下单数量`)
										} else {
											changeValues('applicationQuantity', value, record)
										}
									}
								}
							]}
							getValueFromEvent={e => {
								return e.target.value.match(/^[0-9]{0,5}/)[0].replace(/^0\d/g, '')
							}}
						>
							<Input maxLength={11} />
						</Form.Item>
					) : (
						text ?? '--'
					)
			},
			{
				// 申请总额
				title: '申请总额(元)',
				width: 120,
				total: true,
				dataIndex: 'totalPrice',
				align: 'right',
				render: (text: number, record: PAItem) => (
					<span>
						{record.applicationUnitPrice && record.applicationQuantity
							? `${lodashToFixed(
								Number(record.applicationUnitPrice) * Number(record.applicationQuantity)
							)}`
							: '--'}
					</span>
				)
			},
		],
		col_10: [
			{
				// 批复数量-批复单价(元)-批复总额(元)
				title: '批复数量',
				width: 120,
				total: true,
				align: 'right',
				dataIndex: 'approvedQuantity'
			},
			{

				title: '批复单价(元)',
				width: 120,
				align: 'right',
				dataIndex: 'approvedUnitPrice',
				render: (text: string, record: PAItem) => <span>{text ? `${text}` : '--'}</span>
			},
			{
				// 批复总额(元)
				title: '批复总额(元)',
				width: 120,
				dataIndex: 'totalApproved',
				total: true,
				align: 'right',
				render: (text: string, record: PAItem) => {
					const num = Number(record.approvedUnitPrice) * Number(record.approvedQuantity)
					return <div style={{}}>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			}
		],
		col_11: {
			// 浮动点位
			title: textAlignEnd('浮动点位(基于基准价)'),
			width: 185,
			dataIndex: 'price',
			align: 'right',
			total: true,
			render: (text: string, record: PAItem) => {
				const num =
					Number(record.applicationUnitPrice) && Number(record.standardPrice)
						? ((Number(record.applicationUnitPrice) - Number(record.standardPrice)) /
							Number(record.standardPrice)) *
						100
						: NaN
				// 非定制有基准价
				const val =
					!(record.isCustomizable || record.customization || record.isCustomize) && record.standardPrice
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
							: `--(${lodashToFixed(record.standardPrice)})`
						: '--'
				return val
			}
		},
		col_12: [
			// 已用数量-可用数量---关联订单使用
			{
				title: '已用数量',
				width: 100,
				dataIndex: 'usedQty',
				total: true,
				align: 'right',
				render: (text: number, record: PAItem) => (text > 0 ? text : 0)
			},
			{
				title: '可用数量',
				width: 100,
				dataIndex: 'usedQtys',
				total: true,
				align: 'right',
				render: (text: number, record: PAItem) => {
					const num =
						detail?.nature === 1
							? record.approvedQuantity - record.usedQty
							: detail?.nature === 2
								? record.applicationQuantity - record.usedQty
								: 0
					return num
				}
			}
		],
		col_13: [
			// 批复提货方单价-批复提货方总额
			{
				title: '批复提货方单价(元)',
				width: 160,
				dataIndex: 'approvedConsignorUnitPrice',
				align: 'right',
				render: (text: string, record: PAItem) => <span>{text ? `${text}` : '--'}</span>
			},
			{
				title: '批复提货方总额(元)',
				width: 160,
				total: true,
				align: 'right',
				dataIndex: 'totalApprovedConsignorUnitPrice',
				render: (text: string, record: PAItem) => {
					const num = Number(record.approvedConsignorUnitPrice) * Number(record.approvedQuantity)
					return <div style={{}}>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			}
		],
		col_14: [
			// 提货方单价-提货方总额
			{
				title: '提货方单价(元)',
				width: 140,
				dataIndex: 'consignorUnitPrice',
				align: 'right',
				render: (text: string, record: PAItem) => <span>{text ? `${text}` : '--'}</span>
			},
			{
				title: '提货方总额(元)',
				width: 140,
				total: true,
				dataIndex: 'totalConsignorUnitPrice',
				align: 'right',
				render: (text: string, record: PAItem) => {
					const num = Number(record.consignorUnitPrice) * Number(record.applicationQuantity)
					return <div style={{}}>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			}
		],
		col_15: [
			// 执行方单价-执行方总额
			{
				title: (
					<span>
						<span className={['add', 'edit', 'import'].includes(state?.type) ? modules.span : ''}></span>
						执行方单价(元)
					</span>
				),
				width: 160,
				dataIndex: 'executorUnitPrice',
				align: `${['add', 'edit', 'import'].includes(state?.type) ? 'left' : 'right'}`,
				render: (text: string, record: PAItem) =>
					['add', 'edit', 'import'].includes(state?.type) ? (
						<Form.Item
							name={[record.key, 'executorUnitPrice']}
							style={{ margin: 0 }}
							rules={[
								{
									required: true,
									message: '请输入执行方单价'
								},
								{
									validator: async (rule, value) => {
										if (value && value <= 0) {
											throw new Error('单价需大于0')
										} else {
											changeValues('executorUnitPrice', value, record)
										}
									}
								}
							]}
							getValueFromEvent={e => {
								return e.target.value
									.match(/^[0-9]{0,8}\.([0-9]{0,2})|^[0-9]{0,8}/)[0]
									.replace(/^0\d/g, '')
							}}
						>
							<Input
								maxLength={11}
								onBlur={i => {
									inputOnBlur('executorUnitPrice', i, record)
								}}
							/>
						</Form.Item>
					) : text ? (
						text?.toString()
					) : (
						'--'
					)
			},
			{
				title: '执行方总额(元)',
				width: 160,
				total: true,
				dataIndex: 'totalExecutorUnitPrice',
				align: 'right',
				render: (text: string, record: PAItem) => {
					const num = Number(record.executorUnitPrice) * Number(record.applicationQuantity)
					return <div style={{}}>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			}
		],
		col_16: {
			// 调整单价
			title: (
				<span>
					<span
						className={
							todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId
								? modules.span
								: ''
						}
					></span>
					调整单价(元)
				</span>
			),
			width: 145,
			dataIndex: 'adjustPrice',
			align: `${todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId ? 'center' : 'right'}`,
			render: (text: string, record: PAItem) =>
				todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId ? (
					<Form.Item
						name={[record.key, 'adjustPrice']}
						style={{ margin: 0 }}
						rules={[
							{
								required: true,
								message: '请输入调整单价'
							},
							{
								validator: async (rule, value) => {
									const price =
										detail?.nature === 1
											? record.formalFactoryPrice ?? 0
											: record.estimateFactoryPrice ?? 0
									if (value && value <= 0) {
										throw new Error('单价需大于0')
									}
									if (value && detail?.specialApproval !== true && sceneType === 5 && value < price) {
										throw new Error('不能小于出厂价')
									} else {
										changeValues('adjustPrice', value, record)
									}
								}
							}
						]}
						getValueFromEvent={e => {
							return e.target.value
								.match(/^[0-9]{0,8}\.([0-9]{0,2})|^[0-9]{0,8}/)[0]
								.replace(/^0\d/g, '')
						}}
					>
						<Input
							maxLength={11}
							placeholder="请输入"
							onBlur={i => {
								inputOnBlur('adjustPrice', i, record)
							}}
						/>
					</Form.Item>
				) : (
					<div style={{ textAlign: 'end' }}>{text ? `${text}` : '--'}</div>
				)
		},
		col_17: {
			// 调整总额
			title: '调整总额(元)',
			width: 135,
			dataIndex: 'totalAdjustPrice',
			total: true,
			align: 'right',
			render: (text: string, record: PAItem) => {
				const num = Number(record.adjustPrice) * Number(record.applicationQuantity)
				return <div style={{}}>{num ? `${lodashToFixed(num)}` : '--'}</div>
			}
		},
		col_18: [
			{
				title: textAlignEnd('调整点位(基于基准价)'),
				width: 185,
				dataIndex: 'adjustPoint',
				total: true,
				align: 'right',
				render: (text: string, record: PAItem) => {
					const num =
						Number(record.adjustPrice) && Number(record.standardPrice)
							? ((Number(record.adjustPrice) - Number(record.standardPrice)) /
								Number(record.standardPrice)) *
							100
							: NaN
					return record.standardPrice
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
							: `--(${lodashToFixed(record.standardPrice)})`
						: '--'
				}
			}
		],
		col_19: {
			// 预估单价
			title: (
				<span>
					<span
						className={
							todoTask?.editableFieldTags?.includes('estimatedUnitPrice') && todoTask?.taskId
								? modules.span
								: ''
						}
					></span>
					预估单价(元)
				</span>
			),
			width: 145,
			align: 'center',
			dataIndex: 'estimatedPrice',
			render: (text: string, record: any) =>
				todoTask?.editableFieldTags?.includes('estimatedUnitPrice') && todoTask?.taskId ? (
					<Form.Item
						name={[record.key, 'estimatedPrice']}
						style={{ margin: 0 }}
						rules={[
							{
								required: true,
								message: '请输入预估单价'
							},
							{
								validator: async (rule, value) => {
									const price =
										detail?.nature === 1
											? record.formalFactoryPrice ?? 0
											: record.estimateFactoryPrice ?? 0
									if (value && value <= 0) {
										throw new Error('单价需大于0')
									}
									if (value && detail?.specialApproval !== true && sceneType === 5 && value < price) {
										throw new Error('不能小于出厂价')
									} else {
										changeValues('estimatedPrice', value, record)
									}
								}
							}
						]}
						getValueFromEvent={(e: any) => {
							return e.target.value.match(/^[0-9]{0,8}\.([0-9]{0,2})|^[0-9]{0,8}/)[0].replace(/^0\d/g, '')
						}}
					>
						<Input
							maxLength={11}
							placeholder="请输入"
							onBlur={i => {
								inputOnBlur('estimatedPrice', i, record)
							}}
						/>
					</Form.Item>
				) : (
					<span>{text ? `${text}` : '--'}</span>
				)
		},
		col_20: {
			// 预估总额
			title: '预估总额(元)',
			width: 135,
			dataIndex: 'totalEstimatedPrice',
			align: 'right',
			total: true,
			render: (text: string, record: PAItem) => {
				const num = Number(record.estimatedPrice) * Number(record.applicationQuantity)
				return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
			}
		},
		col_21: [
			// 预估点位
			{
				title: textAlignEnd('预估点位(基于基准价)'),
				width: 185,
				dataIndex: 'adjustEstimatedPrice',
				total: true,
				render: (text: string, record: any) => {
					const num =
						Number(record.estimatedPrice) && Number(record.estimatedStandardPrice)
							? ((Number(record.estimatedPrice) - Number(record.estimatedStandardPrice)) /
								Number(record.estimatedStandardPrice)) *
							100
							: NaN
					return record.estimatedStandardPrice
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(record.estimatedStandardPrice)})`
							: `--(${lodashToFixed(record.estimatedStandardPrice)})`
						: '--'
				}
			}
		],
		col_22: [
			// 预估提货方单价-预估提货方总额
			{
				title: '预估提货方单价(元)',
				width: 160,
				align: 'right',
				dataIndex: 'estimatedConsignorUnitPrice',
				render: (text: string, record: any) => <div>{text ? `${text}` : '--'}</div>
			},
			{
				title: '预估提货方总额(元)',
				width: 160,
				total: true,
				align: 'right',
				dataIndex: 'totalEstimatedConsignorUnitPrice',
				render: (text: string, record: PAItem) => {
					const num = Number(record.estimatedConsignorUnitPrice) * Number(record.applicationQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			}
		],
		col_23: [
			// 合同单价-合同总额
			{
				title: (
					<span>
						<span className={['add', 'edit', 'import'].includes(state?.type) ? modules.span : ''}></span>
						合同单价(元)
					</span>
				),
				width: 160,
				align: `${['add', 'edit', 'import'].includes(state?.type) ? 'left' : 'right'}`,
				dataIndex: 'contractUnitPrice',
				render: (text: string, record: PAItem) =>
					['add', 'edit', 'import'].includes(state?.type) ? (
						<Form.Item
							name={[record.key, 'contractUnitPrice']}
							style={{ margin: 0 }}
							rules={[
								{
									required: true,
									message: '请输入合同单价'
								},
								{
									validator: async (rule, value) => {
										if (value && value <= 0) {
											throw new Error('单价需大于0')
										} else {
											changeValues('contractUnitPrice', value, record)
										}
									}
								}
							]}
							getValueFromEvent={e => {
								if (e.target.value.includes('.')) {
									return e.target.value.match(/^[0-9]{0,8}\.([0-9]{0,2})/)[0].replace(/^0\d/g, '')
								} else {
									return e.target.value.match(/^[0-9]{0,8}/)[0].replace(/^0\d/g, '')
								}
							}}
						>
							<Input
								maxLength={11}
								onBlur={i => {
									inputOnBlur('contractUnitPrice', i, record)
								}}
							/>
						</Form.Item>
					) : text ? (
						text?.toString()
					) : (
						'--'
					)
			},
			{
				title: '合同总额(元)',
				width: 160,
				total: true,
				align: 'right',
				dataIndex: 'totalContractPrice',
				render: (text: string, record: PAItem) => {
					const num = Number(record.contractUnitPrice) * Number(record.applicationQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			}
		],
		col_24: [
			{
				title: '相近机型型号',
				width: 160,
				dataIndex: 'similarModel',
				render: (text: string, record: any) =>
					['add', 'edit', 'import'].includes(state?.type) ||
						(['approve'].includes(state?.type) &&
							detail.nature === 1 &&
							todoTask?.editableFieldTags?.includes('similarModel')) ? (
						<Form.Item
							name={[record.key, 'similarModel']}
							style={{ margin: 0 }}
							rules={[
								{
									validator: async (rule, value) => {
										const reg =
											/[^a-z0-9A-Z\u4e00-\u9fa5',.():;"![\]{}<>=?$，。《》【】（）：；…“”、？！‘’=~@#^+_－¥%&*|/￥——ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹ\- ]/g
										if (value && !/^[^\s]+(\s+[^\s]+)*$/.test(value)) {
											return Promise.reject('前后不能有空格')
										} else if (reg.test(value)) {
											return Promise.reject('请输入中英文、数字、标点符号、特殊符号、罗马数字')
										} else {
											changeValues('similarModel', value, record)
										}
									}
								}
							]}
						>
							<Input maxLength={100} placeholder="请输入" />
						</Form.Item>
					) : (
						<OverLine overLine={1}>{text ?? '--'}</OverLine>
					)
			}
		],
		col_25: [
			{
				title: '相近机型编码',
				width: 160,
				dataIndex: 'similarCode',
				render: (text: string, record: any) =>
					['add', 'edit', 'import'].includes(state?.type) ||
						(['approve'].includes(state?.type) &&
							detail.nature === 1 &&
							todoTask?.editableFieldTags?.includes('similarCode')) ? (
						<Form.Item
							name={[record.key, 'similarCode']}
							style={{ margin: 0 }}
							rules={[
								{
									validator: async (rule, value) => {
										const reg = /[^a-z0-9A-Z]/g
										if (value && reg.test(value)) {
											return Promise.reject('请输入英文、数字')
										} else {
											changeValues('similarCode', value, record)
										}
									}
								}
							]}
						>
							<Input maxLength={100} placeholder="请输入" />
						</Form.Item>
					) : (
						<OverLine overLine={1}>{text ?? '--'}</OverLine>
					)
			}
		],
		col_26: [
			// 申报类型
			{
				title: (
					<span>
						<span
							className={
								todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId
									? modules.span
									: ''
							}
						></span>
						申报类型
					</span>
				),
				width: 152,
				dataIndex: 'declarationType',
				align: `${todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId ? 'center' : 'left'}`,
				render: (text: string, record: PAItem) =>
					todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId ? (
						<Form.Item
							name={[record.key, 'declarationType']}
							style={{ margin: 0, maxWidth: 120, textAlign: 'start' }}
							rules={[
								{
									required: true,
									message: '请选择申报类型'
								}
							]}
						>
							<Select
								placeholder="请选择"
								options={dict.map.finance_price_application_declaration_type}
								onChange={value => {
									changeValues('declarationType', value, record)
								}}
							/>
						</Form.Item>
					) : (
						<OverLine overLine={1}>
							{text ? `${dict?.finance_price_application_declaration_type?.[text.toString()]}` : '--'}
						</OverLine>
					)
			}
		],
		col_27: [
			// 资源品类
			{
				title: <span>资源品类</span>,
				width: 152,
				dataIndex: 'resourceCategory',
				align: `${todoTask?.editableFieldTags?.includes('resourceCategory') && todoTask?.taskId ? 'center' : 'left'}`,
				render: (text: string, record: PAItem) =>
					todoTask?.editableFieldTags?.includes('resourceCategory') && todoTask?.taskId ? (
						<Form.Item
							name={[record.key, 'resourceCategory']}
							style={{ margin: 0, maxWidth: 120, textAlign: 'start' }}
						>
							<Select
								placeholder="请选择"
								options={dict?.map?.finance_price_application_resource_category}
								onChange={value => {
									changeValues('resourceCategory', value, record)
								}}
							/>
						</Form.Item>
					) : (
						<OverLine overLine={1}>
							{text ? `${dict?.finance_price_application_resource_category?.[text.toString()]}` : '--'}
						</OverLine>
					)
			}
		],
		col_28: {
			// 状态
			title: '状态',
			width: 100,
			dataIndex: 'status',
			render: (text: string, record: PAItem) => {
				return (
					<span style={{ color: record.status === 95 ? '#45af2e' : '#bfbfbf' }}>
						{record.status === 95 ? '已启用' : '已禁用'}
					</span>
				)
			}
		},
		col_29: {
			title: '询价单号',
			width: 200,
			dataIndex: 'consultCode',
			render: (text: string, record: PAItem) => {
				if (['add', 'edit', 'import'].includes(state?.type)) {
					return text ? text : '--'
				} else {
					return record.consultCode && state?.type !== 'add' ? (
						<Typography.Link
							onClick={async () => {
								if (getBtnJurisdiction('/consult/consult-second-order/check')) {
									setCheckState({
										open: true,
										data: { id: record.consultId, consultType: 7 } // 619
									})
								} else {
									message.error('没有查看权限，无法查看！')
								}
							}}
						>
							{record.consultCode}
						</Typography.Link>
					) : text ? (
						text
					) : (
						'--'
					)
				}
			}
		},
		col_30: {
			// 浮动点位
			title: textAlignEnd('浮动点位(基于采购价)'),
			width: 185,
			dataIndex: 'purchasePrice',
			total: true,
			align: 'right',
			render: (text: string, record: PAItem) => {
				const price =
					['add', 'edit', 'import'].includes(state?.type) &&
						(['add', 'import', 'setPrice'].includes(record.priceType ?? '') || status === 23)
						? record.purchasePrice
						: record.formalPurchasePrice
				const num =
					Number(record.applicationUnitPrice) && Number(price)
						? ((Number(record.applicationUnitPrice) - Number(price)) / Number(price)) * 100
						: NaN
				// 非定制有基准价
				const val = price
					? !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
						: `--(${lodashToFixed(price)})`
					: '--'
				return val
			}
		},
		col_31: {
			// 浮动点位
			title: textAlignEnd('浮动点位(基于出厂价)'),
			width: 185,
			dataIndex: 'factoryPrice',
			total: true,
			align: 'right',
			render: (text: string, record: PAItem) => {
				const price =
					['add', 'edit', 'import'].includes(state?.type) &&
						(['add', 'import', 'setPrice'].includes(record.priceType ?? '') || status === 23)
						? record.factoryPrice
						: record.formalFactoryPrice
				const num =
					Number(record.applicationUnitPrice) && Number(price)
						? ((Number(record.applicationUnitPrice) - Number(price)) / Number(price)) * 100
						: NaN
				// 非定制有基准价
				const val = price
					? !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
						: `--(${lodashToFixed(price)})`
					: '--'
				return val
			}
		},
		col_32: [
			{
				title: textAlignEnd('调整点位(基于采购价)'),
				width: 185,
				dataIndex: 'adjustPointPurchasePrice',
				total: true,
				align: 'right',
				render: (text: string, record: PAItem) => {
					const price =
						['add', 'edit', 'import'].includes(state?.type) &&
							(['add', 'import', 'setPrice'].includes(record.priceType ?? '') || status === 23)
							? record.purchasePrice
							: detail?.nature === 1
								? record.formalPurchasePrice
								: record.estimatePurchasePrice
					const num =
						Number(record.adjustPrice) && Number(price)
							? ((Number(record.adjustPrice) - Number(price)) / Number(price)) * 100
							: NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			}
		],
		col_33: [
			{
				title: textAlignEnd('调整点位(基于出厂价)'),
				width: 185,
				dataIndex: 'adjustPointFactoryPrice',
				total: true,
				align: 'right',
				render: (text: string, record: PAItem) => {
					const price =
						['add', 'edit', 'import'].includes(state?.type) &&
							(['add', 'import', 'setPrice'].includes(record.priceType ?? '') || status === 23)
							? record.factoryPrice
							: detail?.nature === 1
								? record.formalFactoryPrice
								: record.estimateFactoryPrice
					const num =
						Number(record.adjustPrice) && Number(price)
							? ((Number(record.adjustPrice) - Number(price)) / Number(price)) * 100
							: NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			}
		],
		col_34: [
			// 预估点位
			{
				title: textAlignEnd('预估点位(基于采购价)'),
				width: 185,
				dataIndex: 'adjustEstimatedPurchasePrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price = detail?.nature === 1 ? record.formalPurchasePrice : record.estimatePurchasePrice
					const num =
						Number(record.estimatedPrice) && Number(price)
							? ((Number(record.estimatedPrice) - Number(price)) / Number(price)) * 100
							: NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			}
		],
		col_35: [
			// 预估点位
			{
				title: textAlignEnd('预估点位(基于出厂价)'),
				width: 185,
				dataIndex: 'adjustEstimatedFactoryPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price = detail?.nature === 1 ? record.formalFactoryPrice : record.estimateFactoryPrice
					const num =
						Number(record.estimatedPrice) && Number(price)
							? ((Number(record.estimatedPrice) - Number(price)) / Number(price)) * 100
							: NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			}
		],
		col_36: {
			// 调整差价
			title: textAlignEnd('调整差价(元)(相比申请单价)'),
			width: 215,
			dataIndex: 'adjustDifferenceApplicationUnitPrice',
			align: 'right',
			render: (text: string, record: any) => {
				const price =
					Number(record.adjustPrice) > 0
						? Number(record.adjustPrice) - Number(record.applicationUnitPrice)
						: 0
				const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
				return (
					<span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
						{val}
					</span>
				)
			}
		},
		col_37: {
			// 调整点位-基于申请单价
			title: textAlignEnd('调整点位(基于申请单价)'),
			width: 195,
			dataIndex: 'adjustApplicationUnitPrice',
			total: true,
			align: 'right',
			render: (text: string, record: any) => {
				const num = Number(record.adjustPrice) ? ((Number(record.adjustPrice) - Number(record.applicationUnitPrice)) / Number(record.applicationUnitPrice)) * 100 : NaN
				const val = !isNaN(num) ? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})` : `--(${lodashToFixed(record.applicationUnitPrice)})`
				return val
			}
		},
		col_38: [
			// 预估差额
			{
				title: textAlignEnd('预估差额(元)(相比申请单价)'),
				width: 215,
				dataIndex: 'estimatedDifferenceApplicationUnitPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price =
						Number(record.estimatedPrice) > 0
							? Number(record.estimatedPrice) - Number(record.applicationUnitPrice)
							: 0
					const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
					return (
						<span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
							{val}
						</span>
					)
				}
			}
		],
		col_39: [
			// 预估点位-基于申请单价
			{
				title: textAlignEnd('预估点位(基于申请单价)'),
				width: 195,
				dataIndex: 'estimatedApplicationUnitPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const num =
						Number(record.estimatedPrice) && Number(record.applicationUnitPrice)
							? ((Number(record.estimatedPrice) - Number(record.applicationUnitPrice)) /
								Number(record.applicationUnitPrice)) *
							100
							: NaN
					const val = record.estimatedPrice
						? !isNaN(num) && num !== 0
							? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})`
							: `--(${lodashToFixed(record.applicationUnitPrice)})`
						: '--'
					return val
				}
			}
		],
		col_40: {
			// 调整差额
			title: textAlignEnd('调整差额(元)(相比申请总额)'),
			width: 215,
			dataIndex: 'totalAdjustPriceAndPrice',
			total: true,
			align: 'right',
			render: (text: string, record: any) => {
				const price = record.adjustPrice && record.applicationUnitPrice ? (Number(record.adjustPrice) - Number(record.applicationUnitPrice)) * Number(record.applicationQuantity) : 0
				const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
				return (
					<span style={{ color: price === 0 ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
						{val}
					</span>
				)
			}
		},
		col_41: {
			// 定价单价(元)
			title: (
				<span>
					<span
						className={todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? modules.span : ''}
					></span>
					定价单价(元)
				</span>
			),
			width: 160,
			dataIndex: 'fixedUnitPrice',
			align: `${todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? 'center' : 'right'}`,
			render: (text: string, record: PAItem) =>
				todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? (
					<Form.Item
						// 编辑-不可修改-展示调整单价数值
						name={[record.key, 'adjustPrice']}
						style={{ margin: 0 }}
						rules={[
							{
								required: true,
								message: '请输入定价单价'
							}
						]}
					>
						<Input placeholder="请输入" disabled />
					</Form.Item>
				) : record.fixedUnitPrice ? (
					record.fixedUnitPrice?.toString()
				) : (
					'--'
				)
		},
		col_42: [
			{
				title: textAlignEnd('定价差价(元)(相比申请单价)'),
				width: 215,
				dataIndex: 'adjustDifferenceApplicationUnitPrice',
				align: 'right',
				render: (text: string, record: any) => {
					const num = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const price = num > 0 ? num - Number(record.applicationUnitPrice) : 0
					const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
					return (
						<span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
							{val}
						</span>
					)
				}
			}
		],
		col_43: [
			{
				title: '定价总额(元)',
				width: 135,
				dataIndex: 'totalFixedUnitPrice',
				total: true,
				align: 'right',
				render: (text: string, record: PAItem) => {
					const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const num = price * Number(record.applicationQuantity)
					return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
				}
			}
		],
		col_44: [
			{
				title: textAlignEnd('定价差额(元)(相比申请总额)'),
				width: 215,
				dataIndex: 'totalFixedUnitPriceAndPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const num = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? record.adjustPrice : record.fixedUnitPrice
					const price = num ? (Number(num) - Number(record.applicationUnitPrice)) * Number(record.applicationQuantity) : 0
					const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
					return (
						<span style={{ color: price === 0 ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
							{val}
						</span>
					)
				}
			},
		],
		col_45: [
			{
				title: textAlignEnd('定价点位(基于申请单价)'),
				width: 195,
				dataIndex: 'fixedApplicationUnitPrice',
				total: true,
				align: 'right',
				render: (text: string, record: any) => {
					const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const num = price ? ((price - Number(record.applicationUnitPrice)) / Number(record.applicationUnitPrice)) * 100 : NaN
					const val = !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})`
						: `--(${lodashToFixed(record.applicationUnitPrice)})`
					return val
				}
			}
		],
		col_46: [
			{
				title: textAlignEnd('定价点位(基于基准价)'),
				width: 185,
				dataIndex: 'fixedPoint',
				total: true,
				align: 'right',
				render: (text: string, record: PAItem) => {
					const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const num = price && Number(record.standardPrice) ? ((price - Number(record.standardPrice)) / Number(record.standardPrice)) * 100 : NaN
					return record.standardPrice
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
							: `--(${lodashToFixed(record.standardPrice)})`
						: '--'
				}
			}
		],
		col_47: [
			{
				title: textAlignEnd('定价点位(基于采购价)'),
				width: 185,
				dataIndex: 'fixedPointPurchasePrice',
				total: true,
				align: 'right',
				render: (text: string, record: PAItem) => {
					const fixedPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const price = ['add', 'edit', 'import'].includes(state?.type) &&
						(['add', 'import', 'setPrice'].includes(record.priceType ?? '') || status === 23)
						? record.purchasePrice
						: detail?.nature === 1
							? record.formalPurchasePrice
							: record.estimatePurchasePrice
					const num = fixedPrice && Number(price) ? ((fixedPrice - Number(price)) / Number(price)) * 100 : NaN
					const val = price ? !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
						: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			}
		],
		col_48: [
			{
				title: textAlignEnd('定价点位(基于出厂价)'),
				width: 185,
				dataIndex: 'fixedPointFactoryPrice',
				total: true,
				align: 'right',
				render: (text: string, record: PAItem) => {
					const fixedPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? Number(record.adjustPrice) : Number(record.fixedUnitPrice)
					const price = ['add', 'edit', 'import'].includes(state?.type) &&
						(['add', 'import', 'setPrice'].includes(record.priceType ?? '') || status === 23)
						? record.factoryPrice
						: detail?.nature === 1
							? record.formalFactoryPrice
							: record.estimateFactoryPrice
					const num = fixedPrice && Number(price)
						? ((fixedPrice - Number(price)) / Number(price)) * 100
						: NaN
					const val = price
						? !isNaN(num)
							? `${lodashToFixed(num)}%(${lodashToFixed(price)})`
							: `--(${lodashToFixed(price)})`
						: '--'
					return val
				}
			}
		],
		col_49: {
			// 采购价
			title: (
				<span>
					<span
						className={
							todoTask?.editableFieldTags?.includes('purchasePrice') && todoTask?.taskId
								? modules.span
								: ''
						}
					></span>
					采购价(元)
				</span>
			),
			width: 145,
			dataIndex: 'purchasePrice',
			align: `${todoTask?.editableFieldTags?.includes('purchasePrice') && todoTask?.taskId ? 'center' : 'right'}`,
			render: (text: string, record: PAItem) =>
				todoTask?.editableFieldTags?.includes('purchasePrice') && todoTask?.taskId ? (
					<Form.Item
						name={[record.key, 'purchasePrice']}
						style={{ margin: 0 }}
						rules={[
							{
								required: true,
								message: '请输入采购价'
							},
							{
								validator: async (rule, value) => {
									if (value && value <= 0) {
										throw new Error('单价需大于0')
									}
									changeValues('purchasePrice', value, record, { [detail?.nature === 1 ? 'formalPurchasePrice' : 'estimatePurchasePrice']: value })
								}
							}
						]}
						getValueFromEvent={e => {
							return e.target.value
								.match(/^[0-9]{0,8}\.([0-9]{0,2})|^[0-9]{0,8}/)[0]
								.replace(/^0\d/g, '')
						}}
					>
						<Input
							maxLength={11}
							placeholder="请输入"
							onBlur={i => {
								inputOnBlur('purchasePrice', i, record, { [detail?.nature === 1 ? 'formalPurchasePrice' : 'estimatePurchasePrice']: i?.target?.value ?? '' })
							}}
						/>
					</Form.Item>
				) : (
					<div style={{ textAlign: 'end' }}>{text ? `${text}` : '--'}</div>
				)
		},
		col_50: {
			// 采购差价(元)(相比初始采购价)
			title: textAlignEnd('采购差价(元)(相比初始采购价)'),
			width: 225,
			dataIndex: 'purchaseDifferenceApplicationStartPurchasePrice',
			align: 'right',
			render: (text: string, record: any) => {
				const price = Number(record.purchasePrice) - Number(record.initialPurchasePrice)
				const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
				return (
					<span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
						{val}
					</span>
				)
			}
		},
		col_51: {
			// 采购差额
			title: textAlignEnd('采购差额(元)(相比初始采购总额)'),
			width: 235,
			dataIndex: 'purchaseDifferenceApplicationStartPurchasePriceTotal',
			align: 'right',
			render: (text: string, record: any) => {
				const price = (Number(record.purchasePrice) - Number(record.initialPurchasePrice)) * Number(record.applicationQuantity)
				const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
				return (
					<span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
						{val}
					</span>
				)
			}
		},
		col_52: {
			// 采购点位
			title: textAlignEnd('采购点位(基于初始采购价)'),
			width: 215,
			dataIndex: 'purchaseApplicationStartPurchasePrice',
			total: true,
			align: 'right',
			render: (text: string, record: any) => {
				const num = record.purchasePrice && record.initialPurchasePrice
					? ((Number(record.purchasePrice) - Number(record.initialPurchasePrice)) / Number(record.initialPurchasePrice)) * 100
					: NaN
				return record.initialPurchasePrice
					? !isNaN(num)
						? `${lodashToFixed(num)}%(${lodashToFixed(record.initialPurchasePrice)})`
						: `--(${lodashToFixed(record.initialPurchasePrice)})`
					: '--'
			}
		},
		col_53: [
			// 合同单价-合同总额
			{
				title: '评审单号',
				width: 140,
				dataIndex: 'reviewNum',
				render: (text: string, record: any) => <div>{text && record.consultCode ? text : '--'}</div>
			},
			{
				title: '机组型号',
				width: 140,
				dataIndex: 'unitModel',
				render: (text: string, record: any) => <div>{text && record.consultCode ? text : '--'}</div>
			},
			{
				title: '设备编号',
				width: 140,
				dataIndex: 'deviceNum',
				render: (text: string, record: any) => <div>{text && record.consultCode ? text : '--'}</div>
			},
		]
	}
	return col
}

// 250430-新增权限字段-兼容旧数据,使用invisibleFieldTags

const inVisibleFieldTagsList = ['contractOption', 'modificationLog', 'applicationUnitPrice', 'standardPrice', 'factoryPrice', 'executorUnitPrice', 'contractUnitPrice', 'approvedUnitPrice']

export const visibleFieldTags = (todoTask: todoTaskType | undefined, key: string) => {
	if (inVisibleFieldTagsList.includes(key)) {
		return !todoTask?.invisibleFieldTags?.includes(key)
	} else {
		return todoTask?.visibleFieldTags?.includes(key)
	}
}

// 表格
export const getTabColumns = (props: any) => {
	const col = getCol(props)
	const {
		rowSelect,
		sceneType,
		status,
		detail,
		state,
		todoTask,
		outletsList = [],
		projectDetailState,
		showEditExecutorUnitPrice
	} = props
	// 状态管理
	const ColType = sceneType ? sceneType : detail?.sceneType ?? 0 // 价格类型 - 1备货价 2项目价 3指定价 4合同生成价 5 二类商品
	const colStatus = {
		isApprove: state?.type === 'approve',
		isEdit: state?.type === 'edit',
		nature_1: detail?.nature === 1, // 正式单
		nature_2: detail?.nature === 2, // 预估单
		operate: ['add', 'edit', 'import'].includes(state?.type),
		status_1: [70, 33, 68, 39].includes(status) // 生效中、已失效、已禁用、已作废
	}
	// 执行方单价
	let showExecutorUnitPrice = false
	rowSelect?.map((i: { executorUnitPrice: number }) => {
		i.executorUnitPrice && i.executorUnitPrice > 0 ? (showExecutorUnitPrice = true) : null
	})
	let tabCol: {}[] = [
		// 序号
		col.col_1,
		// 申报类型
		...(colStatus.isApprove && colStatus.nature_1 && todoTask?.visibleFieldTags?.includes('declarationType')
			? col.col_26
			: col.col_0),
		// 资源品类
		...(colStatus.isApprove && colStatus.nature_1 && todoTask?.visibleFieldTags?.includes('resourceCategory')
			? col.col_27
			: col.col_0),
		// 操作
		...(colStatus.operate ? [col.col_2] : col.col_0),
		// 状态
		...(['look', 'lookEstimatedPrice', 'officialPrice'].includes(state?.type) && colStatus.status_1
			? [col.col_28]
			: col.col_0),
		// 关联订单 || 报价单
		...([2, 3].includes(ColType) ? [col.col_3] : ColType == 4 ? [col.col_3_1] : col.col_0),
		// 商品型号-商品编码-规格-生产用编码-单位-是否标品
		...col.col_4,
		// 是否定制
		...([2, 3].includes(ColType) ? [col.col_5] : col.col_0),
		// 询价单号
		...([5].includes(ColType) ? [col.col_29] : col.col_0),
		// 评审单号、机组型号、设备编号
		...(colStatus.isApprove && [5].includes(ColType) ? col.col_53 : col.col_0),
		// 使用政策-政策单价
		...([2, 3].includes(ColType) ? col.col_6 : col.col_0),
		// 可使用政策数量
		...(colStatus.operate && [2, 3].includes(ColType) ? [col.col_7] : col.col_0)
	]
	if (['add', 'edit', 'import'].includes(state?.type)) {
		tabCol = [
			...tabCol,
			// 批复数量-批复单价-批复总额 / 正式价 & 通过审批流程
			...(colStatus.nature_1 && detail?.approvalPass === true ? col.col_10 : col.col_0),
			// 申请单价/申请数量/申请总额
			...col.col_9,
			// 浮动点位-基准价
			...([1, 2, 3].includes(ColType) ? [col.col_11] : col.col_0),
			// 浮动点位-出厂价
			...([5].includes(ColType) ? [col.col_31] : col.col_0),
			// 执行方单价/执行方总额
			...([2, 5].includes(ColType) &&
				// 关联项目的执行单位=申请方的下级渠道网点---executiveSubjectSource执行主体来源/outletsList下级渠道网点/executiveSubjectChannelOutletsId执行单位
				outletsList?.[projectDetailState?.executiveSubjectChannelOutletsId]
				? col.col_15
				: col.col_0),
			// 合同单价/合同总额
			...([2, 5].includes(ColType) ? col.col_23 : col.col_0),
			// 相近机型型号
			...col.col_24,
			// 相近机型编码
			...col.col_25,
		]
	} else if (colStatus.isApprove) {
		// 审批-正式单
		if (colStatus.nature_1) {
			tabCol = [
				...tabCol,
				// 批复单价
				...(detail?.approvalPass === true && visibleFieldTags(todoTask, 'approvedUnitPrice') ? [col.col_10[1]] : col.col_0),
				// 批复数量 / 通过审批流程
				...(detail?.approvalPass === true ? [col.col_10[0]] : col.col_0),
				// 批复总额
				...((detail?.approvalPass === true && visibleFieldTags(todoTask, 'approvedUnitPrice')) ? [col.col_10[2]] : col.col_0),
				// 申请单价 
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_9[0]] : col.col_0),
				// 申请数量
				...[col.col_9[1]],
				// 申请总额
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_9[2]] : col.col_0),
				// 浮动点位-基准价
				...([1, 2, 3].includes(ColType) && visibleFieldTags(todoTask, 'applicationUnitPrice') && visibleFieldTags(todoTask, 'standardPrice')
					? [col.col_11]
					: col.col_0),
				// 浮动点位-采购价
				...([5].includes(ColType) && visibleFieldTags(todoTask, 'applicationUnitPrice') && todoTask?.visibleFieldTags?.includes('purchasePrice')
					? [col.col_30]
					: col.col_0),
				// 浮动点位-出厂价
				...([5].includes(ColType) && visibleFieldTags(todoTask, 'applicationUnitPrice') && visibleFieldTags(todoTask, 'factoryPrice')
					? [col.col_31]
					: col.col_0),
				// 调整单价 / 权 - 调整单价 || 申请单价
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') ? [col.col_16] : col.col_0),
				// 调整差价(元)(相比申请单价)
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') && visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_36] : col.col_0),
				// 调整总额
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') ? [col.col_17] : col.col_0),
				// 调整差额(元)(相比申请总额)
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') && visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_40] : col.col_0),
				// 调整点位-基于申请单价
				...(todoTask?.visibleFieldTags?.includes('adjustPrice') && visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_37] : col.col_0),
				// 调整点位-基于基准价
				...([1, 2, 3].includes(ColType) && todoTask?.visibleFieldTags?.includes('adjustPrice') && visibleFieldTags(todoTask, 'standardPrice')
					? col.col_18
					: col.col_0),
				// 调整点位-基于采购价
				...([5].includes(ColType) && todoTask?.visibleFieldTags?.includes('purchasePrice') && todoTask?.visibleFieldTags?.includes('adjustPrice')
					? col.col_32
					: col.col_0),
				// 调整点位-基于出厂价
				...([5].includes(ColType) && todoTask?.visibleFieldTags?.includes('adjustPrice') && visibleFieldTags(todoTask, 'factoryPrice')
					? col.col_33
					: col.col_0),
				// 定价单价
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice')
					? [col.col_41]
					: col.col_0),
				// 定价差价(元)(相比申请单价)
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice') && visibleFieldTags(todoTask, 'applicationUnitPrice')
					? col.col_42
					: col.col_0),
				// 定价总额(元)
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice')
					? col.col_43
					: col.col_0),
				// 定价差额(元)(相比申请总额)
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice') && visibleFieldTags(todoTask, 'applicationUnitPrice')
					? col.col_44
					: col.col_0),
				// 定价点位(基于申请单价)
				...(todoTask?.visibleFieldTags?.includes('fixedUnitPrice') && visibleFieldTags(todoTask, 'standardPrice')
					? col.col_45
					: col.col_0),
				// 定价点位(基于基准价)
				...([1, 2, 3].includes(ColType) && todoTask?.visibleFieldTags?.includes('fixedUnitPrice') && visibleFieldTags(todoTask, 'standardPrice')
					? col.col_46
					: col.col_0),
				// 定价点位(基于采购价)
				...([5].includes(ColType) && todoTask?.visibleFieldTags?.includes('fixedUnitPrice') && todoTask?.visibleFieldTags?.includes('purchasePrice')
					? col.col_47
					: col.col_0),
				// 定价点位(基于出厂价)
				...([5].includes(ColType) && todoTask?.visibleFieldTags?.includes('fixedUnitPrice') && visibleFieldTags(todoTask, 'factoryPrice')
					? col.col_48
					: col.col_0),
				// 采购价
				...([5].includes(ColType) && todoTask?.visibleFieldTags?.includes('purchasePrice') ? [col.col_49] : col.col_0),
				// 采购差价(元)(相比初始采购价)
				...([5].includes(ColType) && todoTask?.visibleFieldTags?.includes('purchasePrice') && todoTask?.visibleFieldTags?.includes('initialPurchasePrice')
					? [col.col_50]
					: col.col_0),
				// 采购差额(元)(相比初始采购总额)
				...([5].includes(ColType) && todoTask?.visibleFieldTags?.includes('purchasePrice') && todoTask?.visibleFieldTags?.includes('initialPurchasePrice')
					? [col.col_51]
					: col.col_0),
				// 采购点位(基于初始采购价)
				...([5].includes(ColType) && todoTask?.visibleFieldTags?.includes('purchasePrice') && todoTask?.visibleFieldTags?.includes('initialPurchasePrice')
					? [col.col_52]
					: col.col_0),
				// 执行方单价-执行方总额
				...(showExecutorUnitPrice && visibleFieldTags(todoTask, 'executorUnitPrice') ? col.col_15 : col.col_0),
				// 合同单价-合同总额
				...([2, 5].includes(ColType) && visibleFieldTags(todoTask, 'contractUnitPrice') ? col.col_23 : col.col_0),
				// 相近机型型号
				...(todoTask?.visibleFieldTags?.includes('similarModel')
					? col.col_24
					: col.col_0),
				//相近机型编码
				...(todoTask?.visibleFieldTags?.includes('similarCode')
					? col.col_25
					: col.col_0)
			]
		}
		// 审批-预估单
		if (colStatus.nature_2) {
			tabCol = [
				...tabCol,
				// 申请单价
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_9[0]] : col.col_0),
				// 申请数量
				...[col.col_9[1]],
				// 申请总额
				...(visibleFieldTags(todoTask, 'applicationUnitPrice') ? [col.col_9[2]] : col.col_0),
				// 浮动点位-基准价
				...([1, 2, 3].includes(ColType) && visibleFieldTags(todoTask, 'applicationUnitPrice') && visibleFieldTags(todoTask, 'standardPrice') ? [col.col_11] : col.col_0),
				// 浮动点位-采购价
				...([5].includes(ColType) && visibleFieldTags(todoTask, 'applicationUnitPrice') && todoTask?.visibleFieldTags?.includes('purchasePrice')
					? [col.col_30]
					: col.col_0),
				// 浮动点位-出厂价
				...([5].includes(ColType) && visibleFieldTags(todoTask, 'applicationUnitPrice') && visibleFieldTags(todoTask, 'factoryPrice') ? [col.col_31] : col.col_0),
				// 预估单价
				...((todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') || detail?.approvalPass)
					? [col.col_19]
					: col.col_0),
				// 预估差额(元)(相比申请单价)
				...((todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') || detail?.approvalPass)
					? col.col_38
					: col.col_0),
				// 预估总额
				...((todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') || detail?.approvalPass)
					? [col.col_20]
					: col.col_0),
				// 预估点位-基于申请单价
				...(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice')
					? col.col_39
					: col.col_0),
				// 预估点位-基准价
				...([1, 2, 3].includes(ColType) &&
					(todoTask?.visibleFieldTags?.includes('estimatedUnitPrice') || detail?.approvalPass)
					? col.col_21
					: col.col_0),
				// 预估点位-采购价
				...([5].includes(ColType) &&
					todoTask?.visibleFieldTags?.includes('purchasePrice')
					? col.col_34
					: col.col_0),
				// 预估点位-出厂价
				...([5].includes(ColType) &&
					todoTask?.visibleFieldTags?.includes('estimatedUnitPrice')
					? col.col_35
					: col.col_0),
				// 执行方单价/执行方总额
				...(showExecutorUnitPrice && visibleFieldTags(todoTask, 'executorUnitPrice') ? col.col_15 : col.col_0),
				// 合同单价/合同总额
				...([2, 5].includes(ColType) && visibleFieldTags(todoTask, 'contractUnitPrice') ? col.col_23 : col.col_0),
				// 相近机型型号 / 正式价 & 权限
				...col.col_24,
				//相近机型编码
				...col.col_25
			]
		}
	} else {
		// 查看
		if ([1, 2, 3, 5].includes(ColType)) {
			tabCol = [
				...tabCol,
				// 批复数量-批复单价-批复总额 / 生效中、已失效、已禁用、已作废 & 正式
				...(colStatus.status_1 && colStatus.nature_1 ? col.col_10 : col.col_0),
				// 已用数量-可用数量
				...(colStatus.status_1 ? col.col_12 : col.col_0),
				// 预估单价-预估总额 / 预估
				...(colStatus.nature_2 ? [col.col_19, col.col_20] : col.col_0),
				// 申请单价-申请数量-申请总额
				...col.col_9,
				// 浮动点位-基准价 / 待提交、审批中、已驳回
				...([21, 22, 23].includes(status) && [1, 2, 3].includes(ColType) ? [col.col_11] : col.col_0),
				// 浮动点位-出厂价 / 待提交、审批中、已驳回
				...([5].includes(ColType) && [21, 22, 23].includes(status) ? [col.col_31] : col.col_0),
				// 执行方单价-执行方总额
				...([2, 5].includes(ColType) && showExecutorUnitPrice ? col.col_15 : col.col_0),
				// 合同单价-合同总额
				...([2, 5].includes(ColType) ? col.col_23 : col.col_0),
				// 相近机型型号
				...col.col_24,
				// 相近机型编码
				...col.col_25
			]
		} else {
			tabCol = [
				...tabCol,
				// 批复数量-批复单价-批复总额 / 生效中、已失效、已禁用、已作废 & 正式
				...(colStatus.status_1 && colStatus.nature_1 ? col.col_10 : col.col_0),
				// 批复提货方单价-批复提货方总额 / 提货方 != 受理方 & 正式
				...(detail.consignorChannelOutletsId !== detail.receiverCompanyId &&
					colStatus.status_1 &&
					colStatus.nature_1
					? col.col_13
					: col.col_0),
				// 预估单价-预估总额 / 预估
				...(colStatus.nature_2 ? [col.col_19, col.col_20] : col.col_0),
				// 预估提货方单价-预估提货方总额
				...(detail?.consignorChannelOutletsId !== detail?.receiverCompanyId && colStatus.nature_2
					? col.col_22
					: col.col_0),
				// 已用数量-可用数量
				...(colStatus.status_1 ? col.col_12 : col.col_0),
				// 申请单价-申请数量-申请总额
				...col.col_9,
				// 浮动点位-基准价 / 待提交、审批中、已驳回
				...([21, 22, 23].includes(status) ? [col.col_11] : col.col_0),
				// 提货方单价-提货方总额 / 提货方 != 受理方
				...(detail?.consignorChannelOutletsId !== detail?.receiverCompanyId ? col.col_14 : col.col_0),
				// 执行方单价-执行方总额 / 提货方 != 执行方 & 执行方来源 != 客户
				...(detail?.consignorChannelOutletsId !== detail?.executiveSubject &&
					detail?.executiveSubjectSource != 3
					? col.col_15
					: col.col_0),
				// 相近机型型号
				...col.col_24,
				// 相近机型编码
				...col.col_25
			]
		}
	}
	let widths = 0
	let height = colStatus.operate ? 297 : colStatus.isApprove ? 320 : 257
	tabCol?.map((i: any, index) => {
		widths += Number(i.width ?? 0)
	})
	return {
		row: tabCol,
		scroll: { x: widths > 0 ? widths : 2050, y: window.innerHeight - height }
	}
}

const getNumToString = (show: boolean, price: number, twoPrice: number) => {
	const val = show ? `${lodashToFixed((price / twoPrice - 1) * 100)}%` : '--'
	return val
}

export const getSummary = (props: any) => {
	const { columns, state, todoTask, detail, currentData } = props
	const keyList: any = []
	columns?.map((i: any, index: number) => {
		keyList.push({ val: i.total ? i.dataIndex : '', ...i })
	})
	if (
		(['approve'].includes(state?.type) &&
			todoTask?.taskId &&
			// 正式单-调整单价/申报类型/资源品类
			((detail?.nature === 1 &&
				(todoTask?.editableFieldTags?.includes('adjustPrice') ||
					todoTask?.editableFieldTags?.includes('declarationType') ||
					todoTask?.editableFieldTags?.includes('resourceCategory'))) ||
				// 预估单-默认
				detail?.nature === 2)) ||
		['add', 'edit', 'import'].includes(state?.type)
	) {
		// 选择框位置
		keyList.splice(1, 0, { index: '1-1', val: '', title: '' })
	}
	const total: { [key: string]: any } = {
		to_applicationQuantity: 0, // 申请数量
		to_totalPrice: 0, // 申请总额
		to_price: 0, // 浮动点位-基准价
		to_totalPrice_stand: 0, // 申请总额之和
		to_applicationQuantity_stand: 0, // 基准价*申请数量
		to_approvedQuantity: 0, // 批复数量
		to_totalApproved: 0, // 批复总额
		to_totalApprovedConsignorUnitPrice: 0, // 批复提货方总额
		to_totalConsignorUnitPrice: 0, // 提货方总额
		to_totalExecutorUnitPrice: 0, // 执行方总额
		to_usedQty: 0, // 已用数量
		to_usedQtys: 0, // 可用数量
		// 审批 - 调整单价
		to_totalAdjustPrice: 0, // 调整总额
		to_adjustStand: 0, // 有调整单价和基准价 申请数量 * 基准价
		to_totalAdjustPriceStand: 0, // 有调整单价和基准价 申请数量 * 调整单价
		to_adjustPoint: 0, // 调整点位
		// 预估单 - 预估单价
		to_totalEstimatedPrice: 0, // 预估总额
		to_estimatedPriceStand: 0, // 有预估单价和(预估)基准价 申请数量 * 基准价
		to_totalEstimatedPriceStand: 0, // 有预估单价和(预估)基准价 申请数量 * 预估单价
		to_adjustEstimatedPrice: 0, // 预估点位-基准价
		to_totalEstimatedConsignorUnitPrice: 0, // 预估提货方总额
		// 合同
		to_totalContractPrice: 0, // 合同总额
		// 二类商品
		to_factoryPrice: 0, // 浮动点位-出厂价
		to_totalFactoryPrice: 0, // 出厂价总额
		to_purchasePrice: 0, // 浮动点位-采购价
		to_totalPurchasePrice: 0, // 采购价总额
		to_adjustEstimatedPurchasePrice: 0, // 预估点位-采购价
		to_adjustEstimatedFactoryPrice: 0, // 预估点位-出厂价
		to_adjustPointPurchasePrice: 0, //调整点位-采购价
		to_adjustPointFactoryPrice: 0, //调整点位-出厂价
		to_totalPurchasePriceAndPurchasePrice: 0,
		to_totalFactoryPriceAndFactory: 0,
		// 差额 / 点位 - 基于申请单价
		to_totalQuantityAndPrice: 0, // 有调整单价 申请数量 * 申请单价
		to_adjustApplicationUnitPrice: 0, // 调整点位(基于申请单价)
		to_totalEstimatedAndPrice: 0, // 有预估单价 申请数量 * 申请单价
		to_estimatedApplicationUnitPrice: 0, // 预估点位(基于申请单价)
		to_totalAdjustPriceAndPrice: 0, // 调整差额(元)(相比申请总额)
		// 定价单价
		to_totalFixedUnitPrice: 0, //  定价总额
		to_totalFixedUnitPriceAndPrice: 0, // 定价差额(元)(相比申请总额)
		to_totalFixedAndPrice: 0, // 有定价单价 申请数量 * 申请单价
		to_fixedApplicationUnitPrice: 0, // 定价点位(基于申请单价)
		to_totalfixedPriceStand: 0, // 有定价单价和基准价 申请数量 * 定价单价
		to_fixedStand: 0, // 有定价单价和基准价 申请数量 * 基准价
		to_fixedPoint: 0, // 定价点位(基于基准价)
		to_fixedPointPurchasePrice: 0, // 定价点位-采购价
		to_fixedPointFactoryPrice: 0, //定价点位-出厂价
		to_totalStartPurchasePrice: 0, // 初始采购价总额
		to_purchaseApplicationStartPurchasePrice: 0, // 采购点位(基于初始采购价)

	}
	const getSummary = async (list: PAItem[]) => {
		list?.forEach((item: PAItem) => {
			const num = {
				applicationQuantity: Number(item?.applicationQuantity ?? ''), // 申请数量
				applicationUnitPrice: Number(item?.applicationUnitPrice ?? ''), // 申请单价
				approvedQuantity: Number(item?.approvedQuantity ?? ''), // 批复数量
				totalApproved: Number(item?.totalApproved ?? ''), // 批复总额
				standardPrice: Number(item?.standardPrice ?? ''), // 基准价
				approvedConsignorUnitPrice: Number(item?.approvedConsignorUnitPrice ?? ''), // 批复提货方单价
				consignorUnitPrice: Number(item?.consignorUnitPrice ?? ''), // 提货方单价
				executorUnitPrice: Number(item?.executorUnitPrice ?? ''), // 执行方单价
				usedQty: Number(item?.usedQty ?? ''), // 已用数量
				adjustPrice: Number(item?.adjustPrice ?? ''), // 调整单价
				estimatedPrice: Number(item?.estimatedPrice ?? ''), // 预估单价
				estimatedStandardPrice: Number(item?.estimatedStandardPrice ?? ''), // 基准价(预估)
				estimatedConsignorUnitPrice: Number(item?.estimatedConsignorUnitPrice ?? ''), //  提货方单价(预估)
				contractUnitPrice: Number(item?.contractUnitPrice ?? ''), //  合同单价
				purchasePrice: Number(item?.purchasePrice ?? ''), // 采购价
				formalPurchasePrice: Number(item?.formalPurchasePrice ?? ''), // 正式-采购价
				factoryPrice: Number(item?.factoryPrice ?? ''), // 出厂价
				formalFactoryPrice: Number(item?.formalFactoryPrice ?? ''), // 正式-出厂价
				fixedUnitPrice: Number(item?.fixedUnitPrice ?? ''), // 定价单价
				initialPurchasePrice: Number(item?.initialPurchasePrice ?? ''), // 初始采购价
			}
			total.to_applicationQuantity += num.applicationQuantity
			total.to_totalPrice += num.applicationUnitPrice * num.applicationQuantity
			total.to_approvedQuantity += num.approvedQuantity
			total.to_totalApproved += num.totalApproved
			total.to_totalPrice_stand +=
				num.standardPrice > 0 ? num.applicationUnitPrice * num.applicationQuantity : 0
			total.to_applicationQuantity_stand +=
				item?.standardPrice > 0 ? num.applicationQuantity * num.standardPrice : 0
			total.to_totalApprovedConsignorUnitPrice +=
				num.approvedConsignorUnitPrice * num.approvedQuantity
			total.to_totalConsignorUnitPrice += num.consignorUnitPrice * num.applicationQuantity
			total.to_totalExecutorUnitPrice += num.executorUnitPrice * num.applicationQuantity
			total.to_usedQty += num.usedQty
			total.to_usedQtys +=
				num.approvedQuantity > 0 && detail?.nature === 1
					? num.approvedQuantity - num.usedQty
					: num.applicationQuantity > 0 && detail?.nature === 2
						? num.applicationQuantity - num.usedQty
						: 0
			total.to_totalAdjustPrice += num.applicationQuantity * num.adjustPrice
			total.to_adjustStand +=
				num.standardPrice > 0 ? num.applicationQuantity * num.standardPrice : 0
			total.to_totalAdjustPriceStand +=
				num.standardPrice > 0 ? num.applicationQuantity * num.adjustPrice : 0
			total.to_totalEstimatedPrice += num.estimatedPrice * num.applicationQuantity
			total.to_estimatedPriceStand +=
				num.estimatedPrice > 0 && num.estimatedStandardPrice > 0
					? num.applicationQuantity * num.estimatedStandardPrice
					: 0
			total.to_totalEstimatedPriceStand +=
				num.estimatedPrice > 0 && num.estimatedStandardPrice > 0
					? num.applicationQuantity * num.estimatedPrice
					: 0
			total.to_totalEstimatedConsignorUnitPrice +=
				num.estimatedConsignorUnitPrice * num.applicationQuantity
			total.to_totalContractPrice += num.contractUnitPrice * num.applicationQuantity

			const purchasePrice_sum =
				['add', 'edit', 'import'].includes(state?.type) &&
					(['add', 'import', 'setPrice'].includes(item?.priceType ?? '') || detail.status === 23)
					? num.purchasePrice
					: num.formalPurchasePrice
			total.to_totalPurchasePriceAndPurchasePrice +=
				purchasePrice_sum > 0 ? num.applicationUnitPrice * num.applicationQuantity : 0
			total.to_totalPurchasePrice +=
				purchasePrice_sum > 0 ? purchasePrice_sum * num.applicationQuantity : 0

			const factoryPrice_sum =
				['add', 'edit', 'import'].includes(state?.type) &&
					(['add', 'import', 'setPrice'].includes(item?.priceType ?? '') || detail.status === 23)
					? num.factoryPrice
					: num.formalFactoryPrice
			total.to_totalFactoryPriceAndFactory +=
				factoryPrice_sum > 0 ? num.applicationUnitPrice * num.applicationQuantity : 0
			total.to_totalFactoryPrice +=
				factoryPrice_sum > 0 ? factoryPrice_sum * num.applicationQuantity : 0

			total.to_totalQuantityAndPrice +=
				num.adjustPrice > 0 ? num.applicationQuantity * num.applicationUnitPrice : 0
			total.to_totalEstimatedAndPrice +=
				num.estimatedPrice > 0 ? num.applicationQuantity * num.applicationUnitPrice : 0
			total.to_totalFixedUnitPrice += num.applicationQuantity * num.fixedUnitPrice
			total.to_totalFixedAndPrice +=
				num.fixedUnitPrice > 0 ? num.applicationQuantity * num.applicationUnitPrice : 0
			total.to_totalfixedPriceStand +=
				num.standardPrice > 0 ? num.applicationQuantity * num.fixedUnitPrice : 0
			total.to_fixedStand +=
				num.standardPrice > 0 ? num.applicationQuantity * num.standardPrice : 0
			total.to_totalStartPurchasePrice += num.initialPurchasePrice * num.applicationQuantity
		})
	}
	getSummary(currentData as any)
	total.to_applicationQuantity = `${total.to_applicationQuantity > 0 ? total.to_applicationQuantity : '--'
		}`
	total.to_approvedQuantity = `${total.to_approvedQuantity > 0 ? total.to_approvedQuantity : '--'
		}`
	total.to_price = getNumToString(total.to_totalPrice_stand > 0 && total.to_applicationQuantity_stand > 0, total.to_totalPrice_stand, total.to_applicationQuantity_stand)
	total.to_usedQty = total.to_usedQty?.toString()
	total.to_usedQtys = total.to_usedQtys?.toString()
	total.to_adjustPoint = getNumToString(total.to_totalAdjustPriceStand && total.to_adjustStand, total.to_totalAdjustPriceStand, total.to_adjustStand)
	total.to_adjustEstimatedPrice = getNumToString(total.to_totalEstimatedPriceStand && total.to_estimatedPriceStand, total.to_totalEstimatedPriceStand, total.to_estimatedPriceStand)
	total.to_factoryPrice = getNumToString(total.to_totalFactoryPriceAndFactory && total.to_totalFactoryPrice, total.to_totalFactoryPriceAndFactory, total.to_totalFactoryPrice)
	total.to_purchasePrice = getNumToString(total.to_totalPurchasePriceAndPurchasePrice && total.to_totalPurchasePrice, total.to_totalPurchasePriceAndPurchasePrice, total.to_totalPurchasePrice)
	total.to_adjustEstimatedPurchasePrice = getNumToString(total.to_totalEstimatedPrice && total.to_totalPurchasePrice, total.to_totalEstimatedPrice, total.to_totalPurchasePrice)
	total.to_adjustEstimatedFactoryPrice = getNumToString(total.to_totalEstimatedPrice && total.to_totalFactoryPrice, total.to_totalEstimatedPrice, total.to_totalFactoryPrice)
	total.to_adjustPointPurchasePrice = getNumToString(total.to_totalAdjustPrice && total.to_totalPurchasePrice, total.to_totalAdjustPrice, total.to_totalPurchasePrice)
	total.to_adjustPointFactoryPrice = getNumToString(total.to_totalAdjustPrice && total.to_totalFactoryPrice, total.to_totalAdjustPrice, total.to_totalFactoryPrice)
	total.to_adjustApplicationUnitPrice = getNumToString(total.to_totalAdjustPrice && total.to_totalQuantityAndPrice, total.to_totalAdjustPrice, total.to_totalQuantityAndPrice)
	total.to_estimatedApplicationUnitPrice = getNumToString(total.to_totalEstimatedPrice && total.to_totalEstimatedAndPrice, total.to_totalEstimatedPrice, total.to_totalEstimatedAndPrice)
	const totalAdjustAndPrice =
		Number(total.to_totalAdjustPrice) > 0
			? Number(total.to_totalAdjustPrice) - Number(total.to_totalPrice)
			: 0
	total.to_totalAdjustPriceAndPrice =
		totalAdjustAndPrice !== 0
			? `${totalAdjustAndPrice > 0 ? '+' : ''}${lodashToFixed(totalAdjustAndPrice)}`
			: '--'
	// 定价单价
	total.to_totalFixedUnitPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? total.to_totalAdjustPrice : total.to_totalFixedUnitPrice
	const totalFixedUnitAndPrice =
		Number(total.to_totalFixedUnitPrice) > 0
			? Number(total.to_totalFixedUnitPrice) - Number(total.to_totalPrice)
			: 0
	total.to_totalFixedUnitPriceAndPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_totalAdjustPriceAndPrice
		: totalFixedUnitAndPrice !== 0
			? `${totalFixedUnitAndPrice > 0 ? '+' : ''}${lodashToFixed(totalFixedUnitAndPrice)}`
			: '--'
	total.to_fixedApplicationUnitPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_adjustApplicationUnitPrice
		: getNumToString(total.to_totalFixedUnitPrice && total.to_totalFixedAndPrice, total.to_totalFixedUnitPrice, total.to_totalFixedAndPrice)
	total.to_fixedPoint = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_adjustPoint
		: getNumToString(total.to_totalfixedPriceStand && total.to_fixedStand, total.to_totalfixedPriceStand, total.to_fixedStand)
	total.to_fixedPointPurchasePrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_adjustPointPurchasePrice
		: getNumToString(total.to_totalFixedUnitPrice && total.to_totalPurchasePrice, total.to_totalFixedUnitPrice, total.to_totalPurchasePrice)
	total.to_fixedPointFactoryPrice = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
		? total.to_adjustPointFactoryPrice
		: getNumToString(total.to_totalFixedUnitPrice && total.to_totalFactoryPrice, total.to_totalFixedUnitPrice, total.to_totalFactoryPrice)
	total.to_purchaseApplicationStartPurchasePrice = getNumToString(total.to_totalPurchasePrice && total.to_totalStartPurchasePrice, total.to_totalPurchasePrice, total.to_totalStartPurchasePrice)
	return (
		<Table.Summary fixed>
			<Table.Summary.Row style={{ marginRight: '8px' }}>
				{keyList.map((is: any, indexs: number) => {
					const val =
						indexs === 0 ? (
							<div style={{ minWidth: '28px' }}>合计</div>
						) : !is.val ? (
							''
						) : isNumber(total[`to_${is.val}`]) ? (
							total[`to_${is.val}`] > 0 ? (
								lodashToFixed(total[`to_${is.val}`])
							) : (
								'--'
							)
						) : (
							total[`to_${is.val}`]
						)
					const color = [
						'adjustDifferenceApplicationUnitPrice',
						'estimatedDifferenceApplicationUnitPrice',
						'totalAdjustPriceAndPrice',
						'totalFixedUnitPriceAndPrice'
					].includes(is.dataIndex)
						? val === '--'
							? '#000000'
							: Number(val) > 0
								? '#45AF2E'
								: '#F03C3C'
						: '#000000'
					const colSpan = indexs === 0 ? 2 : indexs === 1 ? 0 : 1
					const marginRight = indexs == keyList.length - 1 ? 8 : 0
					return (
						<Table.Summary.Cell key={indexs} index={indexs} colSpan={colSpan}>
							<div
								style={
									is.align && is.val
										? { textAlign: is.align, color, marginRight }
										: { color, marginRight }
								}
							>
								{val}
							</div>
						</Table.Summary.Cell>
					)
				})}
			</Table.Summary.Row>
		</Table.Summary>
	)
}

// 导出价格清单列表
export const exportFlie = (selectedRows: any[], todoTask: todoTaskType, dict: Record<string, any>, detail: { priceCode: string }) => {
	const TableHead: Record<string, string> = {
		z: '序号',
		a: '商品型号',
		b: '商品编码',
		c: '评审单号',
		d: '机组型号',
		e: '设备编号',
		f: '单位',
		g: '是否标品',
		h: '询价单号',
		i: '申请数量',
	}
	todoTask.visibleFieldTags?.includes('purchasePrice') ? TableHead.j = '采购价(元)' : null;
	todoTask.visibleFieldTags?.includes('applicationUnitPrice') ? TableHead.k = '申请单价(元)' : null;
	todoTask.visibleFieldTags?.includes('adjustPrice') ? TableHead.l = '调整单价(元)' : null;
	const lists: Record<string, string | number>[] = []
	selectedRows?.map((i, index: number) => {
		const list: Record<string, string | number> = {
			z: index + 1,
			a: i.commodityModel ?? '',
			b: i.commodityCode ?? '',
			c: i.reviewNum ?? '',
			d: i.unitModel ?? '',
			e: i.deviceNum ?? '',
			f: i.unit ?? '',
			g: i.attribute ? dict?.commodity_attribute[i.attribute] : '',
			h: i.consultCode ?? '',
			i: i.applicationQuantity,
		}
		todoTask.visibleFieldTags?.includes('purchasePrice') ? list.j = i.purchasePrice : null;
		todoTask.visibleFieldTags?.includes('applicationUnitPrice') ? list.k = i.applicationUnitPrice : null;
		todoTask.visibleFieldTags?.includes('adjustPrice') ? list.l = i.adjustPrice : null;
		lists.push(list)
	})
	const href = [
		TableHead,
		...lists
	].map((obj: Record<string, string | number>) => {
		// 表头->整表
		return Object.values(obj).join('\t') // tab键
	}).join('\n') // 换行
	const a = document.createElement('a') // 创建a标签
	a.href = URL.createObjectURL(new Blob([href])) // 生成文件流
	a.setAttribute('download', `【${detail.priceCode}】【二类商品】价格申请单-导出采购价-${dayjs().format('YYYY-MM-DD-HHmm')}.xlsx`) // 文件名
	document.body.appendChild(a) // 挂载
	a.click()
	a.remove()
	return new Promise<void>(resolve => {
		resolve()
	})
}