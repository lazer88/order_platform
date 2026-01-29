import { Button, Space } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { showStringByLength, toPrice } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import themeConfigToken from '@/const/theme-config-token'
import { IResponseData } from '@/interface/api'
import { STRUCTURE } from '@/utils/dict.handler'
import { DictHandler } from '@/utils/common'

export interface DataType {
	id: number
	customerName: string
	commercialAreaLocation: string
	commodityModel: string
	commodityCode: string
	commodityQty: number
	shippedQty: number
	releaseQty: number
	commodityPrice: number
	isEstimated: string
	refundSupplementRequired: string
	approvedUnitPrice: number
	deliveryPrice: number
	appliedShippingAmount: number
	saleCode: string
	orderInfoCode: string
	orderDeliveryInfoCode: string
	deliveryStatus: number
	code: string
	status: number
	odat: string
}
export interface State {
	loading: boolean
	total: number
	download: Partial<{
		id: number
		open: boolean
	}>
	selectedRowKeys: React.Key[]
	progress: Partial<{
		open: boolean
		id: string
	}>
}
export type DownloadFunction<T> = (data: T) => Promise<IResponseData<any>>
export type ProgressFunction<T> = (data: T) => Promise<IResponseData<any>>
export type UniqueIdFunction<T> = (data: T) => Promise<IResponseData<any>>

export const EXPORT_MAP: { [key: number]: string } = {
	1: '导出-待结算明细',
	2: '导出-已选择',
	3: '导出-全部',
	11: '导出ERP维护采购价信息-已选择',
	12: '导出ERP维护采购价信息-已全部'
}
const orderDeliveryStatusColorMapping: Record<string, string> = {
	17: '#45af2e', //已完成
	77: '#503FA6', // 待付款
	80: '#503fa6', // 待发货
	81: '#f3b617', // 部分发货
	82: '#f1761c', // 已发货
	83: '#f3b617', // 部分签收
	84: '#B0AEB9', // 已取消
	121: '#F3B617', //部分付款
	122: '#f1761d', // 已付款
	123: '#503FA6', // 待审批
	22: '#F3B617', // 审批中
	23: '#f03c3c', //已驳回
	24: '#F1761C', // 已通过
	163: '#B0AEB9' // 取消处理中
}
const orderDeliveryLineStatusColorMapping: Record<string, string> = {
	73: '#f08b2e', //已取消
	81: '#f3b617', //部分发货
	82: '#45af2e', //已发货
	83: '#F3B617', //部分签收
	133: '#503fa6', //待寻源
	134: '#45af2e', //已寻源
	135: '#f3b617', //部分排车
	136: '#45af2e', //已排车
	137: '#45af2e', //已签收
	142: '#45af2e', //已计划
	143: '#503fa6' //排车中
}

const key = 'order_settlement_status,order_delivery_status,order_delivery_detail_status'
const dict = await DictHandler(key, {
	structure: STRUCTURE.OBJECT_MAP
})
console.log(dict, 'dict')

export const formInputList = () => {
	const inputList: Schema = {
		customerNameLike: {
			title: '订单客户',
			type: 'string',
			max: 100,
			placeholder: '请输入订单客户'
		},
		commodityModelLike: {
			title: '商品型号',
			type: 'string',
			max: 100,
			placeholder: '请输入商品型号'
		},
		commodityCodeLike: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请输入商品编码'
		},
		orderCodeLike: {
			title: '订单号',
			type: 'string',
			max: 100,
			placeholder: '请输入订单号'
		},
		orderDeliveryInfoCodeLike: {
			title: '发货单号',
			type: 'string',
			max: 100,
			placeholder: '请输入发货单号'
		},
		codeLike: {
			title: '发货单行号',
			type: 'string',
			placeholder: '请输入发货单行号',
			max: 100
		},
		saleCodeLike: {
			title: '销售单号',
			type: 'string',
			max: 100,
			placeholder: '请输入销售单号'
		},
		purchaseCode: {
			title: '采购单号',
			type: 'string',
			max: 100,
			placeholder: '请输入采购单号'
		},
		priceCodeLike: {
			title: '价格编号',
			type: 'string',
			max: 100,
			placeholder: '请输入价格编号'
		},
		settleTime: {
			title: '批复日期',
			type: 'array',
			widget: 'dateRange'
		},
		projectNameLike: {
			title: '项目名称',
			type: 'string',
			max: 100,
			placeholder: '请输入项目名称'
		},
		settlementStatus: {
			title: '结算状态',
			type: 'array',
			widget: 'select',
			placeholder: '请选择结算状态',
			props: {
				allowClear: true,
				mode: 'multiple',
				maxTagCount: 1,

				options: dict?.map?.order_settlement_status
			}
		}
	}
	return inputList
}

