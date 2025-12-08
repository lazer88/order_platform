import { ColumnsType, Form, Input, InputNumber, Popconfirm, Popover, Typography } from '@shared/deps/antd'
import type { TProductColumns } from './types.ts'
import { Schema } from 'form-render'

export const tableListKey = 'deviceDetailDTOList'

const getFormItem = (
	index: number,
	keyName: string,
	min: number,
	max: number,
	initialValue?: string | number,
	setFlag?: (flag: number | ((flag: number) => number)) => void
) => {
	return (
		<Form.Item
			name={[index, keyName]}
			rules={[
				{
					required: min !== 0,
					message: '请输入金额'
				},
				min === 0
					? {
							pattern: /^(([0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/,
							message: '请输入正确金额，精确到两位小数'
					  }
					: {
							pattern: /^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/,
							message: '请输入正确金额，精确到两位小数'
					  },
				{
					validator: async (_rule: any, value: any) => {
						if (value == null || value === '') return Promise.resolve(value)
						if (value * 1 > 10000000) {
							return Promise.reject(new Error('金额最大为10000000'))
						} else {
							return Promise.resolve(value)
						}
					}
				}
			]}
			initialValue={initialValue as any}
		>
			<InputNumber onBlur={() => setFlag?.(flag => flag + 1)} min={min} max={max} />
		</Form.Item>
	)
}

// 盾安产品列表列配置
export const productColumns = (
	delItem?: (index: number) => void,
	showTablePrice?: boolean,
	setFlag?: (flag: number | ((flag: number) => number)) => void
): ColumnsType<TProductColumns> => {
	const cols: ColumnsType<TProductColumns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'index',
			render: (_value, record, index) => (
				<div>
					{index + 1}
					<Form.Item noStyle name={[index, 'series']} initialValue={(record as any).series}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item noStyle name={[index, 'deviceDetailId']} initialValue={(record as any).deviceDetailId}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item
						noStyle
						name={[index, 'greeCommodityModel']}
						initialValue={(record as any).greeCommodityModel}
					>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item noStyle name={[index, 'deviceNum']} initialValue={(record as any).deviceNum}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item noStyle name={[index, 'unitModel']} initialValue={(record as any).unitModel}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item noStyle name={[index, 'productType']} initialValue={(record as any).productType}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item noStyle name={[index, 'deliveryTime']} initialValue={(record as any).deliveryTime}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item noStyle name={[index, 'ratedAirflow']} initialValue={(record as any).ratedAirflow}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item noStyle name={[index, 'quantity']} initialValue={(record as any).quantity}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item noStyle name={[index, 'factoryForm']} initialValue={(record as any).factoryForm}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
					<Form.Item noStyle name={[index, 'factoryPrice']} initialValue={(record as any).factoryPrice}>
						<Input style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
				</div>
			)
		},
		{
			title: '操作',
			width: 100,
			render: (_value: any, _record: any, index: number) => (
				<Popconfirm title="确认取消?" onConfirm={() => delItem && delItem(index)}>
					<Typography.Link type="danger">删除</Typography.Link>
				</Popconfirm>
			)
		},
		{
			title: '机组名称（系列）',
			width: 160,
			dataIndex: 'series',
			ellipsis: { showTitle: true },
			render: (value: any) =>
				value ? (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				) : (
					'/'
				)
		},
		{
			title: '设备编号',
			width: 140,
			dataIndex: 'deviceNum',
			ellipsis: { showTitle: true },
			render: (value: any) =>
				value ? (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				) : (
					'/'
				)
		},
		{
			title: '机组型号',
			width: 140,
			dataIndex: 'unitModel',
			ellipsis: { showTitle: true },
			render: (value: any) =>
				value ? (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				) : (
					'/'
				)
		},
		{
			title: '产品类型',
			width: 140,
			dataIndex: 'productType',
			render: (value: any) => (
				<span style={{ fontWeight: 'bold', color: value == 1 ? '#45AF2E' : value == 2 ? '#F1761C' : '#000' }}>
					{!value ? '/' : value == 1 ? '标准' : '非标'}
				</span>
			)
		},
		{
			title: '货期（天）',
			width: 140,
			dataIndex: 'deliveryTime',
			render: (value: any) => value ?? '/'
		},
		{
			title: '额定风量（m³/h)',
			width: 140,
			dataIndex: 'ratedAirflow',
			render: (value: any) => value ?? '/'
		},
		{
			title: '数量',
			width: 140,
			dataIndex: 'quantity',
			render: (value: any) => value ?? '/'
		},
		{
			title: '出厂形式',
			width: 140,
			dataIndex: 'factoryForm',
			render: (value: any) => (value ? value : '/')
		},
		...(showTablePrice
			? [
					{
						title: '机组价格（含税）元/台',
						width: 140,
						dataIndex: 'unitPriceInclTax',
						render: (text: any, _record: any, index: number) =>
							getFormItem(index, 'unitPriceInclTax', 0, 10000000, text)
					},
					{
						title: '电气价格（含税）元/台',
						width: 140,
						dataIndex: 'unitElectricalPriceInclTax',
						render: (text: any, _record: any, index: number) =>
							getFormItem(index, 'unitElectricalPriceInclTax', 0, 10000000, text)
					},
					{
						title: '散件拼装费（含税）',
						width: 140,
						dataIndex: 'unitSparePartsPriceInclTax',
						render: (text: any, _record: any, index: number) =>
							getFormItem(index, 'unitSparePartsPriceInclTax', 0, 10000000, text)
					},
					{
						title: '机组汇总单价（含税）元/台',
						width: 140,
						dataIndex: 'totalUnitPriceInclTax',
						render: (text: any, _record: any, index: number) =>
							getFormItem(index, 'totalUnitPriceInclTax', 0, 1000000000, text)
					},
					{
						title: '小计（含税）元',
						width: 140,
						dataIndex: 'subtotalInclTax',
						render: (text: any, _record: any, index: number) =>
							getFormItem(index, 'subtotalInclTax', 0, 1000000000, text, setFlag)
					},
					{
						title: '拼装费总价（含税）元',
						width: 140,
						dataIndex: 'assemblyFeeTotalInclTax',
						render: (text: any, _record: any, index: number) =>
							getFormItem(index, 'assemblyFeeTotalInclTax', 0, 10000000, text, setFlag)
					}
			  ]
			: []),
		// {
		// 	title: '出厂价（元/台）',
		// 	width: 140,
		// 	dataIndex: 'factoryPrice',
		// 	render: (value: any) => value ?? '/'
		// }
	]
	return cols
}

// 盾安产品其他信息
export const productFormConfig = () => {
	const schema: Schema = {
		type: 'object',
		labelCol: 8,
		fieldCol: 17,
		column: 2,
		displayType: 'row',
		properties: {
			requestValidityPeriod: {
				type: 'number',
				title: '询价单的有效期（月）',
				placeholder: '请输入',
				required: true,
				extra: '自输出之日起',
				rules: comRule(),
				max: 1000,
				min: 1
			},
			quoteIncludesTax: {
				type: 'number',
				title: '本报价单含税',
				required: true,
				placeholder: '请选择',
				extra: '含简易包装费、运费；',
				// rules: comRule(),
				max: 100,
				min: 0,
				props: {
					precision: 2,
					addonAfter: '%'
				}
			},
			additionalNotes: {
				type: 'string',
				widget: 'textArea',
				title: '补充说明',
				max: 500,
				placeholder: '请输入'
			}
		}
	}
	return schema
}

const comRule = (required: boolean = true) => {
	return [
		{
			required: required,
			message: ''
		},
		{
			validator: (_: any, value: any) => {
				if (!value && !required) return true
				if (/^[1-9]\d*$/.test(value)) {
					return true
				} else {
					return false
				}
			},
			message: '请输入正整数'
		}
	]
}
