import { Form, Input, InputNumber, Popover, Switch, Typography } from '@shared/deps/antd'
import { IBasicCommodityItem } from '../../../interface'

export const getSelectSchema = (cateOptions: any) => {
	return {
		categoryIdList: {
			title: '商品类目',
			type: 'array',
			widget: 'cascader',
			cellSpan: 2,
			placeholder: '请选择商品类目',
			props: {
				multiple: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				options: cateOptions,
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/'),
				showArrow: true,
				showSearch: true
			}
		},
		model: {
			title: '型号',
			type: 'string',
			placeholder: '请输入型号',
			max: 100
		},
		code: {
			title: '商品编码',
			type: 'string',
			placeholder: '请输入商品编码',
			max: 100
		}
	}
}

//  已选商品列表搜索表单
export const getCommodityPriceColumns = (
	businessClassification: number,
	deleteCommodity: (record: IBasicCommodityItem) => void,
	checkPricingCode: (record: IBasicCommodityItem, key: number, value: string) => void,
	page: { page: number; size: number }
) => {
	const { page: currentPage, size } = page
	const columns = [
		{
			title: '序号',
			width: 60,
			render: (text: string, record: IBasicCommodityItem, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operate',
			width: 60,
			render: (text: string, record: IBasicCommodityItem, index: number) => (
				<Typography.Link style={{ color: 'red', cursor: 'pointer' }} onClick={() => deleteCommodity(record)}>
					删除
				</Typography.Link>
			)
		},
		{
			title: '商品类目',
			dataIndex: 'category',
			width: 200,
			ellipsis: {
				showTitle: true
			},
			render: (text: string) => (
				<Popover content={text} placement="top">
					{text}
				</Popover>
			)
		},
		{
			title: '型号',
			dataIndex: 'model',
			width: 200,
			ellipsis: {
				showTitle: true
			},
			render: (text: string) => (
				<Popover content={text} placement="top">
					{text}
				</Popover>
			)
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			width: 150,
			ellipsis: {
				showTitle: true
			},
			render: (text: string) => (
				<Popover content={text} placement="top">
					{text}
				</Popover>
			)
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: 150,
			render: (text: string) => <>{text ?? '--'}</>
		},
		{
			title: '单位',
			width: 60,
			dataIndex: 'unit'
		},
		{
			title: (
				<>
					<span style={{ color: '#FF5F67' }}> * </span>
					商品单价（元）
				</>
			),
			dataIndex: 'price',
			width: 150,
			render: (text: string, record: IBasicCommodityItem, index: number) => {
				const rowIndex = (currentPage - 1) * size + index
				return (
					<Form.Item
						name={[rowIndex, 'price']}
						rules={[
							{
								required: true,
								message: '请输入商品单价'
							}
						]}
						initialValue={text}
					>
						<InputNumber
							max={99999999.99}
							min={0}
							precision={2}
							placeholder="请输入"
							style={{ width: '130px' }}
						/>
					</Form.Item>
				)
			}
		},
		...(businessClassification === 2
			? [
				{
					title: (
						<>
							<span style={{ color: '#FF5F67' }}> * </span>
							采购单价（元）
						</>
					),
					width: 150,
					dataIndex: 'purchasePrice',
					render: (text: string, record: IBasicCommodityItem, index: number) => {
						const rowIndex = (currentPage - 1) * size + index
						return (
							<Form.Item
								name={[rowIndex, 'purchasePrice']}
								rules={[
									{
										required: true,
										message: '请输入采购单价'
									}
								]}
							>
								<InputNumber
									max={99999999.99}
									min={0}
									precision={2}
									placeholder="请输入"
									style={{ width: '130px' }}
								/>
							</Form.Item>
						)
					}
				}
			]
			: []),
		{
			title: '定价编码',
			width: 180,
			dataIndex: ' pricingCode',
			render: (text: string, record: IBasicCommodityItem, index: number) => {
				const rowIndex = (currentPage - 1) * size + index
				return (
					<Form.Item
						name={[rowIndex, 'pricingCode']}
					>
						<Input
							maxLength={100}
							placeholder="请输入"
							style={{ width: '160px' }}
							onBlur={(e) => {
								e.target.value && checkPricingCode(record, rowIndex, e.target.value)
							}}
						/>
					</Form.Item>
				)
			}
		},
	]
	return columns
}
