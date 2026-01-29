import { Form, FormInstance, Space, Typography } from '@shared/deps/antd'
import { ICustomerData, ISetPriceData } from './interface'
import { showStringByLength } from '@/utils/common'

export const getSearchSchema = () => {
	return {
		name: {
			title: '客户名称',
			type: 'string',
			placeholder: '请输入客户名称',
			max: 100
		}
	}
}

export const getCustomerColumns = (
	onDelete: (id: number) => void,
	openSetPriceDrawer: (record: ICustomerData) => void,
	form: FormInstance<any>
) => {
	const columns = [
		{
			title: '序号',
			render: (value: string, record: ICustomerData, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			render: (value: string, record: ICustomerData, index: number) => (
				<Space>
					<Typography.Link type="danger" onClick={() => onDelete(record.id)}>
						删除
					</Typography.Link>
					<Typography.Link onClick={() => openSetPriceDrawer(record)}>设置价格</Typography.Link>
				</Space>
			)
		},
		{
			title: '客户名称',
			dataIndex: 'name',
			render: (value: string, record: ICustomerData, index: number) => (
				<Form.Item
					name="name"
					rules={[
						({ getFieldValue }) => ({
							validator(_, value) {
								const existNotSet = //  是否未设置价格
									!getFieldValue('customerScope')?.[index]?.priceConfigList?.every(
										(j: ICustomerData) =>
											j.directOrder !== void 0 &&
											j.coefficient !== void 0 &&
											j.isPriceVisible !== void 0
									)
								if (existNotSet) {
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
				const { id } = record
				const { customerScope } = form.getFieldsValue()
				const priceConfigList = customerScope?.find((i: ICustomerData) => i.id === id)?.priceConfigList
				const existNotSet =
					priceConfigList?.findIndex((i: ISetPriceData) => i.isPriceVisible === undefined) > -1 ||
					!(priceConfigList?.length > 0)
				const allSetTrue = priceConfigList?.every((i: ISetPriceData) => i.isPriceVisible === 1)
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
				const { id } = record
				const { customerScope } = form.getFieldsValue()
				const priceConfigList = customerScope?.find((i: ICustomerData) => i.id === id)?.priceConfigList
				const existNotSet =
					priceConfigList?.findIndex((i: ISetPriceData) => i.directOrder === undefined) > -1 ||
					!(priceConfigList?.length > 0)
				const allSetTrue = priceConfigList?.every((i: ISetPriceData) => i.directOrder === 1)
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
				const { id } = record
				const { customerScope } = form.getFieldsValue()
				const priceConfigList = customerScope?.find((i: ICustomerData) => i.id === id)?.priceConfigList
				const existNotSet =
					priceConfigList?.findIndex((i: ISetPriceData) => i.coefficient === undefined) > -1 ||
					!(priceConfigList?.length > 0)
				const allSetTrue = priceConfigList?.every((i: ISetPriceData) => Number(i.coefficient) === 1)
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
