import React, { useRef, useMemo, useState } from '@shared/deps/react'
import { Space, Tooltip, Button, message, Modal } from '@shared/deps/antd'
import { ExclamationCircleFilled, CloseCircleFilled } from '@ant-design/icons'
import dayjs from '@shared/deps/dayjs'
import { useSetState } from '@shared/deps/ahooks'
import { downloadFileFromStream, downloadFileFromUrl, getBtnJurisdiction, getDictInfo, toPrice } from '@/utils/common'
import type { ColumnsType } from '@shared/deps/antd'
import { useLocation, useNavigate } from 'react-router-dom'
import {
	deliveryInfoPage,
	secondCategoryPageList,
	downloadDeliveryLetterToZip,
	downloadDeliveryLetter,
	pushSccData
} from '@/api/order-mangement/delivery'
import OverLine from '@/components/overLine'
import { STRUCTURE } from '@/utils/dict.handler'
import { isNumber } from '@shared/deps/lodash'
import { DELIVERY_PERMISSION_URL, ORDER_PERMISSION_URL } from './components/const'
import Progress from '@/views/approval/components/progress'
import TableRender, { TableRefProps } from '@/components/table-render'
import { cancelApplyStatusColor, refundStatusColor } from '../cancel-delivery/config'
import AuthWrapper from '@/components/auth-wrapper'
import detail from './cancel-approve'
interface DataType {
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
	sccPushStatus?: number // 推送SCC状态
}
let dict = await getDictInfo(
	'order_delivery_status,order_delivery_info_type,order_delivery_method,order_type,order_delivery_type,order_delivery_refund_supplement_status,order_delivery_cancel_refund_status,order_delivery_cancel_apply_status,order_delivery_cancel_status,order_delivery_receipt_file_status,order_billing_status',
	false,
	STRUCTURE.OBJECT_MAP
)

