import { Schema } from '@/components/form-render'
import NumberControl from '@/components/number-control'
import OverLine from '@/components/overLine'
import { toPrice } from '@/utils/common'
import { FormDatasColumns } from '@/views/order-center/order/detail/components/common'
import { Form } from '@shared/deps/antd'
import { RangePickerProps } from 'antd/lib/date-picker'
import { isNull } from '@shared/deps/lodash'
import dayjs from '@shared/deps/dayjs'
export const baseColumns: FormDatasColumns = [
	{
		value: 'create_user',
		label: '创建人：',
		span: 8,
		render: (value: string) => {
			return <OverLine overLine={1}>{value}</OverLine>
		}
	},
	{
		value: 'custom_name',
		label: '客户名称：',
		span: 8,
		render: (value: string) => {
			return <OverLine overLine={1}>{value}</OverLine>
		}
	},
	{
		value: 'supplierName',
		label: '供货方：',
		span: 8,
		render: (value: string) => {
			return <OverLine overLine={1}>{value}</OverLine>
		}
	}
]
export const disabledDate: RangePickerProps['disabledDate'] = current => {
	return current && current < dayjs().endOf('day')
}

export const planChooseGoodsColumn = [
	{
		title: '序号',
		dataIndex: 'id',
		width: '60px',
		fixed: true,
		render: (text: string, _: any, index: number) => <>{index + 1}</>
	},
	{
		title: '型号',
		dataIndex: 'commodityModel',
		render: (v: string) => v || '--'
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode',
		render: (v: string) => v || '--'
	},
	{
		title: '单位',
		dataIndex: 'unit',
		render: (v: string) => v || '--'
	},
	{
		title: '供货期',
		dataIndex: 'deliveryPeriod',
		render: (v: string) => v || '--'
	},
	{
		title: '价格(元)',
		dataIndex: 'price',
		render: (text: number, record: any) => {
			if (isNull(text)) {
				return '--'
			}
			return (
				<div>
					{text && text !== 0 && record?.isPriceVisible ? (
						<span style={{ color: '#F1761C' }}>￥{toPrice(Number(text))}</span>
					) : (
						'￥--.--'
					)}
				</div>
			)
		}
	},
	{
		title: '价格类型',
		dataIndex: '',
		render: (text: number, record: any) => {
			if (isNull(record.price)) {
				return '暂无价格'
			} else {
				return '基准价'
			}
		}
	},
	{
		title: '选择数量',
		dataIndex: 'adjustQty',
		render: (text: string, record: any, index: number) => (
			<Form.Item noStyle shouldUpdate>
				{form => {
					const v = form.getFieldValue([record.commodityId, 'adjustQty']) ?? 1
					return (
						<Form.Item name={[record.commodityId, 'adjustQty']} initialValue={1}>
							<div key={record.commodityId}>
								<>
									<NumberControl
										type="list"
										value={v}
										onChange={(vv: number) =>
											form.setFieldValue([record.commodityId, 'adjustQty'], vv)
										}
									/>
								</>
							</div>
						</Form.Item>
					)
				}}
			</Form.Item>
		)
	}
]

export const planChooseGoodsSchema: Schema = {
	commodityModelFuzzy: {
		type: 'string',
		title: '商品型号',
		max: 100,
		widget: 'input',
		placeholder: '请输入商品型号',
		props: {
			allowClear: true
		}
	},
	commodityCodeFuzzy: {
		type: 'string',
		title: '商品编码',
		max: 100,
		widget: 'input',
		placeholder: '请输入商品编码',
		props: {
			allowClear: true
		}
	}
}
