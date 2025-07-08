import { Schema } from '@/components/form-render'
import { getDeliveryCategoryTreeInfo } from './utils'
import { Cascader, Popover, Table, Tooltip, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { Columns, FailCommodity, Property, Speci } from './interface'
import Template from '@/components/template'

const categoryOptions = await getDeliveryCategoryTreeInfo()

const schema: Schema = {
	type: 'object',
	displayType: 'row',
	labelCol: 8,
	fieldCol: 16,
	column: 4,
	properties: {
		categoryIdList: {
			type: 'array',
			title: '类目',
			placeholder: '请选择类目',
			widget: 'cascader',
			props: {
				allowClear: true,
				showSearch: true,
				multiple: true,
				maxTagCount: 3,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				showCheckedStrategy: Cascader.SHOW_CHILD,
				options: categoryOptions
			}
		},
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
		},
		searchBtnPage: {
			type: 'html',
			widget: 'searchBtnPage',
			fieldCol: 24
		}
	}
}

const pagination = {
	page: 1,
	size: 10
}

const columns: ColumnsType<Partial<Columns>> = [
	{
		fixed: true,
		width: 60,
		title: '序号',
		render: (value, _, index) => {
			return index + 1
		}
	},
	{
		title: '商品类目',
		dataIndex: 'categoryPathName',
		ellipsis: {
			showTitle: true
		},
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value || '--'}
				</Popover>
			)
		}
	},
	{
		title: '商品型号',
		dataIndex: 'commodityModel',
		render: value => value || '--'
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode',
		render: (v: string) => v || '--'
	}
]

const specificationColumns: ColumnsType<Partial<Speci>> = [
	{
		title: '商品规格',
		dataIndex: 'displayName',
		width: 200,
		render: v => {
			return (
				<Template open={!!v} fillers={'--'}>
					<Typography.Text ellipsis={{ tooltip: v }}>{v}</Typography.Text>
				</Template>
			)
		}
	},
	{
		title: '',
		dataIndex: 'propertyList',
		ellipsis: {
			showTitle: false
		},
		render: (value: Partial<Property>[]) => {
			const content = value
				?.map(item => `属性名称：${item.propertyName ?? '--'}、属性值：${item.propertyValue ?? '--'}`)
				.join('，')
			return (
				<Template open={!!content} fillers={'--'}>
					<Tooltip title={content}>{content}</Tooltip>
				</Template>
			)
		}
	}
]

const failMapping = {
	1: '分组已不存在',
	2: '常购分组已满',
	3: '常购分组商品已满'
}

const failCommodityColumns: ColumnsType<Partial<FailCommodity>> = [
	{
		width: 70,
		title: '序号',
		render: (text, _, index) => <>{index + 1}</>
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
		title: '规格',
		dataIndex: 'speci',
		render: value => {
			return (
				<Template open={!!value} fillers={'--'}>
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				</Template>
			)
		}
	}
]

export { schema, pagination, columns, specificationColumns, failMapping, failCommodityColumns }
