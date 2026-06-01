import { ReactNode, Key, CSSProperties } from '@shared/deps/react'
import { Row, Col, Tooltip, Typography, Space, Popover } from '@shared/deps/antd'
import modules from './index.module.scss'
import { ColumnsType } from '@shared/deps/antd'
import { UpOutlined } from '@ant-design/icons'
import { showStringByLength, toPrice } from '@/utils/common'
import { isNumber } from '@shared/deps/lodash'
import themeConfigToken from '@/const/theme-config-token'
import OverLine from '@/components/overLine'
export type FormDatasColumns = {
	label: string
	value: string
	span?: number
	render?: (value: any, state: { [key: string]: ReactNode }) => ReactNode
}[]
export const FormDatas = ({ columns, datas }: { columns: FormDatasColumns; datas?: Record<string, ReactNode> }) => {
	return (
		<div className={modules.approve}>
			<Row className="form-content">
				{datas &&
					columns
						.filter(e => (e.render ? e.render(datas?.[e.value], datas) : datas?.[e.value]))
						.map(({ label, value, span, render }, index) => {
							return (
								<Col className="form-item" xl={span || 12} xxl={span || 8} key={index}>
									<span className="item-label">{label}</span>
									<div className="item-value">
										{datas && (render ? render(datas[value], datas) : datas[value])}
									</div>
								</Col>
							)
						})}
			</Row>
		</div>
	)
}

export type productColumns = {
	commodityPriceType: null | number
	specifiedPriceType?: string
	specifiedPriceName?: string
	expand: boolean
	priceApplicationCode?: string
	sceneType?: string
	commodityPrice?: number | string
	id: number
	orderInfoCode?: string //订单号
	orderType?: string //订单类型
	commodityModel?: string //商品型号
	commodityQty?: number //商品数量
	shippedQty?: number // 已发数量
	signedQty?: number // 已签收数量
	notShippedQty?: number // 未发数量
	refusedSignQty?: number // 拒签数量
	status?: number
	warehouseCode?: string
	allocatedQty?: number
	unAllocatedQty?: number
	consigneeInfoList: any[]
	hasPriceVisible: boolean
	deliveryInfoType: number
	isEstimatedPrice: boolean //  是否显示【预估】标签:是-true，否-false
	estimatedPrice: number //  预估价
	officialPrice: number //  正式价
	refundedSupplemented: boolean //  是否显示【已退补】标签:是-true，否-false
	productionCode?: string //商品用编码
	commodityCode?: string // 商品编码
	priceApplicationPriceCode?: string
	contractCode?: string
	contractName?: string
	priceCode?: string
	priceCommodityCode?: string
	priceCommodityModel?: string
	priceProductionCode?: string
}
let orderTypeColor: Record<string, CSSProperties> = {
	1: {
		color: themeConfigToken?.colorPrimary,
		fontWeight: 600
	},
	2: {
		color: '#F1761C',
		fontWeight: 600
	}
}
let statusColor: Record<string, string> = {
	133: '#F3B617',
	134: '#45AF2E',
	135: themeConfigToken?.colorPrimary,
	136: '#45AF2E',
	137: '#45AF2E',
	142: '#45AF2E',
	143: themeConfigToken?.colorPrimary,
	73: '#F03C3C',
	81: themeConfigToken?.colorPrimary,
	82: '#45AF2E',
	83: themeConfigToken?.colorPrimary
}

