import { Schema } from '@/components/form-render'
import { Typography } from '@shared/deps/antd'
import { showStringByLength } from '@/utils/common'
import { ICustomerScopeData } from './interface'

export const searchSchema: Schema = {
	channelOutletsName: {
		title: '客户名称',
		type: 'string',
		max: 100,
		placeholder: '请输入客户名称'
	}
}

export const getColumns = (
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
