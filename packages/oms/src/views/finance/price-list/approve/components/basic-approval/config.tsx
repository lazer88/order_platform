import { ColumnsType } from '@shared/deps/antd'
import { IBasicCommodityItem } from '../../../basc-price/interface'
import { AlignType } from 'rc-table/lib/interface'
import { showStringByLength } from '@/utils/common'
import { ICoefficientTableData, ICustomerScopeData } from './interface'
import { Typography } from '@shared/deps/antd'
import { Schema } from '@/components/form-render'

export const getColumns = (headInfo: { businessClassification: number }) => {
	const columns: ColumnsType<IBasicCommodityItem> = [
		{
			title: '序号',
			render: (text: string, record: IBasicCommodityItem, index: number) => <>{index + 1}</>
		},
		{
			title: '商品类目',
			dataIndex: 'category',
			render: (text: string) => <>{showStringByLength(text, 24)}</>
		},
		{
			title: '商品型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string) => (text === null ? '--' : text)
		},
		{
			title: '单位',
			dataIndex: 'unit'
		},
		{
			title: '商品单价（元）',
			align: 'right',
			dataIndex: 'price'
		},
		...(headInfo?.businessClassification === 2
			? [
					{
						title: '采购单价（元）',
						align: 'right' as AlignType,
						dataIndex: 'purchasePrice'
					}
			  ]
			: []),
		{
			title: '定价编码',
			width: 180,
			dataIndex: 'pricingCode', render: (value: string) => value ? value : '--'

		}
		// {
		// 	title: '可用于直接下单',
		// 	dataIndex: 'directOrder',
		// 	render: (value: DIRECT_ORDER_ENUM, record: IBasicCommodityItem) => (
		// 		<>{value === DIRECT_ORDER_ENUM.IS_DIRECT ? '是' : '否'}</>
		// 	)
		// }
	]
	return columns
}

export const getCoefficientColumns = (
	PROVINCE_DATA: { label: string; value: number }[],
	setViewPriceModal: React.Dispatch<React.SetStateAction<{ open: boolean; priceId: number; coefficient: number }>>
) => {
	const columns = [
		{
			title: '序号',
			width: 80,
			render: (value: string, record: ICoefficientTableData, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 100,
			render: (value: string, record: ICoefficientTableData) => (
				<Typography.Link
					onClick={() =>
						setViewPriceModal({ open: true, priceId: record?.priceId, coefficient: record?.coefficient })
					}
				>
					查看价格
				</Typography.Link>
			)
		},
		{
			title: '地区',
			dataIndex: 'regionCodeList',
			render: (value: number[]) => (
				<>
					{value
						.map(i => {
							return PROVINCE_DATA.find(j => j.value === i)?.label
						})
						.join('，')}
				</>
			)
		},
		{
			title: '价格系数',
			dataIndex: 'coefficient',
			width: 100,
			render: (value: string) => {
				const num = Number(value)
				return isNaN(num) ? '--' : num.toFixed(2)
			}
		}
	]
	return columns
}

export const customerSearchSchema: Schema = {
	channelOutletsName: {
		title: '客户名称',
		type: 'string',
		max: 100,
		placeholder: '请输入客户名称'
	}
}

export const getCustomerColumns = (
	setViewPrice: React.Dispatch<
		React.SetStateAction<{ open: boolean; channelOutletsName: string; applicationScopeId: number }>
	>
) => {
	const columns = [
		{
			title: '序号',
			render: (value: string, record: ICustomerScopeData, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			render: (value: string, record: ICustomerScopeData, index: number) => {
				const { channelOutletsName, id } = record
				return (
					<Typography.Link
						onClick={() => setViewPrice({ open: true, channelOutletsName, applicationScopeId: id })}
					>
						查看价格
					</Typography.Link>
				)
			}
		},
		{
			title: '客户名称',
			dataIndex: 'channelOutletsName',
			render: (value: string) => <>{showStringByLength(value, 12)}</>
		},
		{
			title: '价格可见',
			dataIndex: 'priceVisibilityStatus',
			render: (value: number) => (
				<>{value === 1 ? <span>全部商品=是</span> : <span style={{ color: '#F1761C' }}>存在商品=否</span>}</>
			)
		},
		{
			title: '可用于直接下单',
			dataIndex: 'directOrderStatus',
			render: (value: number) => (
				<>{value === 1 ? <span>全部商品=是</span> : <span style={{ color: '#F1761C' }}>存在商品=否</span>}</>
			)
		},
		{
			title: '价格系数',
			dataIndex: 'coefficientStatus',
			render: (value: number) => (
				<>
					{value === 1 ? (
						<span>全部商品=1.00</span>
					) : (
						<span style={{ color: '#F1761C' }}>存在商品!=1.00</span>
					)}
				</>
			)
		}
	]
	return columns
}