const FilterIcon = () => (
	<svg
		width="16"
		style={{ marginLeft: '-7px' }}
		height="16"
		viewBox="0 0 16 16"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			fill-rule="evenodd"
			clip-rule="evenodd"
			d="M1.66699 2.66602C1.66699 2.11373 2.11471 1.66602 2.66699 1.66602H13.3337C13.8859 1.66602 14.3337 2.11373 14.3337 2.66602V4.81637C14.3337 5.15827 14.159 5.47647 13.8705 5.66003L10.667 7.69865V13.9993H9.33366V7.51566C9.33366 7.17376 9.50833 6.85556 9.79678 6.672L13.0003 4.63338V2.99935H3.00033V4.63338L6.20387 6.672C6.49232 6.85556 6.66699 7.17376 6.66699 7.51566V12.3327H5.33366V7.69865L2.13012 5.66003C1.84167 5.47647 1.66699 5.15827 1.66699 4.81637V2.66602Z"
			fill="#9D9D9D"
		/>
	</svg>
)
export const tabColumns = (
	dict: any,
	filtersOptions: { text: string; value: number | string }[],
	detail: Record<string, number | boolean>,
	productList: productColumns[] = []
) => {
	// 【订单类型=标准订单、月计划订单、非标订单】
	const hasCustomizeColumn = [1, 2, 3].includes((Number(detail?.orderType) as number) ?? '')
	const hasContractColumns = !!productList?.[0]?.contractCode
	const columns: ColumnsType<productColumns> = [
		{
			title: '序号',
			dataIndex: 'id',
			fixed: 'left',
			width: 70,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 120,
			fixed: 'left',
			dataIndex: 'operations',
			render: (text: string, record: productColumns, index: number) => (
				<>
					{record?.consigneeInfoList?.length > 0 ? (
						record.expand ? (
							<Space>
								<Typography.Link>收起</Typography.Link>
								<UpOutlined />
							</Space>
						) : (
							<Typography.Link>查看配送信息</Typography.Link>
						)
					) : (
						''
					)}
				</>
			)
		},
		{
			title: '订单号',
			width: 180,
			dataIndex: 'orderInfoCode',
			render: (text: string, record: productColumns) => <div>{text ? text : '--'}</div>
		},
		{
			title: '订单类型',
			width: 110,
			dataIndex: 'orderType',
			render: (text: string, record: productColumns) => (
				<div style={orderTypeColor[text]}>
					{text ? (dict.order_type ? dict.order_type[text.toString()] : '--') : '--'}
				</div>
			)
		},
		...(hasContractColumns
			? [
					{
						title: '关联合同',
						width: 160,
						dataIndex: 'contractCode',
						render: (value: string, record: productColumns) =>
							value ? `${value}${record.contractName ? `(${record.contractName})` : ''}` : '--'
					},
					{
						title: '关联报价单',
						width: 160,
						dataIndex: 'priceCode',
						render: (value: string) => value || '--'
					},
					{
						title: '报价单商品型号',
						width: 180,
						dataIndex: 'priceCommodityModel',
						render: (value: string) => value || '--'
					},
					{
						title: '报价单商品编码',
						width: 180,
						dataIndex: 'priceCommodityCode',
						render: (value: string) => value || '--'
					},
					{
						title: '报价单商品生产用编码',
						width: 200,
						dataIndex: 'priceProductionCode',
						render: (value: string) => value || '--'
					}
				]
			: []),
		{
			title: '商品型号',
			width: 160,
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			width: 160,
			dataIndex: 'commodityCode',
			render: value => {
				return value ? value : '--'
			}
		},
		{
			title: '采购编码',
			width: 160,
			dataIndex: 'purchaseCode',
			render: value => {
				return value ? value : '--'
			}
		},
		{
			title: '生产用编码',
			width: 160,
			dataIndex: 'productionCode',
			render: value => {
				return value ? value : '--'
			}
		},
		{
			title: '是否标品',
			width: 160,
			dataIndex: 'commodityAttribute',
			render: value => {
				return value ? dict?.commodity_attribute?.[value] ?? '--' : '--'
			}
		},
		...(hasCustomizeColumn
			? [
				{
					title: '是否定制',
					width: 160,
					dataIndex: 'isCustomize',
					render: (value: number) => {
						if (!isNumber(value)) {
							return '--'
						}
						return value ? '定制' : '非定制'
					}
				}
			]
			: []),
		{
			title: '价格(元)',
			width: 150,
			align: 'right',
			dataIndex: 'commodityPrice',
			render: (text: number, record: productColumns) => {
				const price =
					(text && !record.estimatedPrice && !record.officialPrice && text) || //  【性质=正式】则来源其【批复单价】
					(record.estimatedPrice && record.refundedSupplemented !== true && text) || //  【性质=预估&未完成退补】则来源其【预估单价】并显示【预估】标签
					(record.estimatedPrice && record.refundedSupplemented === true && record.officialPrice) //  【性质=预估&完成退补】则来源其关联【正式】价格申请单的【批复单价】并显示【已退补】标签，鼠标悬浮【已退补】标签
				const num = record.hasPriceVisible ? (isNumber(price) ? '￥' + toPrice(price) : '') : '￥--.--'
				const config: Record<string, boolean> = {
					1: detail.deliveryInfoType === 1,
					2: detail.deliveryInfoType === 2,
					3: detail.deliveryInfoType === 3
				}
				const values: Record<string, string> = {
					1: num,
					2: detail.isNotNeedToPay === true ? '--' : num,
					3: num
				}
				return (
					<>
						{record.isEstimatedPrice === true && (
							<span
								style={{
									border: '1px solid #f03c3c',
									borderRadius: '16px',
									padding: '2px 4px',
									color: '#F03C3C',
									background: '#fdebeb',
									marginRight: '6px'
								}}
							>
								预估
							</span>
						)}
						{record.refundedSupplemented === true && record.officialPrice && (
							<Popover
								content={`预估价：${record.hasPriceVisible
										? isNumber(record.estimatedPrice)
											? '￥' + toPrice(record.estimatedPrice)
											: ''
										: '￥--.--'
									}`}
							>
								<span
									style={{
										border: '1px solid #45AF2E',
										borderRadius: '16px',
										padding: '2px 4px',
										color: '#45AF2E',
										background: '#ecf7ea',
										marginRight: '6px',
										cursor: 'pointer'
									}}
								>
									已退补
								</span>
							</Popover>
						)}
						<span style={{ color: '#F1761C' }}>
							{Object.keys(config)
								.map(key => config[key] && values[key])
								.find(e => e)}
						</span>
					</>
				)
			}
		},
		{
			title: '价格类型',
			width: 150,
			dataIndex: 'commodityPriceType',
			render: (value: number, record: productColumns) => {
				const { specifiedPriceName, specifiedPriceType, sceneType, priceApplicationPriceCode } = record ?? {}
				const config: Record<string, boolean> = {
					0:
						(record.hasPriceVisible && record.commodityPrice === null && detail.deliveryInfoType === 2) ||
						record.commodityPriceType === null,
					1: !!sceneType,
					2: !!(specifiedPriceName && specifiedPriceType),
					3: value === 1
				}

				const values: Record<string, ReactNode> = {
					0: '--',
					1: `${dict?.finance_price_application_scene_type[sceneType ?? '']
						}申请单（${priceApplicationPriceCode}）`,
					2: (
						<>
							{dict?.commodity_price_type[specifiedPriceType ?? '']}(
							{showStringByLength(specifiedPriceName, 6)})
						</>
					),
					3: dict?.commodity_price_type[value ?? '']
				}
				console.log(!!sceneType)
				const val =
					Object.keys(config)
						.map(key => config[key] && values[key])
						.find(e => e) ?? '--'
				return <span>{val}</span>
			}
		},
		{
			title: '申请发货数量',
			width: 140,
			align: 'right',
			dataIndex: 'commodityQty',
			render: (text: string, record: productColumns) => <div>{text ? text : '--'}</div>
		},
		{
			title: '状态',
			width: 120,
			dataIndex: 'status',
			filters: filtersOptions,
			onFilter: (value, record) => record.status === value,
			filterIcon: () => FilterIcon(),
			render: (text: string) => (
				<div style={{ fontWeight: 600, color: text ? statusColor[text] : '#333' }}>
					{text ? (dict.order_delivery_detail_status ? dict.order_delivery_detail_status[text] : '--') : '--'}
				</div>
			)
		},
		// {
		// 	title: '发货账仓',
		// 	width: 120,
		// 	dataIndex: 'warehouseCode',
		// 	render: (text: string) => (
		// 		<div>{text ? (dict.order_warehouse_info ? dict.order_warehouse_info[text] : '/') : '/'}</div>
		// 	)
		// },
		{
			title: '已取消数量',
			width: 120,
			align: 'right',
			dataIndex: 'canceledQty'
		},
		{
			title: '已排数量',
			width: 120,
			align: 'right',
			dataIndex: 'allocatedQty'
		},
		{
			title: '未排数量',
			width: 120,
			align: 'right',
			dataIndex: 'unAllocatedQty'
		},
		{
			title: '已发数量',
			width: 120,
			align: 'right',
			dataIndex: 'shippedQty',
			render: (text: string) => <div>{text ? text : '--'}</div>
		},
		{
			title: '未发数量',
			width: 120,
			align: 'right',
			dataIndex: 'notShippedQty',
			render: (text: string) => <div>{text ? text : '--'}</div>
		},
		{
			title: '已签收数量',
			width: 120,
			align: 'right',
			dataIndex: 'signedQty',
			render: (text: string) => <div>{text ? text : '--'}</div>
		},
		{
			title: '拒签数量',
			width: 120,
			align: 'right',
			dataIndex: 'refusedSignQty',
			render: (text: string) => <div>{text ? text : '--'}</div>
		}
	]
	return columns
}
