import { showStringByLength } from '@/utils'
import { Form, Select, Space, Typography } from 'antd'
import { IAdjustCustomerData } from './interface'

export const getAdjustCustomerColumns = (
	_removerData: (index: number | number[], id: number) => void,
	openSetPriceDrawer: (record: IAdjustCustomerData) => void
) => {
	const columns = [
		{
			title: '序号',
			width: 80,
			render: (value: string, record: IAdjustCustomerData, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 150,
			render: (value: string, record: IAdjustCustomerData, index: number) => {
				return (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const type = getFieldValue('customerScope')?.[index]?.type
							return (
								<Space>
									<Typography.Link type="danger" onClick={() => _removerData(index, record.id)}>
										删除
									</Typography.Link>
									{[6, 12].includes(type) && (
										<Typography.Link onClick={() => openSetPriceDrawer(record)}>
											设置价格
										</Typography.Link>
									)}
								</Space>
							)
						}}
					</Form.Item>
				)
			}
		},
		{
			title: '调整类型',
			dataIndex: 'type',
			width: 150,
			render: (value: string, record: IAdjustCustomerData, index: number) => {
				return (
					<Form.Item name={[index, 'type']}>
						<Select
							disabled={true}
							options={[
								{ label: '新增客户', value: 6 },
								{ label: '修改客户价格', value: 12 },
								{ label: '删除客户', value: 7 }
							]}
						/>
					</Form.Item>
				)
			}
		},
		{
			title: '客户名称',
			dataIndex: 'name',
			width: 210,
			render: (value: string, record: IAdjustCustomerData, index: number) => (
				<Form.Item
					name="name"
					rules={[
						({ getFieldValue }) => ({
							validator(_, value) {
								const existNotSet = //  是否未设置价格
									!getFieldValue('customerScope')?.[index].priceConfigList?.every(
										(j: IAdjustCustomerData) =>
											j.directOrder !== void 0 &&
											j.coefficient !== void 0 &&
											j.isPriceVisible !== void 0
									)
								if (existNotSet && [6, 12].includes(getFieldValue('customerScope')?.[index]?.type)) {
									return Promise.reject('存在商品未设置价格')
								} else {
									return Promise.resolve()
								}
							}
						})
					]}
				>
					<span>{showStringByLength(value, 12)}</span>
				</Form.Item>
			)
		},
		{
			title: '价格可见',
			dataIndex: 'isPriceVisible',
			width: 150,
			render: (value: string, record: IAdjustCustomerData) => {
				const { priceConfigList } = record
				const existNotSet =
					priceConfigList?.findIndex(i => i.isPriceVisible === undefined) > -1 ||
					!(priceConfigList?.length > 0)
				const allSetTrue = priceConfigList?.every(i => i.isPriceVisible === 1)
				return (
					<>
						{existNotSet ? (
							'--'
						) : allSetTrue ? (
							<span>全部商品=是</span>
						) : (
							<span style={{ color: '#F1761C' }}>存在商品=否</span>
						)}
					</>
				)
			}
		},
		{
			title: '可用于直接下单',
			dataIndex: 'directOrder',
			width: 150,
			render: (value: string, record: IAdjustCustomerData) => {
				const { priceConfigList } = record
				const existNotSet =
					priceConfigList?.findIndex(i => i.directOrder === undefined) > -1 || !(priceConfigList?.length > 0)
				const allSetTrue = priceConfigList?.every(i => i.directOrder === 1)
				return (
					<>
						{existNotSet ? (
							'--'
						) : allSetTrue ? (
							<span>全部商品=是</span>
						) : (
							<span style={{ color: '#F1761C' }}>存在商品=否</span>
						)}
					</>
				)
			}
		},
		{
			title: '价格系数',
			dataIndex: 'coefficient',
			width: 150,
			render: (value: string, record: IAdjustCustomerData) => {
				const { priceConfigList } = record
				const existNotSet =
					priceConfigList?.findIndex(i => i.coefficient === undefined) > -1 || !(priceConfigList?.length > 0)
				const allSetTrue = priceConfigList?.every(i => Number(i.coefficient) === 1)
				return (
					<>
						{existNotSet ? (
							'--'
						) : allSetTrue ? (
							<span>全部商品=1.00</span>
						) : (
							<span style={{ color: '#F1761C' }}>存在商品!=1.00</span>
						)}
					</>
				)
			}
		}
	]
	return columns
}
