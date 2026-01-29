import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import React, { ChangeEvent } from '@shared/deps/react'
import { formatTime, getDictInfo } from '@/utils/common'
import { Popover } from '@shared/deps/antd'

const dict = await getDictInfo('commodity_product_line_value,commodity_property_type', void 0, void 0, true)

const schema: Schema = {
	type: 'project',
	displayType: 'row',
	column: 4,
	labelCol: 6,
	fieldCol: 18,
	properties: {
		nameAllLike: {
			type: 'string',
			title: '属性名称',
			placeholder: '请输入属性名称',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		productLine: {
			type: 'string',
			title: '产品线',
			placeholder: '请选择产品线',
			widget: 'select',
			props: {
				allowClear: true,
				options: dict?.commodity_product_line_value
			}
		},
		type: {
			type: 'string',
			title: '属性类型',
			placeholder: '请选择属性类型',
			widget: 'select',
			props: {
				allowClear: true,
				options: dict?.commodity_property_type
			}
		},
		btn: {
			type: 'html',
			fieldCol: 24,
			widget: 'searchBtnPage'
		}
	}
}

const columns: (config: { Operate: React.FC<Columns> }) => ColumnsType<Columns> = ({ Operate }) => [
	{
		width: 60,
		dataIndex: '',
		title: '序号',
		render: (_, __, index) => <>{index + 1}</>
	},
	{
		dataIndex: '',
		title: '操作',
		render: (_, props) => {
			return <Operate {...props} />
		}
	},
	{
		dataIndex: 'productLine',
		title: '产品线',
		render: (value, record) => {
			return dict?.commodity_product_line_value.find((item: { value: string }) => item.value === value)?.label
		}
	},
	{
		dataIndex: 'type',
		title: '属性类型',
		render: (value, record) => {
			return dict?.commodity_property_type.find((item: { value: string }) => item.value === value)?.label
		}
	},
	{
		dataIndex: 'name',
		title: '属性名称'
	},
	{
		dataIndex: 'itemValueList',
		title: '属性值',
		ellipsis: true,
		render: (value: string[]) => (
			<Popover content={value} placement="topLeft">
				{value.join('，')}
			</Popover>
		)
	},
	{
		width: 180,
		dataIndex: 'createdTime',
		title: '创建时间',
		render: value => {
			return formatTime(value)
		}
	}
]

// type 1.查看 2.创建 3.编辑
const schemaConfig: (config: { type: number }) => Schema = ({ type }) => ({
	type: 'object',
	displayType: 'row',
	labelCol: 6,
	fieldCol: 18,
	properties: {
		a: {
			type: 'string',
			title: '属性名称',
			placeholder: '请输入属性名称',
			required: true,
			readOnly: type === 1,
			rules: CN_BOOLEAN
		},
		bussnesLine: {
			type: 'string',
			title: '产品线',
			placeholder: '请选择产品线',
			widget: 'select',
			readOnly: type !== 2,
			props: {
				allowClear: true
			}
		},
		attrType: {
			type: 'string',
			title: '属性类型',
			placeholder: '请选择属性类型',
			widget: 'select',
			readOnly: type !== 2,
			props: {
				allowClear: true
			}
		},
		attr: {
			type: 'array',
			title: '属性值',
			widget: 'tags',
			required: true,
			readOnly: type === 1
		}
	}
})

export { dict, schema, columns, schemaConfig }
