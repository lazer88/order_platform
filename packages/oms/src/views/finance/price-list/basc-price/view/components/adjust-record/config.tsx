import { ColumnsType } from '@shared/deps/antd'
import {
	IAddCommodityCustomerTable,
	IAdjustCoefficientTable,
	IAdjustCustomerTable,
	IAdjustRecordTable,
	IPriceConfigList
} from './interface'
import { dict } from '@/views/finance/price-list/config'
import { UpOutlined, DownOutlined } from '@ant-design/icons'
import { Typography } from '@shared/deps/antd'

//  调整价格列表
export const getAdjustPriceColumns = (
	openExpandRows: (id: number) => void,
	expandedRows: number[],
	businessClassification: number
) => {
	const columns: ColumnsType<IAdjustRecordTable> = [
		{
			title: '序号',
			render: (text: string, record: IAdjustRecordTable, index: number) => (
				<>{record?.isOrigin === true ? '' : index + 1}</>
			)
		},
		{
			title: '调整类型',
			dataIndex: 'type',
			render: (value: string, record: IAdjustRecordTable) => {
				return record?.isOrigin === true ? (
					<span
						style={{
							color: '#503FA6',
							backgroundColor: '#edebf6',
							paddingLeft: '4px',
							paddingRight: '4px',
							border: '1px solid #503FA6'
						}}
					>
						原数据
					</span>
				) : (
					<>
						<span>{dict?.commodity_price_adjust_detail_type?.[value]}</span>
						{(record?.children?.length ?? 0) > 0 && (
							<span
								style={{ cursor: 'pointer', color: '#503FA6', marginLeft: '8px' }}
								onClick={e => openExpandRows(record.id)}
							>
								{expandedRows.includes(record.id) ? <UpOutlined /> : <DownOutlined />}
							</span>
						)}
					</>
				)
			}
		},
		{
			title: '型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (value: string) => <>{value ? value : '--'}</>
		},
		{
			title: '商品单价(元)',
			dataIndex: 'price',
			render: (value: string) => <>{Number(value)?.toFixed(2)}</>
		},
		...(businessClassification === 2
			? [
				{
					title: '采购单价(元)',
					dataIndex: 'purchasePrice',
					render: (value: string) => <>{Number(value)?.toFixed(2)}</>
				}
			]
			: []),
		{
			title: '定价编码',
			dataIndex: 'pricingCode',
			render: (text: string) => (text ? text : '--')
		},
	]
	return columns
}

//  调整价格系数列表
export const getAdjustCoeffcientColumns = (PROVINCE_DATA: { label: string; value: number }[]) => {
	const columns: ColumnsType<IAdjustCoefficientTable> = [
		{
			title: '序号',
			width: '5%',
			render: (text: string, record: IAdjustCoefficientTable, index: number) => <>{index + 1}</>
		},
		{
			title: '地区',
			dataIndex: 'regionCodeList',
			width: '85%',
			render: (value: number[]) => (
				<>
					{value
						?.map(i => {
							return PROVINCE_DATA.find(j => j.value === i)?.label
						})
						.join('，')}
				</>
			)
		},
		{
			title: '价格系数',
			width: '10%',
			dataIndex: 'coefficient',
			render: (value: string) => <>{Number(value).toFixed(2)}</>
		}
	]
	return columns
}

//  调整客户列表
export const getAdjustCustomerColumns = (
	setViewPrice: React.Dispatch<
		React.SetStateAction<{
			open: boolean
			channelOutletsName: string
			adjustDetailId: number
			channelOutletsId: number
		}>
	>
) => {
	const columns = [
		{
			title: '序号',
			render: (value: string, record: IAdjustCustomerTable, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			render: (value: string, record: IAdjustCustomerTable, index: number) => {
				const { channelOutletsName, adjustDetailId, channelOutletsId } = record
				return [6, 12].includes(record.type) ? (
					<Typography.Link
						onClick={() =>
							setViewPrice({ open: true, channelOutletsName, adjustDetailId, channelOutletsId })
						}
					>
						查看价格
					</Typography.Link>
				) : (
					'--'
				)
			}
		},
		{
			title: '调整类型',
			dataIndex: 'type',
			render: (value: number) => <>{dict.commodity_price_adjust_detail_type?.[value]}</>
		},
		{
			title: '客户名称',
			dataIndex: 'channelOutletsName'
		},
		{
			title: '价格可见',
			dataIndex: 'priceVisibilityStatus',
			render: (value: number) => (
				<>
					{value === 1 ? (
						<span>全部商品=是</span>
					) : value === 2 ? (
						<span style={{ color: '#F1761C' }}>存在商品=否</span>
					) : (
						'--'
					)}
				</>
			)
		},
		{
			title: '可用于直接下单',
			dataIndex: 'directOrderStatus',
			render: (value: number) => (
				<>
					{value === 1 ? (
						<span>全部商品=是</span>
					) : value === 2 ? (
						<span style={{ color: '#F1761C' }}>存在商品=否</span>
					) : (
						'--'
					)}
				</>
			)
		},
		{
			title: '价格系数',
			dataIndex: 'coefficientStatus',
			render: (value: number) => (
				<>
					{value === 1 ? (
						<span>全部商品=1.00</span>
					) : value === 2 ? (
						<span style={{ color: '#F1761C' }}>存在商品!=1.00</span>
					) : (
						'--'
					)}
				</>
			)
		}
	]
	return columns
}

//  新增商品的客户设置价格列表
export const getAddCommodityCustomerColumns = (
	setViewPrice: React.Dispatch<
		React.SetStateAction<{
			open: boolean
			channelOutletsName: string
			adjustDetailId: number
			channelOutletsId: number
		}>
	>
) => {
	const columns = [
		{
			title: '序号',
			render: (value: string, record: IAddCommodityCustomerTable, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			render: (value: string, record: IAddCommodityCustomerTable, index: number) => {
				const { channelOutletsName, adjustDetailId, channelOutletsId } = record
				return (
					<Typography.Link
						onClick={() =>
							setViewPrice({ open: true, channelOutletsName, adjustDetailId, channelOutletsId })
						}
					>
						查看价格
					</Typography.Link>
				)
			}
		},
		{
			title: '客户名称',
			dataIndex: 'channelOutletsName'
		},
		{
			title: '价格可见',
			dataIndex: 'priceVisibilityStatus',
			render: (value: number) => (
				<>
					{value === 1 ? (
						<span>全部商品=是</span>
					) : value === 2 ? (
						<span style={{ color: '#F1761C' }}>存在商品=否</span>
					) : (
						'--'
					)}
				</>
			)
		},
		{
			title: '可用于直接下单',
			dataIndex: 'directOrderStatus',
			render: (value: number) => (
				<>
					{value === 1 ? (
						<span>全部商品=是</span>
					) : value === 2 ? (
						<span style={{ color: '#F1761C' }}>存在商品=否</span>
					) : (
						'--'
					)}
				</>
			)
		},
		{
			title: '价格系数',
			dataIndex: 'coefficientStatus',
			render: (value: number) => (
				<>
					{value === 1 ? (
						<span>全部商品=1.00</span>
					) : value === 2 ? (
						<span style={{ color: '#F1761C' }}>存在商品!=1.00</span>
					) : (
						'--'
					)}
				</>
			)
		}
	]
	return columns
}
