import { Schema } from '@/components/form-render'
import { Popover } from '@shared/deps/antd'
import { InfoCircleOutlined } from '@ant-design/icons'
import { IViewCustomerData } from '../../interface'

export const getSearchSchema = (
	cateOptions: any,
	versionOptions: { label: string; value: string }[],
	hasVersion: boolean
) => {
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
				options: cateOptions || [],
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/'),
				showArrow: true,
				showSearch: true
			}
		},
		modelAllLike: {
			title: '型号',
			type: 'string',
			placeholder: '请输入型号'
		},
		codeAllLike: {
			title: '商品编码',
			type: 'string',
			placeholder: '请输入商品编码'
		},
		version: {
			title: '版本',
			type: 'number',
			widget: 'select',
			hidden: !hasVersion,
			cellSpan: 1.5,
			props: {
				options: versionOptions || []
			}
		}
	}
}

export const columns = [
	{
		title: '序号',
		width: 80,
		render: (value: string, record: any, index: number) => <>{index + 1}</>
	},
	{
		title: '价格可见',
		dataIndex: 'isPriceVisible',
		width: 100,
		render: (value: number, record: IViewCustomerData) => (
			<span style={{ color: record.isPriceVisibleModifyFlag === 1 ? '#F1761C' : undefined }}>
				{value === 1 ? '是' : '否'}
			</span>
		)
	},
	{
		title: '可用于直接下单',
		dataIndex: 'directOrder',
		width: 150,
		render: (value: number, record: IViewCustomerData) => (
			<span style={{ color: record.directOrderModifyFlag === 1 ? '#F1761C' : undefined }}>
				{value === 1 ? '是' : '否'}
			</span>
		)
	},
	{
		title: '价格系数',
		width: 100,
		dataIndex: 'coefficient',
		render: (value: number, record: IViewCustomerData) => (
			<span style={{ color: record.coefficientModifyFlag === 1 ? '#F1761C' : undefined }}>
				{Number(value).toFixed(2)}
			</span>
		)
	},
	{
		title: '商品类目',
		width: 200,
		dataIndex: 'category',
		ellipsis: {
			showTitle: true
		},
		render: (value: string) => (
			<Popover content={value} placement="top">
				{value}
			</Popover>
		)
	},
	{
		title: '型号',
		width: 200,
		dataIndex: 'model',
		ellipsis: {
			showTitle: true
		},
		render: (value: string) => (
			<Popover content={value} placement="top">
				{value}
			</Popover>
		)
	},
	{
		title: '商品编码',
		width: 200,
		dataIndex: 'code',
		ellipsis: {
			showTitle: true
		},
		render: (value: string) => (
			<Popover content={value} placement="top">
				{value}
			</Popover>
		)
	},
	{
		title: '生产用编码',
		width: 150,
		dataIndex: 'productionCode',
		render: (value: string) => <>{value ?? '--'}</>
	},
	{
		title: (
			<div>
				<span style={{ marginRight: '8px' }}>商品单价(元)</span>
				<Popover content="基础【商品单价】结合【客户价格系数】的计算结果" placement="top">
					<InfoCircleOutlined style={{ cursor: 'pointer' }} />
				</Popover>
			</div>
		),
		width: 150,
		dataIndex: 'customerPrice'
	}
]

export const searchSchema: Schema = {}
