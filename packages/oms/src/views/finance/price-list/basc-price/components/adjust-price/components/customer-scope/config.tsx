import { Form, Typography } from '@shared/deps/antd'
import { ICustomerData } from '../../../../add/components/customer-scope/interface'
import { showStringByLength } from '@/utils/common'
import { IBasicAdjustTableItem } from '../../../../interface'

export const getCustomerColumns = (openSetPriceDrawer: (record: ICustomerData) => void) => {
	const columns = [
		{
			title: '序号',
			render: (value: string, record: ICustomerData, index: number) => <>{index + 1}</>,
			width: 60
		},
		{
			title: '操作',
			width: 100,
			render: (value: string, record: ICustomerData, index: number) => {
				return record?.priceConfigList?.length > 0 ? (
					<Typography.Link onClick={() => openSetPriceDrawer(record)}>设置价格</Typography.Link>
				) : (
					<>--</>
				)
			}
		},
		{
			title: '客户名称',
			dataIndex: 'channelOutletsName',
			width: 230,
			render: (value: string, record: ICustomerData, index: number) => (
				<Form.Item
					name="name"
					rules={[
						({ getFieldValue }) => ({
							validator(_, value) {
								const exsitAddCommodity = getFieldValue('commodityAdjust')?.some(
									(i: IBasicAdjustTableItem) => i.type === 10
								)
								const existNotSet = //  是否未设置价格
									!getFieldValue('customerScope')?.[index]?.priceConfigList?.every(
										(j: ICustomerData) =>
											j.directOrder !== void 0 &&
											j.coefficient !== void 0 &&
											j.isPriceVisible !== void 0
									)
								if (existNotSet && exsitAddCommodity) {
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
			render: (value: string, record: ICustomerData) => {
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
			render: (value: string, record: ICustomerData) => {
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
			render: (value: string, record: ICustomerData) => {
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