export const getColumns = () => {
	const column: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			align: 'center',
			render: (value: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			width: 210,
			title: '订单客户',
			dataIndex: 'customerName',
			render: value => showStringByLength(value, 12)
		},
		{
			width: 180,
			title: '地区',
			dataIndex: 'commercialAreaLocation'
		},
		{
			width: 180,
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			width: 180,
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			width: 180,
			title: '申请发货数量',
			dataIndex: 'commodityQty',
			render: value => <>{value ? value : 0}</>
		},
		{
			width: 180,
			title: '已发货数量',
			dataIndex: 'shippedQty',
			render: value => <>{value ? value : 0}</>
		},
		{
			width: 180,
			title: '已下达数量',
			dataIndex: 'releaseQty',
			render: (value: number, record: DataType) => (
				<Space>
					{+record?.releaseQty > +record?.commodityQty && (
						<Button danger size="small" style={{ background: '#fdebed' }}>
							异常
						</Button>
					)}
					{value ? value : 0}
				</Space>
			)
		},
		{
			width: 180,
			align: 'right',
			title: '商品单价(元)',
			dataIndex: 'commodityPrice',
			render: value => (
				<span style={{ fontWeight: 'bold', color: '#f38b3e' }}>{value ? `￥${toPrice(value)}` : ''}</span>
			)
		},
		{
			width: 120,
			title: '是否预估',
			dataIndex: 'isEstimated'
		},
		{
			width: 180,
			title: '是否已退补',
			dataIndex: 'refundSupplementRequired'
		},
		{
			width: 180,
			align: 'right',
			title: '批复单价(元)',
			dataIndex: 'approvedUnitPrice',
			render: value => (
				<span style={{ fontWeight: 'bold', color: '#f38b3e' }}>{value ? `￥${toPrice(value)}` : ''}</span>
			)
		},
		{
			width: 180,
			title: '交货金额(元)',
			align: 'right',
			dataIndex: 'deliveryPrice',
			render: value => (
				<span style={{ fontWeight: 'bold', color: '#f38b3e' }}>{value ? `￥${toPrice(value)}` : '--'}</span>
			)
		},
		{
			width: 180,
			title: '申请发货金额(元)',
			align: 'right',
			dataIndex: 'appliedShippingAmount',
			render: value => (
				<span style={{ fontWeight: 'bold', color: '#f38b3e' }}>{value ? `￥${toPrice(value)}` : ''}</span>
			)
		},
		{
			width: 180,
			title: '销售单号',
			dataIndex: 'saleCode'
		},
		{
			width: 180,
			title: '订单号',
			dataIndex: 'orderInfoCode'
		},
		{
			width: 180,
			title: '发货单号',
			dataIndex: 'orderDeliveryInfoCode'
		},
		{
			width: 180,
			title: '发货单状态',
			dataIndex: 'deliveryStatus',
			render: value => {
				return (
					<span style={{ fontWeight: 'bold', color: orderDeliveryStatusColorMapping[value] }}>
						{dict?.order_delivery_status?.[value]}
					</span>
				)
			}
		},
		{
			width: 180,
			title: '发货单行号',
			dataIndex: 'code'
		},
		{
			width: 180,
			title: '发货单行状态',
			dataIndex: 'status',
			render: value => {
				return (
					<span style={{ fontWeight: 'bold', color: orderDeliveryLineStatusColorMapping[value] }}>
						{dict?.order_delivery_detail_status?.[value]}
					</span>
				)
			}
		},
		{
			width: 180,
			title: 'ERP开单日期',
			dataIndex: 'odat'
			// render: (_: any, record: DataType) => (
			// 	<>{record.odat ? dayjs(record.odat).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			// ),
			// sorter: (a: any, b: any) => {
			// 	const aTime = +new Date(a.updatedTime)
			// 	const bTime = +new Date(b.updatedTime)
			// 	return aTime - bTime
			// }
		},
		{
			width: 180,
			title: '价格类型',
			dataIndex: 'priceType'
		},
		{
			width: 180,
			title: '价格编号',
			dataIndex: 'priceApplicationPriceCode'
		},
		{
			width: 210,
			title: '项目名称',
			dataIndex: 'projectName',
			render: value => showStringByLength(value, 12)
		},
		{
			width: 180,
			title: '可结算总数',
			dataIndex: 'settlableTotal',
			render: value => <>{value ? value : 0}</>
		},
		{
			width: 180,
			title: '已结算数量',
			dataIndex: 'settlementQty',
			render: value => <>{value ? value : 0}</>
		},
		{
			width: 180,
			title: '待结算数量',
			dataIndex: 'unsettledQty',
			render: value => <>{value ? value : 0}</>
		},
		{
			width: 180,
			align: 'right',
			title: '含税采购价(元)',
			dataIndex: 'purchasePrice',
			render: value => (
				<span style={{ fontWeight: 'bold', color: '#f38b3e' }}>{value ? `￥${toPrice(value)}` : ''}</span>
			)
		},
		{
			width: 180,
			title: '批复日期',
			dataIndex: 'startTime',
			render: value => <>{value ? dayjs(value).format('YYYY-MM-DD') : '--'}</>,
			sorter: (a, b) => (a?.startTime ?? 0) - (b?.startTime ?? 0)
		},
		{
			width: 120,
			title: '采购单号',
			dataIndex: 'purchaseCode',
			render: value => <>--</>
		},
		{
			width: 210,
			title: '项目客户',
			dataIndex: 'customerArchivesName',
			render: value => showStringByLength(value, 12)
		},
		{
			width: 120,
			title: '结算状态',
			dataIndex: 'settlementStatus',
			render: value => {
				return <span>{dict?.order_settlement_status?.[value]}</span>
			}
		},
		{
			width: 120,
			title: '结算备注',
			dataIndex: 'settlementRemark',
			render: value => {
				return value ? value : '--'
			}
		}
	]
	return column
}