// 发货单状态颜色
export const orederStatusColor = (status: number | string) => {
	const obj: { [key: number | string]: string } = {
		17: '#45af2e', //已完成
		22: '#F3B617', // 审批中
		23: '#f03c3c', //已驳回
		24: '#F1761C', // 已通过
		77: '#503FA6', // 待付款
		80: '#503fa6', // 待发货
		81: '#f3b617', // 部分发货
		82: '#f1761c', // 已发货
		83: '#f3b617', // 部分签收
		84: '#B0AEB9', // 已取消
		121: '#F3B617', //部分付款
		122: '#F1761C', // 已付款
		123: '#503FA6', // 待审批
		163: '#B0AEB9' // 取消处理中
	}
	return obj[status]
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

// 收货函状态
export const receiptFileStatusColor: Record<number, string> = {
	1: '#F3B617', // 待上传
	2: '#503FA6', // 审批中
	3: '#F03C3C', // 被驳回
	4: '#45AF2E' // 已确认
}

export default function index(props: { listType?: 'secondDelivery' }) {
	const { listType } = props
	const endListType = useMemo(() => {
		return listType === 'secondDelivery' ? listType : 'normalDelivery'
	}, [listType])
	const isSecondDelivery = useMemo(() => {
		return endListType === 'secondDelivery'
	}, [endListType])
	const formHeader = useRef<TableRefProps>(null)
	const navigate: any = useNavigate()
	const ActionListRoute: Record<string, { key: string; link: string }> = {
		查看: {
			key: 'look',
			link: `${DELIVERY_PERMISSION_URL?.[endListType]}/look`
		},
		审批: {
			key: 'approve',
			link: '/order-management/delivery/approve'
		},
		审批进度: {
			key: 'progress',
			link: ''
		},
		取消审批单: {
			key: 'cancel-approve',
			link: '/order-management/delivery/cancel-approve'
		},
		下载发货函: {
			key: 'download-receipt',
			link: ''
		},
		推送到SCC: {
			key: 'push-scc',
			link: ''
		}
	}
	const [processValue, setProcessValue] = useSetState({
		open: false,
		status: 0,
		processInstanceId: ''
	})
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<DataType[]>([])

	const handleBatchDownload = async () => {
		if (selectedRows.length <= 1) {
			message.warning('请至少选择两个发货单进行批量下载')
			return
		}
		if (selectedRows.length > 20) {
			message.warning('单次最大可选择20个发货单进行批量下载')
			return
		}
		const allHaveBilling = selectedRows.every(row => row?.billingStatus ? dict?.order_billing_status?.[row?.billingStatus] === '已开单' : false)
		if (!allHaveBilling) {
			message.warning('仅当选择的发货单全部是处于 已开单时展现')
			return
		}

		try {
			const ids = selectedRows.map(row => {
				return row.id
			})
			const res = await downloadDeliveryLetterToZip(ids)

			const link = document.createElement('a')
			link.href = URL.createObjectURL(res.data)
			link.download = `发货函_${dayjs().format('YYYYMMDDHHmmss')}.zip`
			link.click()
		} catch (error) {
			console.error(error)
			message.error('下载失败')
		}
	}

	const handleDownloadDeliveryLetter = async (record: any) => {
		try {
			let { data, headers } = await downloadDeliveryLetter(record.id)

			downloadFileFromStream(
				data,
				headers?.['content-disposition']
					? decodeURIComponent(headers['content-disposition'].split('=')[1])
					: `发货函${dayjs().format('YYYYMMDDHHmmss')}.xls`
			)
		} catch (error) {
			console.error(error)
			message.error('下载失败')
		}
	}

	const handlePushScc = (record: any) => {
		Modal.confirm({
			title: '请确认是否推送到SCC采购系统',
			icon: <ExclamationCircleFilled style={{ color: '#faad14' }} />,
			content: <span style={{ color: '#ff4d4f' }}>发货单开单数据将推送到SCC，请确认操作</span>,
			okText: '继续',
			cancelText: '取消',
			onOk: async () => {
				try {
					const res = await pushSccData(record.id)
					if (res?.code === '00000') {
						message.success('推送成功')
						formHeader.current?.tableInit()
					} else {
						Modal.confirm({
							title: '推送失败',
							icon: <CloseCircleFilled style={{ color: '#ff4d4f' }} />,
							content: <span style={{ color: '#8c8c8c' }}>{res?.msg || '这里展现的是来自SCC接口返回的错误信息'}</span>,
							okText: '继续',
							cancelText: '取消',
							okButtonProps: { type: 'primary' }
						})
					}
				} catch (error: any) {
					Modal.confirm({
						title: '推送失败',
						icon: <CloseCircleFilled style={{ color: '#ff4d4f' }} />,
						content: <span style={{ color: '#8c8c8c' }}>{error?.msg || '这里展现的是来自SCC接口返回的错误信息'}</span>,
						okText: '继续',
						cancelText: '取消',
						okButtonProps: { type: 'primary' }
					})
				}
			}
		})
	}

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
			render: (record: {
				statusActionList: string[]
				id: number
				code: string
				processInstanceId: string
				deliveryStatus: number
				cancelProcessInstanceId?: string
				todoTasks: {
					processInstanceId: string
				}[]
				billingStatus?: number
				sccPushStatus?: number
				orderInfoDTOList?: any[]
			}) => {
				const isHaveBilling = record?.billingStatus ? dict?.order_billing_status?.[record?.billingStatus] === '已开单' ? true : false : false // 是否开单来判断是否有下载发货函
				const isSpecialTool = record?.orderInfoDTOList?.[0]?.orderType  === 5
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
															navigate(`/admin${ActionListRoute?.[i]?.link}`, {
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
														case '推送到SCC':
															handlePushScc(record)
															break
														default:
															navigate(`/admin${ActionListRoute?.[i]?.link}`, {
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
																		billingStatus: record?.billingStatus,
																		orderType: record?.orderInfoDTOList?.[0]?.orderType
																}
															})
													}
													// i === '审批进度'
													// 	? setProcessValue({
													// 			open: true,
													// 			status: record?.deliveryStatus === 123 ? 0 : 1,
													// 			processInstanceId: record?.processInstanceId
													// 			// processInstanceId: record?.todoTasks?.[0]?.processInstanceId
													// 	  })
													// 	: navigate(`/admin${ActionListRoute?.[i]?.link}`, {
													// 			state: {
													// 				id: record.id,
													// 				// id: 422,
													// 				processInstanceId:
													// 					record?.todoTasks?.[0]?.processInstanceId,
													// 				path: `${DELIVERY_PERMISSION_URL?.[endListType]}`,
													// 				...(i === '审批'
													// 					? {
													// 							businessKey: record.id,
													// 							processKey:
													// 								'order_delivery_info_commercial_receive'
													// 					  }
													// 					: {})
													// 			}
													// 	  })
												}}
											>
												{i}
											</a>
										}
									</span>
								)
						)}
						{/* <a onClick={() => {
						navigate(`/admin${ActionListRoute?.['审批']?.link}`, {
							state: {
								id: record.id,
								processInstanceId: record.processInstanceId,
								businessKey: record.id,
								processKey:
									'order_delivery_info_commercial_receive'
							}
						})
					}}>审批</a> */}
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
							navigate(`/admin${DELIVERY_PERMISSION_URL?.[endListType]}/look`, {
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
															`/admin${ORDER_PERMISSION_URL?.[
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
													`/admin${ORDER_PERMISSION_URL?.[listType ? listType : 'normalDelivery']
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
		// {
		// 	title: '退款状态',
		// 	dataIndex: 'refundStatus',
		// 	render: (value, record) =>
		// 		value ? (
		// 			<div
		// 				style={{
		// 					display: 'flex',
		// 					flexDirection: 'column',
		// 					alignItems: 'center',
		// 					justifyContent: 'center'
		// 				}}
		// 			>
		// 				<span style={{ color: refundStatusColor?.[value], fontWeight: '600' }}>
		// 					{dict?.order_delivery_cancel_refund_status?.[value]}
		// 				</span>
		// 			</div>
		// 		) : (
		// 			'--'
		// 		)
		// },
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
		...(isSecondDelivery ? [{
			title: '是否已开单',
			width: 120,
			dataIndex: 'billingStatus',
			render: (val: any) => {
				return val ? dict?.order_billing_status?.[val] === '已开单' ? '是' : '否' : '否'
			}
		}] : []),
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
		},
		sccPushStatus: {
			type: 'number',
			title: 'SCC推送状态',
			widget: 'select',
			placeholder: '请选择推送状态',
			props: {
				allowClear: true,
				options: [
					{ label: '已推送', value: 1 },
					{ label: '未推送', value: 0 }
				]
			}
		}
	}
	const isNotShowList = ['发货单类型', '订单类型', '配送类型', '销售单号']

	const onRequest = (values: Partial<any>) => {
		return new Promise<{ records: Partial<DataType>[]; total: number }>((resolve, reject) => {
			const { plannedDeliveryTime, ...rest } = values
			const params = {
				...rest,
				plannedDeliveryTimeStart: plannedDeliveryTime?.length
					? new Date(plannedDeliveryTime[0] + ' 00:00:00').getTime()
					: null,
				plannedDeliveryTimeEnd: plannedDeliveryTime?.length
					? new Date(plannedDeliveryTime[1] + ' 23:59:59').getTime()
					: null,
				plannedDeliveryTime: null
			}
			if (isSecondDelivery) {
				secondCategoryPageList(params)
					.then(({ data }) => {
						resolve(data)
					})
					.catch(reject)
			} else {
				deliveryInfoPage(params)
					.then(({ data }) => {
						resolve(data)
					})
					.catch(reject)
			}
		})
	}

	return (
		<>
			<TableRender
				ref={formHeader}
				query={{ properties: formdata }}
				columns={
					isSecondDelivery
						? columnsList.filter(item => !(item.title && isNotShowList.includes(String(item.title))))
						: columnsList
				}
				scroll={{ x: 2000 }}
				onRequest={onRequest}
				rowSelection={
					isSecondDelivery
						? {
							selectedRowKeys,
							onChange: (keys: React.Key[], rows: DataType[]) => {
								setSelectedRowKeys(keys)
								setSelectedRows(rows)
							},
							getCheckboxProps: (record: DataType) => ({
								disabled: record?.billingStatus ? dict?.order_billing_status?.[record?.billingStatus] !== '已开单' : true
							})
						}
						: undefined
				}
				actions={
					isSecondDelivery &&
					selectedRows?.length > 1 && (
						<AuthWrapper
							permissionId={`${DELIVERY_PERMISSION_URL?.[endListType]}/${ActionListRoute['下载发货函']?.key}`}
						>
							<Button type="primary" onClick={handleBatchDownload}>
								批量下载发货函
							</Button>
						</AuthWrapper>
					)
				}
			/>
			<Progress
				open={processValue?.open}
				// status={processValue?.status}
				processInstanceId={processValue?.processInstanceId}
				onClose={() =>
					setProcessValue({
						open: false
					})
				}
			/>
		</>
	)
}
