import { ReactNode } from '@shared/deps/react'
import { Row, Col, Input, Space, Typography, Form, Popover, Tag, Spin, Tooltip, message } from '@shared/deps/antd'
import modules from './index.module.scss'
import { DownloadOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import FormRender, { Schema } from '@/components/form-render'
import {
	downloadFileFromUrl,
	showFileStringByLength,
	formatTime,
	toPrice,
	downLoadFileFromID,
	showStringByLength,
	showStringAndTitleByLength
} from '@/utils/common'
import { customizeDownloadByFileIds, downloadOrderLinkOpptyFile } from '@/api/order-management/order/order-detail'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { getBtnJurisdiction } from '@/utils/common'
import { listConsultApproval } from '@/api/order-management/order/approve'
import FileShow from '@/components/file-show'
import { PARTICIPATIONMODEMAP } from '@shared/src/views/consult/consult-order/futures/config'

type File = {
	classification: number
	ossUrl: string
	name: string
}
export type Permission = {
	editableFieldTags: string[]
	uneditableFieldTags: string[]
	visibleFieldTags: string[]
}
export type Item = {
	label: string
	value: string
}
export type FormDatasColumns = {
	label: string
	value: string
	span?: number
	render?: (value: any, state: { [key: string]: ReactNode }) => ReactNode
	click?: Function
	hidden?: boolean
}[]
const FormDatas = ({ columns, datas }: { columns: FormDatasColumns; datas?: Record<string, ReactNode> }) => {
	return (
		<div className={modules.approve}>
			<Row className="form-content">
				{datas &&
					columns
						.filter(e => (e.render ? e.render(datas?.[e.value], datas) : datas?.[e.value] && !e.hidden))
						.map(({ label, value, span, render, click }, index) => {
							return (
								<Col className="form-item" xl={span || 12} xxl={span || 8} key={index}>
									<span className="item-label">{label}</span>

									<div className="item-value" onClick={() => click && click()}>
										{datas && (render ? render(datas[value], datas) : datas[value])}
									</div>
								</Col>
							)
						})}
			</Row>
		</div>
	)
}
const baseColumns: FormDatasColumns = [
	{ value: 'createdName', label: '下单用户：' },
	{ value: 'customerName', label: '客户名称：' },
	{
		value: 'plannedDeliveryTime',
		label: '计划发货时间：',
		render: (value: string) => {
			return formatTime(new Date(value), 'yyyy-MM-dd')
		}
	}
]
const getInvoiceColumns = (dict: { [key: string]: any }) => {
	const invoiceColumns: FormDatasColumns = [
		{
			value: 'invoiceType',
			label: '发票类型：',
			span: 8,
			render: (value: number) => {
				return <span>{value ? dict?.finance_invoice_type[value] : ''}</span>
			}
		},
		{
			value: 'invoiceTitle',
			label: '发票抬头：',
			span: 8,
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{ value: 'taxpayerCode', label: '纳税人识别号：', span: 8 },
		{ value: 'ticketCollector', label: '收票人：', span: 8 },
		{ value: 'contactPhone', label: '联系电话：', span: 8 },
		{ value: 'invoiceEmail', label: '收票邮箱：', span: 8 },
		{
			value: 'orderInvoiceAddress',
			label: '收票地址：',
			span: 24,
			render: (value: string, record: any) => {
				return (
					<>
						{record?.provinceName}
						{record?.cityName}
						{record?.areaName}
						{record?.detailAddress}
					</>
				)
			}
		}
	]
	return invoiceColumns
}

export const getShowByValue = (value: string, fileType: string, orderId: number) => {
	return value ? (
		<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
			{showFileStringByLength(value, 12)}
			<span
				style={{ marginLeft: ' 6px', color: '#503fa6' }}
				onClick={() =>
					downLoadFileFromID({ fileName: value, fileType, orderId }, value, downloadOrderLinkOpptyFile)
				}
			>
				<DownloadOutlined />
			</span>
		</span>
	) : (
		'/'
	)
}
const getFileByUrl = (arr: File[]) => {
	if (arr?.length === 0) return null
	return (
		<>
			{arr.map(i => {
				return (
					<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
						{showFileStringByLength(i.name, 12)}
						<span
							style={{ marginLeft: ' 6px', color: '#503fa6' }}
							onClick={() => downloadFileFromUrl(i.ossUrl, i.name)}
						>
							<DownloadOutlined />
						</span>
					</span>
				)
			})}
		</>
	)
}
const contractColumns = [
	{
		value: 'fileList',
		label: '报告内容特殊要求：',
		span: 8,
		render: (value: File[]) => getFileByUrl(value)
	},
	{
		value: 'contractNo',
		label: '合同编号：',
		span: 8,
		render: (text: string) => {
			if (!text) return null
			return <span>{showStringByLength(text, 12)}</span>
		}
	},
	{
		value: 'primaryAccountCode',
		label: '业务伙伴代码：',
		span: 8,
	},
	{
		value: 'secondaryAccountCode',
		label: '二级账户代码：',
		span: 8,
	},
	{
		value: 'contractName',
		label: '合同名称：',
		span: 8,
		render: (value: string) => {
			return <span>{value}</span>
		}
	},
	{
		value: 'partyAName',
		label: '合同甲方：',
		span: 8
	},
	{
		value: 'partyBName',
		label: '合同乙方：',
		span: 8
	},
	{
		value: 'partyCName',
		label: '合同丙方：',
		span: 8
	},
	{
		value: 'partyDName',
		label: '合同丁方：',
		span: 8
	},
	{
		value: 'partyEName',
		label: '合同戌方：',
		span: 8
	},
	{
		value: 'partyList',
		label: '其他合同签约方：',
		span: 8,
		render: (text: string) => {
			if (text == null) return null
			return <span>{showStringByLength(text, 12)}</span>
		}
	}
]
const relateColumns = (
	oppData: any,
	orderId: number,
	orderType: number,
	isSecondOrder: boolean,
	isApprove: boolean,
	getPrintFile: () => void,
	permission?: Permission,
	uploadDom?: () => JSX.Element
) => [
	{
		value: 'opptyInfoName',
		label: '关联商机：',
		span: 8,
		render: (text: string) => <>{showStringByLength(text, 12)}</>
	},
	{
		value: 'projectCode',
		label: '项目编号：',
		span: 8,
		render: (value: string) => {
			return <span>{value}</span>
		}
	},
	{
		value: 'projectName',
		label: '项目名称：',
		span: 8,
		render: (value: string) => value ?? void 0
	},
	{
		value: 'participationMode',
		label: '总部参与方式：',
		span: 8,
		render: (value: number) => (value ? PARTICIPATIONMODEMAP?.[value]?.label : void 0)
	},
	{
		value: 'executiveSubjectName',
		label: '执行单位：',
		span: 8,
		render: (value: string) => value ?? void 0
	},
	{
		value: 'executiveSubjectContactName',
		label: '执行单位联系人：',
		span: 8,
		render: (value: string) => value ?? void 0
	},
	{
		value: 'executiveSubjectContactNo',
		label: '联系人手机号：',
		span: 8,
		render: (value: string) => value ?? void 0
	},
	...(orderType !== 4
		? [
				{
					value: 'isBidding',
					label: '是否需要招投标：',
					span: 8,
					render: (value: boolean) => {
						return <span>{value ? '是' : '否'}</span>
					}
				}
		  ]
		: []),
	...(orderType == 2 || orderType == 4
		? [
				...(oppData?.isBidding && orderType == 2
					? [
							{
								value: 'biddingFile',
								label: '解读函：',
								span: 8,
								render: (value: string) => getShowByValue(value, 'bidding_file', orderId)
							}
					  ]
					: []),
				{
					value: 'nonStandardFile',
					label: '非标说明函：',
					span: 8,
					render: (value: string) => getShowByValue(value, 'non_standard_file', orderId)
				},
				...(orderType == 2
					? [
							{
								value: 'selectionReport',
								label: '选型报告：',
								span: 8,
								render: (value: string) => getShowByValue(value, 'selection_report', orderId)
							},
							{
								value: 'drawingFile',
								label: '图纸：',
								span: 8,
								render: (value: string) => getShowByValue(value, 'drawing_file', orderId)
							},
							{
								value: 'nonStandardUnscrambleFile',
								label: '非标解读函：',
								span: 8,
								render: (value: any) => {
									console.log(permission)
									if (!permission) {
										return value ? (
											<FileShow
												showNum={1}
												file={JSON.parse(value)?.map((v: { fileName: any; fileUrl: any }) => ({
													...v,
													name: v.fileName,
													src: v.fileUrl
												}))}
											></FileShow>
										) : (
											'待上传'
										)
									}
									if (permission?.editableFieldTags?.includes('nonStandardUnscrambleFile')) {
										return uploadDom?.()
									} else if (permission?.visibleFieldTags?.includes('nonStandardUnscrambleFile')) {
										return value ? (
											<FileShow
												showNum={1}
												file={JSON.parse(value)?.map((v: { fileName: any; fileUrl: any }) => ({
													...v,
													name: v.fileName,
													src: v.fileUrl
												}))}
											></FileShow>
										) : (
											'待上传'
										)
									}
								}
							}
					  ]
					: []),
				...(orderType == 4
					? [
							{
								value: 'provinceName',
								label: '项目地址：',
								span: 8,
								render: (val: any) => {
									return (
										<>
											{oppData?.provinceName}
											{oppData?.cityName}
											{oppData?.areaName}
											{oppData?.downtownName}
											{oppData?.detailAddress}
										</>
									)
								}
							}
					  ]
					: []),
				{
					value: 'isFactoryTestReport',
					label: '出厂检测报告：',
					span: 8,
					render: (value: boolean) => {
						return <span>{value ? '需要' : '不需要'}</span>
					}
				},
				...(oppData?.isFactoryTestReport
					? [
							{
								value: 'reportContentSpecialRequest',
								label: '报告内容特殊要求：',
								span: 8,
								render: (value: string) =>
									getShowByValue(value, 'report_content_special_request', orderId)
							}
					  ]
					: []),
				...(isSecondOrder
					? [
							{
								value: 'orderProxyContractFile',
								label: '订单代合同文件：',
								span: 8,
								render: (value: string) => (
									<>
										<Tooltip
											placement="topLeft"
											title={'点击查看可预览和保存成pdf文件'}
											color="#fff"
											styles={{ body: { color: '#333' } }}
										>
											<Typography.Link
												onClick={() => {
													getPrintFile && getPrintFile()
												}}
											>
												<span style={{ marginRight: ' 6px' }}>
													<QuestionCircleOutlined />
												</span>
												点击查看
											</Typography.Link>
										</Tooltip>
									</>
								)
							}
					  ]
					: []),
				...(isSecondOrder
					? [
							{
								value: 'equipmentDeliveryAddress',
								label: '设备运达地点：',
								span: 24,
								render: (value: any) => {
									return (
										<>
											{value?.provinceName}
											{value?.cityName}
											{value?.areaName}
											{value?.townName}
											{value?.detailedAddress}
										</>
									)
								}
							}
					  ]
					: [])
		  ]
		: []),
	...contractColumns,
]
const payColumns = (hasPriceVisible: boolean, isNeedPay: boolean, dict: Record<string, any>) => [
	{
		value: 'totalAmount',
		label: '订单金额(元)：',
		span: 8,
		render: (value: number | null) => {
			return <span>{!isNeedPay ? '--' : value == null ? '￥--.--' : `￥${toPrice(value)}`}</span>
		}
	},
	{
		value: 'actualPaymentAmount',
		label: '实付金额(元)：',
		span: 8,
		render: (value: number | null) => {
			return <span>{!hasPriceVisible ? '￥--.--' : value == null ? '--' : `￥${toPrice(value)}`}</span>
		}
	},
	{
		value: 'paymentRecord',
		label: '交易单号：',
		span: 24,
		render: (value: number, record: any) => {
			return record?.paymentRecord?.map((item: any, index: number) => {
				return (
					<span style={{ color: getStatusColor(item?.tradeStatus), marginRight: 30 }} key={index}>
						{item.tradeBillNo}
						<span
							style={{
								backgroundColor: getStatusColor(item?.tradeStatus),
								color: '#fff',
								fontSize: 12,
								marginLeft: 10,
								padding: '2px 8px'
							}}
						>
							{dict?.order_trade_bill_trade_status[item?.tradeStatus]}
						</span>
					</span>
				)
			})
		}
	}
]

const approveSchema: Schema = {
	type: 'object',
	column: 1,
	displayType: 'row',
	properties: {
		actionType: {
			title: '是否同意',
			type: 'string',
			widget: 'radio',
			fieldCol: 5,
			labelCol: 2,
			default: 1,
			rules: [{ required: true }],
			props: {
				options: [
					{ label: '同意', value: 1 },
					{ label: '驳回', value: 2 }
				]
			}
		},
		content: {
			title: '审批意见',
			type: 'string',
			widget: 'textArea',
			fieldCol: 15,
			labelCol: 2,
			max: 500,
			required: '{{ formData.actionType == 2 }}',
			placeholder: '请输入审批意见(500字符内)'
		}
	}
}
const getStatusColor = (status: number) => {
	// 交易账单 交易状态
	const statusType: { [key: number]: number } = {
		145: 1, //待支付
		146: 3, //支付成功
		147: 4, //支付失败
		148: 5, //交易关闭
		149: 5, //取消交易
		150: 1, //待退款
		151: 3, //退款成功
		152: 4, //退款失败
		153: 2, //冻结中
		154: 3, //冻结成功
		155: 4, //冻结失败
		156: 2, //解冻中
		157: 3, //解冻成功
		158: 4, //解冻失败
		159: 2, //支付中
		160: 2, //退款中
		161: 1, //待冻结
		162: 1, //待解冻
		164: 2 //取消中
	}
	const statusColors: { [key: number]: string } = {
		1: '#503FA6', //待
		2: '#F1761C', //中
		3: '#45AF2E', //成功
		4: '#F03C3C', //失败
		5: '#B0AEB9' //关闭 取消
	}
	return statusColors[statusType[status]]
}
export const beautySpecification = (str: string) => {
	let obj = JSON.parse(str)
	if (obj) {
		let text = obj?.map((i: { name: string; value: string }) => `${i.name}:${i.value}`).join(',')
		return text
	} else {
		return ''
	}
}

const createColumn = (item: Item, openStock: (e: any, item: Item) => void, isErp: boolean) => ({
	align: 'right',
	title: isErp ? `${item.label}ERP` : `${item.label}`,
	dataIndex: isErp ? `erp${item.value}` : item.value,
	render: (text: number | string, record: any) => (
		<Form.Item shouldUpdate>{renderContent(text, record, item, openStock, isErp)}</Form.Item>
	)
})
const renderContent = (
	text: number | string,
	record: any,
	item: Item,
	openStock: (e: any, item: Item) => void,
	isErp: boolean
) => {
	if (text === 'isLoad') {
		return <Spin spinning={true} />
	}
	if (record?.commodityCode) {
		return (
			<Typography.Link
				style={{ fontWeight: 700 }}
				onClick={() => openStock(record, isErp ? { label: `${item.label}(ERP库存)`, value: item.value } : item)}
			>
				{text}
			</Typography.Link>
		)
	}
	return <>暂无库存</>
}

const getApproveGoodsListColumns = (
	canWarehouse: boolean,
	dict: Record<string, any>,
	data: any,
	openModal: (e: any) => void,
	openWarehouse: (e: any) => void,
	openStock: (e: any, item: Item) => void,
	setDrawerConfig: any,
	visibleFieldTags: string[],
	isSecondOrder: boolean,
	isWpOrder: boolean
) => {
	const columns: any = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operation',
			width: 240,
			fixed: 'left',
			render: (text: string, record: any, index: number) => (
				<Space>
					{/* <Typography.Link style={{ marginLeft: 8 }}>关联价格单</Typography.Link> */}
					{record?.isCustomize == 1 && !isSecondOrder && (
						<Typography.Link onClick={() => openModal(record)}>定制要求</Typography.Link>
					)}
					{canWarehouse && (
						<Typography.Link onClick={() => openWarehouse(record)}>指定发货基地</Typography.Link>
					)}
				</Space>
			)
		},
		...(isWpOrder
			? [
					{
						width: 180,
						title: '工程项目名称',
						dataIndex: 'projectName'
					},
					{
						title: '工程项目商家名称',
						dataIndex: 'merchantName',
						render: (value: string) => {
							let { orderLinkOppty } = data
							return (
								<div style={{ display: 'flex', alignItems: 'center' }}>
									{orderLinkOppty?.opptyInfoId &&
										orderLinkOppty?.projectId &&
										value !== orderLinkOppty?.executiveSubjectName && (
											<Tooltip title="与项目的执行单位不一致，请仔细核对后审批">
												<span
													style={{
														marginRight: '6px',
														fontSize: '18px',
														cursor: 'pointer',
														color: 'red'
													}}
												>
													<ExclamationCircleOutlined />
												</span>
											</Tooltip>
										)}
									<div>{value ? value : '--'}</div>
								</div>
							)
						}
					}
			  ]
			: []),
		{
			width: 180,
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			title: '规格',
			dataIndex: 'commoditySpecifications',
			render: (text: string, record: any) => (
				<>
					{text ? (
						<span>{showStringAndTitleByLength(record?.displayName, 12, beautySpecification(text))}</span>
					) : (
						'--'
					)}
				</>
			)
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string) => <>{text ? text : '--'}</>
		},
		{
			width: 90,
			title: '是否标品',
			dataIndex: 'commodityAttribute',
			render: (text: number, record: any) => (
				<span
					style={{
						color: text && text == 2 ? '#F1761C' : '#503FA6',
						fontWeight: 600
					}}
				>
					{text ? dict?.commodity_attribute[text] : ''}
				</span>
			)
		},
		...(isSecondOrder
			? []
			: [
					{
						width: 100,
						title: '是否定制',
						dataIndex: 'isCustomize',
						render: (text: number, record: any) => <>{text == 1 ? '' : '非'}定制</>
					}
			  ]),
		{
			width: 100,
			align: 'right',
			title: '下单数量',
			dataIndex: 'commodityTotalQty',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			width: 110,
			title: '机外余压值',
			dataIndex: 'externalResidualPressure',
			render: (text: number, record: any) => (
				<>
					{text ? (
						<>
							{text}
							<Typography.Link>
								（有效范围{record?.externalResidualPressureMin}-{record?.externalResidualPressureMax}）
							</Typography.Link>
						</>
					) : null}
				</>
			)
		},
		...(data?.linkNodeInfo?.isDeliveryOnOrder
			? [
					...dict.map.order_warehouse_info?.flatMap((item: Item) => [
						createColumn(item, openStock, true),
						createColumn(item, openStock, false)
					])
			  ]
			: []),
		{
			width: 110,
			align: 'right',
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		//价格 价格类型
		...((visibleFieldTags.includes('commodityPrice') && isSecondOrder) || !isSecondOrder
			? [
					{
						title: '价格(元)',
						width: 180,
						align: 'right',
						dataIndex: 'commodityPrice',
						render: (text: number | null, record: any) => {
							let { refundedSupplemented, isEstimatedPrice, estimatedPriceStr } = record
							const config: Record<string, boolean> = {
								1: refundedSupplemented,
								2: isEstimatedPrice
							}
							const values: Record<string, ReactNode> = {
								1: (
									<Popover
										content={`预估价￥${
											estimatedPriceStr ? toPrice(estimatedPriceStr) : '￥--.--'
										}`}
										trigger="hover"
									>
										<Tag
											color="success"
											style={{
												borderRadius: '15px',
												border: '1px solid #45AF2E',
												cursor: 'pointer'
											}}
										>
											已退补
										</Tag>
									</Popover>
								),
								2: (
									<Tag color="error" style={{ borderRadius: '15px', border: '1px solid #f03c3c' }}>
										预估
									</Tag>
								)
							}
							return (
								<div>
									{Object.keys(config)
										.map(key => config[key] && values[key])
										.find(e => e) ?? ''}
									<span style={{ color: '#F1761C' }}>{text ? '￥' + toPrice(+text) : '--'}</span>
								</div>
							)
						}
					}
			  ]
			: []),
		{
			width: 220,
			title: '价格类型',
			align: 'right',
			dataIndex: 'commodityPriceType',
			render: (text: string, record: any) => {
				const { priceApplicationSceneType, priceApplicationCode, commodityPriceType, commodityPriceName } =
					record ?? {}
				const config: Record<string, boolean> = {
					1: !!priceApplicationSceneType,
					2: +commodityPriceType === 1,
					3: [3, 4].includes(commodityPriceType)
				}
				const values: Record<string, ReactNode> = {
					1: `${
						dict?.finance_price_application_scene_type[priceApplicationSceneType + '']
					}申请单(${priceApplicationCode})`,
					2: `${dict?.commodity_price_type[commodityPriceType + '']}`,
					3: (
						<span>
							{dict?.commodity_price_type[commodityPriceType + '']}(
							{showStringByLength(commodityPriceName, 6)})
						</span>
					)
				}
				return (
					Object.keys(config)
						.map(item => config[item] && values[item])
						.find(e => e) ?? '--'
				)
			}
		},
		...(data?.linkNodeInfo?.isDeliveryOnOrder
			? [
					{
						title: '发货基地',
						dataIndex: 'warehouseCode',
						render: (text: string, record: any) => (
							<>
								<Form.Item
									name={[record.id, 'warehouseCode']}
									initialValue={text}
									rules={[{ required: true, message: '发货基地为空，请选择后提交' }]}
								>
									{text ? dict?.order_warehouse_info[text] : '/'}
								</Form.Item>
							</>
						)
					}
			  ]
			: []),
		...(visibleFieldTags.includes('totalUnitPriceInclTax') && isSecondOrder
			? [
					{
						width: 210,
						title: '机组汇总单价（含税）元/台',
						dataIndex: 'totalUnitPriceInclTax',
						render: (text: number, record: any) => (
							<span style={{ color: '#F1761C' }}>{text ? '￥' + toPrice(+text) : '0'}</span>
						)
					}
			  ]
			: []),
		// ...(visibleFieldTags.includes('factoryPrice') && isSecondOrder
		// 	? [
		// 			{
		// 				title: '出厂价 元/台',
		// 				dataIndex: 'factoryPrice',
		// 				render: (text: number, record: any) =>
		// 					<span style={{ color: '#F1761C' }}>{text ?  '￥' + toPrice(+text) : '0'}</span>
		// 			}
		// 	  ]
		// 	: []),
		...((data?.orderType == 2 && data?.productLine == 1) || data?.orderType == 4
			? [
					// 点击之后弹出 货期咨询 详情
					{
						align: 'right',
						title: '特殊咨询单号',
						dataIndex: 'specialInquiryNumber',
						render: (text: number, record: any) => (
							<Typography.Link
								onClick={async () => {
									try {
										// 调用接口获取 processInstanceId
										const res = await listConsultApproval({
											consultId: record?.consultOrderDeliveryId,
											sourceType: 2 //1-订单客户端 2-订单管理端
										})
										const processInstanceId = res?.data?.processInstanceId
										setDrawerConfig({
											open: true,
											type: 2,
											state: {
												id: record.consultOrderDeliveryId,
												processInstanceId,
												showType: 'see',
												consultType: data?.orderType == 4 ? 7 : 3
											},
											statusActionList: [],
											footer: void 0
										})
									} catch (error: any) {
										message.error(error?.response?.data?.msg)
										console.error('获取 processInstanceId 失败:', error)
									}
								}}
							>
								{text || '-'}
							</Typography.Link>
						)
					}
			  ]
			: []),
		...(isSecondOrder
			? [
					{
						title: '选型单号',
						dataIndex: 'selectionNum',
						render: (text: number) => <>{text}</>
					}
			  ]
			: []),
		{
			title: '选型报告/参数表',
			dataIndex: 'orderFileTable',
			render: (value: File[]) => (
				<>{value?.length > 0 ? <FileShow file={value?.map(v => ({ ...v, src: v?.ossUrl }))} /> : '/'}</>
			)
		},
		{
			title: '图纸',
			dataIndex: 'orderFilePaper',
			render: (value: File[]) => (
				<>{value?.length > 0 ? <FileShow file={value?.map(v => ({ ...v, src: v?.ossUrl }))} /> : '/'}</>
			)
		},
		// 订单
		// ...(isSecondOrder
		// 	? []
		// 	: [
		// 			{
		// 				title: '总库存',
		// 				dataIndex: 'totalStockQuantity',
		// 				align: 'right',
		// 				render: (text: number, record: any) => <>{text ? text : 0}</>
		// 			},
		// 			{
		// 				title: '待处理库存',
		// 				dataIndex: 'waitProcessQuantity',
		// 				align: 'right',
		// 				render: (text: number, record: any) => (
		// 					<>
		// 						{record?.commodityCode ? (
		// 							<Typography.Link style={{ fontWeight: 700 }} onClick={() => openSchedul(record)}>
		// 								{text ? text : 0}
		// 							</Typography.Link>
		// 						) : (
		// 							<>暂无库存</>
		// 						)}
		// 					</>
		// 				)
		// 			}
		// 	  ]),
		{
			title: '备注',
			dataIndex: 'notes',
			render: (text: string, record: any) => <>{text ? text : '--'}</>
		}
	]
	return columns
}
const schedulColumns = (dict: Record<string, any>) => {
	return [
		...dict.map.order_warehouse_info?.map((item: { label: string; value: string }) => ({
			align: 'right',
			title: `${item.label}库存`,
			dataIndex: item.value,
			render: (text: number) => <>{text ? text : 0}</>
		}))
	]
}
const stockColumns = (isErp: boolean) => {
	return [
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: (text: number) => <>{text}</>
		},
		{
			title: '可销售库存',
			dataIndex: 'sellableQuantity',
			render: (text: number) => <>{text ? text : 0}</>
		},
		{
			title: '发货单占用库存',
			dataIndex: 'occupancyQuantity',
			render: (text: number) => <>{text ? text : 0}</>
		},
		...(isErp
			? [
					{
						title: '现有库存',
						dataIndex: 'erpFinanceQuantity',
						render: (text: number) => <>{text ? text : 0}</>
					}
			  ]
			: [
					{
						title: '良品库存',
						dataIndex: 'financeQuantity',
						render: (text: number) => <>{text ? text : 0}</>
					},
					{
						title: '锁定库存',
						dataIndex: 'assignedQuantity',
						render: (text: number) => <>{text ? text : 0}</>
					}
			  ])
	]
}

export {
	approveSchema,
	baseColumns,
	FormDatas,
	getApproveGoodsListColumns,
	getInvoiceColumns,
	getStatusColor,
	payColumns,
	relateColumns,
	schedulColumns,
	stockColumns
}
