import { getBtnJurisdiction, toPrice } from '@/utils/common'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { getDictInfo, STRUCTURE } from '@/utils/dict.handler'
import { ColumnsType, Space, Tooltip } from '@shared/deps/antd'
import { DELIVERY_PERMISSION_URL, ORDER_PERMISSION_URL } from './components/const'
import { SetState } from '@shared/deps/ahooks'
import { cancelApplyStatusColor } from '../cancel-delivery/config'
import { orederStatusColor, receiptFileStatusColor } from '.'
import { isNumber } from '@shared/deps/lodash'
import dayjs from '@shared/deps/dayjs'
let dict = await getDictInfo(
	'order_delivery_status,order_delivery_info_type,order_delivery_method,order_type,order_delivery_type,order_delivery_refund_supplement_status,order_delivery_cancel_refund_status,order_delivery_cancel_apply_status,order_delivery_cancel_status,order_delivery_receipt_file_status,order_billing_status',
	false,
	STRUCTURE.OBJECT_MAP
)
export interface DataType {
	isLastPayNode: boolean
	orderInfoDTOList: any
	id: number
	code: string
	customerName: string
	createdName: string
	createdTime: number
	plannedDeliveryTime: number
	hasPriceVisible: boolean
	deliveryInfoType: number
	isNotNeedToPay: boolean
	cancelProcessInstanceId?: string
	isHaveErpOrder?: number // 是否已开单 1:是 0:否
	// isBilled?: boolean
	billingStatus?: number
	statusActionList: string[]
	processInstanceId: string
	deliveryStatus: number
	todoTasks: {
		processInstanceId: string
	}[]
}
// 退补状态颜色
const deliveryRefundSupplementStatusCode: Record<string, string> = {
	1: '#B0AEB9', //无需退补
	2: '#503FA6', // 待产生退补
	3: '#F03C3C', // 待补款
	4: '#F03C3C', // 待退款
	5: '#45AF2E', // 已补款
	6: '#45AF2E' // 已退款
}
const getColumns = ({
	endListType,
	setProcessValue,
	navigate,
	listType,
	handleDownloadDeliveryLetter,
	isSecondDelivery,
	ActionListRoute,
	uploadFactorySendFile,
	importSendData,
	handlePushScc
}: {
	endListType: 'secondDelivery' | 'normalDelivery'
	navigate: any
	listType: 'secondDelivery' | undefined
	handleDownloadDeliveryLetter: (record: DataType) => void
	uploadFactorySendFile: (record: DataType) => void
	importSendData: (record: DataType) => void
	handlePushScc: (record: DataType) => void
	setProcessValue: SetState<{
		open: boolean
		status: number
		processInstanceId: string
	}>
	isSecondDelivery: boolean
	ActionListRoute: Record<
		string,
		{
			key: string
			link: string
		}
	>
}) => {
	const columnsList: ColumnsType<DataType> = [
		{
			title: '序号',
			width: 70,
			dataIndex: 'id',
			align: 'center',
			render: (text: string, record: object, index: number) => <span>{index + 1}</span>
		},
		{
			title: '操作',
			width: 180,
			render: record => {
				const isHaveBilling = record?.billingStatus
					? dict?.order_billing_status?.[record?.billingStatus] === '已开单'
						? true
						: false
					: false // 是否开单来判断是否有下载发货函
				const isSpecialTool = record?.orderInfoDTOList?.[0]?.orderType === 5
				const actionList = [...(record.statusActionList ?? [])]
				if (isHaveBilling) {
					actionList.push('下载发货函')
				}
				if (isSpecialTool && isHaveBilling && record?.sccPushStatus !== 1) {
					actionList.push('推送到SCC')
				}
				return (
					<Space>
						{actionList?.map(
							(i, index) =>
								getBtnJurisdiction(
									`${DELIVERY_PERMISSION_URL?.[endListType]}/${ActionListRoute?.[i]?.key}`
								) && (
									<span key={index}>
										{
											<a
												onClick={() => {
													switch (i) {
														case '审批进度':
															setProcessValue({
																open: true,
																status: record?.deliveryStatus === 123 ? 0 : 1,
																processInstanceId: record?.processInstanceId
																// processInstanceId: record?.todoTasks?.[0]?.processInstanceId
															})
															break
														case '取消审批单':
															navigate(`${ADMIN_BASE_PATH}${ActionListRoute?.[i]?.link}`, {
																state: {
																	deliveryId: record.id,
																	processInstanceId: record?.cancelProcessInstanceId,
																	path: `${DELIVERY_PERMISSION_URL?.[endListType]}`
																}
															})
															break
														case '下载发货函':
															handleDownloadDeliveryLetter(record)
															break
														case '上传厂家发货函':
															uploadFactorySendFile(record)
															break
														case '导入发运信息':
															importSendData(record)
															break
														case '推送到SCC':
															handlePushScc(record)
															break
														default:
															navigate(`${ADMIN_BASE_PATH}${ActionListRoute?.[i]?.link}`, {
																state: {
																	id: record.id,
																	// id: 422,
																	processInstanceId:
																		record?.todoTasks?.[0]?.processInstanceId,
																	path: `${DELIVERY_PERMISSION_URL?.[endListType]}`,
																	...(i === '审批'
																		? {
																				businessKey: record.id,
																				processKey:
																					'order_delivery_info_commercial_receive'
																		  }
																		: {}),
																		orderType: record?.orderInfoDTOList?.[0]?.orderType,
																		billingStatus: record?.billingStatus
																}
															})
													}
												}}
											>
												{i}
											</a>
										}
									</span>
								)
						)}
					</Space>
				)
			}
		},
		{
			width: 160,
			title: '发货单号',
			dataIndex: 'code',
			render: (val, record) => (
				<a
					style={{ color: '#333333' }}
					onClick={() => {
						if (getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/look`)) {
							navigate(`${ADMIN_BASE_PATH}${DELIVERY_PERMISSION_URL?.[endListType]}/look`, {
								state: { id: record.id, path: `${DELIVERY_PERMISSION_URL?.[endListType]}` }
							})
						}
					}}
				>
					{val}
				</a>
			)
		},
		{
			width: 160,
			title: '订单号',
			dataIndex: 'orderCode',
			render: (val, record) => (
				<Tooltip
					color="#fff"
					title={
						<div style={{ width: '150px' }}>
							{record?.orderInfoDTOList?.length
								? record?.orderInfoDTOList.map((v: { code: number; id: number }, index: number) => {
										return (
											<div key={v.id}>
												<span
													onClick={() => {
														if (
															getBtnJurisdiction(
																ORDER_PERMISSION_URL?.[
																	listType ? listType : 'normalDelivery'
																]
															)
														) {
															navigate(
																`${ADMIN_BASE_PATH}${
																	ORDER_PERMISSION_URL?.[
																		listType ? listType : 'normalDelivery'
																	]
																}`,
																{
																	state: {
																		id: v.id,
																		businessKey: v.id,
																		path: `${DELIVERY_PERMISSION_URL?.[endListType]}`
																	}
																}
															)
														}
													}}
													style={{ color: '#333', cursor: 'pointer' }}
												>
													{v.code}
												</span>
											</div>
										)
								  })
								: '--'}
						</div>
					}
				>
					{record?.orderInfoDTOList?.length ? (
						<div
							style={{
								overflow: 'hidden',
								textOverflow: 'ellipsis',
								whiteSpace: 'nowrap',
								WebkitLineClamp: '1',
								width: '150px'
							}}
						>
							{record?.orderInfoDTOList.map((v: { code: number; id: number }, index: number) => {
								return (
									<span
										key={index}
										onClick={() => {
											if (
												getBtnJurisdiction(
													ORDER_PERMISSION_URL?.[listType ? listType : 'normalDelivery']
												)
											) {
												navigate(
													`${ADMIN_BASE_PATH}${
														ORDER_PERMISSION_URL?.[listType ? listType : 'normalDelivery']
													}`,
													{
														state: {
															id: v.id,
															businessKey: v.id,
															path: `${DELIVERY_PERMISSION_URL?.[endListType]}`
														}
													}
												)
											}
										}}
										style={{ cursor: 'pointer' }}
									>
										{v.code}
										<i>{record.orderInfoDTOList[index + 1] ? '，' : ''}</i>
									</span>
								)
							})}
						</div>
					) : (
						'--'
					)}
				</Tooltip>
			)
		},
		{
			title: '订单类型',
			width: 120,
			dataIndex: 'orderInfoDTOList',
			render: value => (value?.[0]?.orderType ? dict?.order_type?.[value?.[0]?.orderType] : '--')
		},
		{
            title: 'SCC推送状态',
            width: 120,
            dataIndex: 'sccPushStatus',
            render: (value, record) => {
                const isSpecialTool = record?.orderInfoDTOList?.[0]?.orderType === 5
                if (!isSpecialTool) return '--'
                return value === 1 ? '已推送' : '未推送'
            }
        },
		{
			title: '取消状态',
			dataIndex: 'cancelStatus',
			render: (value, record) => {
				return value ? (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							justifyContent: 'center'
						}}
					>
						<span style={{ color: cancelApplyStatusColor?.[value], fontWeight: '600' }}>
							{dict?.order_delivery_cancel_status?.[value]}
						</span>
					</div>
				) : (
					'--'
				)
			}
		},
		{
			title: '收货函状态',
			dataIndex: 'receiptFileStatus',
			render: (value, record) =>
				value ? (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							justifyContent: 'center'
						}}
					>
						<span style={{ color: receiptFileStatusColor?.[value], fontWeight: '600' }}>
							{dict?.order_delivery_receipt_file_status?.[value]}
						</span>
					</div>
				) : (
					'--'
				)
		},
		...(isSecondDelivery
			? [
					{
						title: '是否已开单',
						width: 120,
						dataIndex: 'billingStatus',
						render: (val: any) => {
							return val ? (dict?.order_billing_status?.[val] === '已开单' ? '是' : '否') : '否'
						}
					}
			  ]
			: []),
		{
			width: 120,
			title: '发货单状态',
			dataIndex: 'deliveryStatus',
			render: val => (
				<span style={{ color: orederStatusColor(Number(val)), fontWeight: 'bold' }}>
					{dict.order_delivery_status[val]}
				</span>
			)
		},
		{
			width: 120,
			title: '退补状态',
			dataIndex: 'deliveryRefundSupplementStatus',
			render: val => (
				<span style={{ color: deliveryRefundSupplementStatusCode?.[Number(val ?? '')], fontWeight: 'bold' }}>
					{dict?.order_delivery_refund_supplement_status?.[val ?? '']}
				</span>
			)
		},
		{
			width: 120,
			title: '配送类型',
			dataIndex: 'deliveryType',
			render: val => {
				// const showList: Record<number, string> = {
				// 	1: 'XK',	// 小库
				// 	2: 'GD',	// 工地
				// 	3: 'ZT',	// 自提
				// 	4: 'DK',	// 外仓
				// 	6: 'WT',	// 外仓提货
				// }
				// return showList?.[Number(val)]
				/* 24.12.18 产品说原型写错了，直接用字典 */
				return dict.order_delivery_type[val]
			}
		},
		{
			width: 120,
			title: '发货单类型',
			dataIndex: 'deliveryInfoType',
			render: val => dict.order_delivery_info_type[val]
		},
		{
			width: 120,
			title: '商品金额(元)',
			dataIndex: 'totalAmount',
			align: 'right',
			render: (text: number, record: DataType) => {
				const num = record.hasPriceVisible ? (isNumber(text) ? toPrice(text) : '￥--.--') : '￥--.--'
				const config: Record<string, boolean> = {
					1: record.deliveryInfoType === 1,
					2: record.deliveryInfoType === 2,
					3: record.deliveryInfoType === 3
				}
				const values: Record<string, string> = {
					1: num,
					2: record.isNotNeedToPay === true ? '--' : num,
					3: num
				}
				return Object.keys(config)
					.map(key => config[key] && values[key])
					.find(e => e)
			}
		},
		{
			width: 120,
			title: '实付金额(元)',
			dataIndex: 'actualPaymentAmount',
			align: 'right',
			render: (text, record) => (text && record?.hasPriceVisible ? toPrice(Number(text)) : '￥--.--')
		},
		{
			width: 180,
			title: '计划发货时间',
			dataIndex: 'plannedDeliveryTime',
			render: (_: any, record: DataType) => dayjs(record.plannedDeliveryTime).format('YYYY-MM-DD HH:mm:ss'),
			sorter: (a, b) => {
				const aTime = +new Date(a.plannedDeliveryTime)
				const bTime = +new Date(b.plannedDeliveryTime)
				return aTime - bTime
			}
		},
		{
			width: 180,
			title: '销售单号',
			dataIndex: 'saleCodeList',
			render: (text, record: DataType) => (text?.length > 0 ? text.join(', ') : '/')
		},
		{
			width: 220,
			title: '客户名称',
			dataIndex: 'customerName',
			render: (text: string, record: DataType) => (text ? text : '--')
		},
		{
			width: 120,
			title: '创建人',
			dataIndex: 'createdName',
			render: (text: string, record: DataType) => (text ? text : '--')
		},
		{
			width: 180,
			title: '创建时间',
			dataIndex: 'createdTime',
			render: (_: any, record: DataType) => dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss'),
			sorter: (a, b) => {
				const aTime = +new Date(a.createdTime)
				const bTime = +new Date(b.createdTime)
				return aTime - bTime
			}
		}
	]
	return columnsList
}
const getSchema = (isSecondDelivery: boolean) => {
	const formdata = {
		deliveryStatusList: {
			// hidden: key !== '1',
			type: 'string',
			title: '发货单状态',
			widget: 'select',
			placeholder: '请选择发货单状态',
			props: {
				mode: 'multiple',
				allowClear: true,
				options: dict.map.order_delivery_status?.filter((i: any) =>
					['77', '123', '22', '23', '80', '81', '82', '83', '17', '84', '163'].includes(i.value)
				),
				optionFilterProp: 'label'
			}
		},
		codeLike: {
			type: 'string',
			title: '发货单编号',
			placeholder: '请输入发货单编号',
			max: 15
		},
		deliveryInfoType: {
			hidden: isSecondDelivery,
			type: 'string',
			title: '发货单类型',
			widget: 'select',
			placeholder: '请选择发货单类型',
			props: {
				// mode: 'multiple',
				allowClear: true,
				options: dict.map.order_delivery_info_type,
				optionFilterProp: 'label'
			}
		},
		orderCodeLike: {
			type: 'string',
			title: '订单编号',
			placeholder: '请输入订单编号',
			max: 15
		},
		isBilled: {
			hidden: !isSecondDelivery,
			type: 'string',
			title: '是否已开单',
			widget: 'select',
			placeholder: '请选择',
			props: {
				allowClear: true,
				options: [
					{ label: '是', value: true },
					{ label: '否', value: false }
				]
			}
		},
		customerNameLike: {
			type: 'string',
			title: '客户名称',
			placeholder: '请输入客户名称'
		},
		orderType: {
			hidden: isSecondDelivery,
			type: 'string',
			title: '订单类型',
			widget: 'select',
			placeholder: '请选择订单类型',
			props: {
				// mode: 'multiple',
				allowClear: true,
				// 隐藏二类订单选项
				options: dict?.map?.order_type?.filter((i: { value: string }) => i.value !== '4'),
				optionFilterProp: 'label'
			}
		},
		plannedDeliveryTime: {
			type: 'array',
			title: '计划发货时间',
			widget: 'dateRange'
		},
		saleCodeAllLike: {
			hidden: isSecondDelivery,
			type: 'string',
			title: '销售单号',
			placeholder: '请输入销售单号',
			rules: [
				{
					validator: (_: object, value: string) => {
						if (value && !/^[\d]/.test(value)) {
							throw new Error('请输入数字')
						} else {
							return true
						}
					}
				}
			]
		},
		deliveryType: {
			hidden: isSecondDelivery,
			type: 'string',
			title: '配送类型',
			placeholder: '请选择配送类型',
			props: {
				allowClear: true,
				options: dict?.map?.order_delivery_type
			}
		},
		refundSupplementStatusList: {
			type: 'string',
			title: '退补状态',
			widget: 'select',
			placeholder: '请选择退补状态',
			props: {
				allowClear: true,
				mode: 'multiple',
				maxTagCount: 1,
				options: dict?.map?.order_delivery_refund_supplement_status
			}
		}
	}
	return formdata
}

export { getColumns, getSchema }
