import useNavigate from '@/hooks/use-navigate'
import { ReactNode, Key } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Row, Col, Tooltip, Typography, Space } from '@shared/deps/antd'
import modules from './index.module.scss'
import { ColumnsType } from '@shared/deps/antd'
import { UpOutlined } from '@ant-design/icons'
import { NavigateFunction } from 'react-router-dom'
import { showStringByLength, toPrice } from '@/utils/common'
import OverLine from '@/components/overLine'
import { isNumber } from '@shared/deps/lodash'
import { ORDER_PERMISSION_URL } from '../../const'
import themeConfigToken from '@/const/theme-config-token'
export type FormDatasColumns = {
	label: string
	value: string
	span?: number
	render?: (value: any, state: { [key: string]: ReactNode }) => ReactNode
}[]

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
	hasPriceVisible: boolean
	deliveryInfoType: number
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
	orderInfoId?: number
	specifiedPriceType?: string
	specifiedPriceName?: string
	isEstimatedPrice: boolean
	refundedSupplemented: boolean
	estimatedPrice: number
	officialPrice: number
	priceApplicationPriceCode?: number
	contractCode?: string
	contractName?: string
	priceCode?: string
	priceCommodityCode?: string
	priceCommodityModel?: string
	priceProductionCode?: string
}
export const tabColumns = (
	dict: any,
	tableData: {
        data?: any[]
        filtersOptions: { text: string; value: number | string }[],
    },
	handleExpandedRowsChange: Function,
	detail: Record<string, number | boolean>,
	listType?: 'secondDelivery'
) => {
	const navigate: NavigateFunction = useNavigate()
    const {filtersOptions} = tableData
    const hasCustomizeColumn = [1, 2, 3].includes((Number(tableData?.data?.[0]?.orderType) as number) ?? '')
	const hasContractColumns = !!tableData?.data?.[0]?.contractCode
    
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
							<Space onClick={() => handleExpandedRowsChange([])}>
								<Typography.Link>收起</Typography.Link>
								<UpOutlined />
							</Space>
						) : (
							<Typography.Link onClick={() => handleExpandedRowsChange([record.id])}>
								查看配送信息
							</Typography.Link>
						)
					) : (
						''
					)}
				</>
			)
		},
		{
			title: '订单号',
			width: 150,
			dataIndex: 'orderInfoCode',
			render: (text: string, record: productColumns) =>
				text ? (
					<a
						onClick={() =>
							navigate(ORDER_PERMISSION_URL?.[listType ? listType : 'normalDelivery'], {
								state: { businessKey: record?.orderInfoId ?? '' }
							})
						}
					>
						{text}
					</a>
				) : (
					<span>{'--'}</span>
				)
		},
		{
			title: '订单类型',
			width: 110,
			dataIndex: 'orderType',
			render: (text: string, record: productColumns) => (
				<div>{text ? (dict.order_type ? dict.order_type?.[text.toString()] : '--') : '--'} </div>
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
			width: 120,
			dataIndex: 'commodityModel',
			render: (text: string, record: productColumns) => text ? text : '--'
		},
		{
			title: '商品编码',
			width: 160,
			dataIndex: 'commodityCode',
			render: (text: string, record: productColumns) => text ? text : '--'
		},
		{
			title: '采购编码',
			width: 160,
			dataIndex: 'purchaseCode',
			render: (text: string, record: productColumns) => text ? text : '--'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: 140,
			render: (val: string) => (val ? val : '--'),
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
			title: <div style={{ textAlign: 'end' }}>价格(元)</div>,
			width: 170,
			dataIndex: 'commodityPrice',
			// align: 'right',
			render: (text: number, record: productColumns) => {
				const price =
					(text && !record.estimatedPrice && !record.officialPrice && text) || //  【性质=正式】则来源其【批复单价】
					(record.estimatedPrice && record.refundedSupplemented !== true && text) || //  【性质=预估&未完成退补】则来源其【预估单价】并显示【预估】标签
					(record.estimatedPrice && record.refundedSupplemented === true && record.officialPrice) //  【性质=预估&完成退补】则来源其关联【正式】价格申请单的
				const num = record.hasPriceVisible ? isNumber(price) ? `￥${toPrice(price)}` : '' : '￥--.--'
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
				return <div style={{ display: 'flex', justifyContent: 'end' }}>
					{
						record.isEstimatedPrice ?
							<div className={modules.estimatedTip}>预估</div>
							: <div></div>
					}
					{
						record.refundedSupplemented === true && record.officialPrice ?
							<Tooltip title={<span style={{ color: '#000000' }}>{`预估价：${record.hasPriceVisible
								? isNumber(record.estimatedPrice)
									? '￥' + toPrice(record.estimatedPrice)
									: ''
								: '￥--.--'}`}</span>} color={'#ffffff'}>
								<div className={modules.estimatedTips}>已退补</div>
							</Tooltip>
							: <div></div>
					}
					<div style={{ color: '#F1761C' }}>
						{Object.keys(config)
							.map(key => config[key] && values[key])
							.find(e => e)}
					</div>
				</div>
			}
		},
		{
			title: '价格类型',
			width: 160,
			dataIndex: 'commodityPriceType',
			render: (value: number, record: productColumns) => {
				const { specifiedPriceName, specifiedPriceType, sceneType, priceApplicationPriceCode } = record ?? {}
				// 24/10/30: 价格单号调整为价格编号，字段赋值没有变，还是用原来的【价格单号】priceApplicationCode
				const config: Record<string, boolean> = {
					0: (record.hasPriceVisible && record.commodityPrice === null && detail.deliveryInfoType === 2) || record.commodityPriceType === null,
					1: !!sceneType,
					2: !!(specifiedPriceName && specifiedPriceType),
					3: value === 1
				}

				const values: Record<string, ReactNode> = {
					0: '--',
					1: `${dict?.finance_price_application_scene_type?.[sceneType ?? '']
						}申请单（${priceApplicationPriceCode ?? ''}）`,
					2: (
						<>
							{dict?.commodity_price_type?.[specifiedPriceType ?? '']}(
							{showStringByLength(specifiedPriceName ?? '', 6)})
						</>
					),
					3: dict?.commodity_price_type?.[value ?? '']
				}
				const val = Object.keys(config)
					.map(key => config[key] && values[key])
					.find(e => e) ?? '--'
				return <OverLine overLine={1}>{val as string}</OverLine>
			}
		},
		{
			title: <div style={{ textAlign: 'end' }}>申请发货数量</div>,
			width: 140,
			dataIndex: 'commodityQty',
			render: (text: string, record: productColumns) => (
				<div style={{ textAlign: 'end' }}>{text ? text : '--'}</div>
			)
		},
		{
			title: '状态',
			width: 120,
			dataIndex: 'status',
			className: 'fixe_satart',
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
			title: <div style={{ textAlign: 'end' }}>已取消数量</div>,
			width: 120,
			dataIndex: 'canceledQty',
			render: (text: string, record: productColumns) => <div style={{ textAlign: 'end' }}>{text ?? 0}</div>
		},
		{
            
			title: <div style={{ textAlign: 'end' }}>已排数量</div>,
			width: 120,
			dataIndex: 'allocatedQty',
			render: (text: string, record: productColumns) => <div style={{ textAlign: 'end' }}>{text ?? 0}</div>
		},
		{
			title: <div style={{ textAlign: 'end' }}>未排数量</div>,
			width: 120,
			dataIndex: 'unAllocatedQty',
			render: (text: string, record: productColumns) => <div style={{ textAlign: 'end' }}>{text ?? 0}</div>
		},
		{
			title: <div style={{ textAlign: 'end' }}>已发数量</div>,
			width: 120,
			dataIndex: 'shippedQty',
			render: (text: string, record: productColumns) => (
				<div style={{ textAlign: 'end' }}>{text ? text : '--'}</div>
			)
		},
		{
			title: <div style={{ textAlign: 'end' }}>未发数量</div>,
			width: 120,
			dataIndex: 'notShippedQty',
			render: (text: string, record: productColumns) => (
				<div style={{ textAlign: 'end' }}>{text ? text : '--'}</div>
			)
		},
		{
			title: <div style={{ textAlign: 'end' }}>已签收数量</div>,
			width: 120,
			dataIndex: 'signedQty',
			render: (text: string, record: productColumns) => (
				<div style={{ textAlign: 'end' }}>{text ? text : '--'}</div>
			)
		},
		{
			title: <div style={{ textAlign: 'end' }}>拒签数量</div>,
			width: 120,
			dataIndex: 'refusedSignQty',
			render: (text: string, record: productColumns) => (
				<div style={{ textAlign: 'end' }}>{text ? text : '--'}</div>
			)
		}
	]
	return columns
}
