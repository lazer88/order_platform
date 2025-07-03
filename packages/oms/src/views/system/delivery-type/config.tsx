import AuthWrapper from '@/components/auth-wrapper'
import { Schema } from '@/components/form-render'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
// import { Schema } from '@shared/deps/form-render';

type LocationState = {
	search: object
	pagination: object
}

type Columns = {
	id: number
	statusActionList: any
	deliveryType?: number
	deliveryMethod?: string
	usageConditions?: string
	establish?: string
	creationTime?: string
}

export const useConditionList: Record<number, string> = {
	1: '公司类型',
	2: '客户类型',
	3: '指定公司'
}

// 搜索表单
const searchSchema: Schema = {
	type: 'object',
	displayType: 'row',
	column: 4,
	properties: {
		fileType: {
			type: 'number',
			title: '文件类型',
			placeholder: '请选择文件类型',
			widget: 'select',
			props: {
				allowClear: true,
				options: []
			}
		},
		searchBtn: {
			width: '75%',
			// width: user.customerType !== 1 ? undefined : '100%',
			type: 'html',
			widget: 'searchBtnPage'
		}
	}
}

type DictProps = Record<string, { label: string; value: number }[] | any>

const key = 'order_delivery_method,order_delivery_type,admin_customer_type,customer_type'

export const dict = await DictHandler(key, { structure: ObjectMapStructure, valueToNumber: true })

// 查看表单
const detailSchema: Schema = {
	type: 'object',
	displayType: 'row',
	properties: {
		deliveryType: {
			type: 'number',
			title: '配送类型名称',
			placeholder: '请选择配送类型名称',
			widget: 'select',
			props: {
				allowClear: true,
				options: dict.map.order_delivery_type,
				popupClassName:'popselect'
			},
			rules: [{ required: true, message: '请选择配送类型名称' }],
			// width: '100%'
			fieldCol: 18
		},
		deliveryMethodList: {
			type: 'array',
			title: '配送方式',
			placeholder: '请选择配送方式',
			widget: 'cascader',
			props:{
				className:'popcascc',
				options: dict.map.order_delivery_method,
				allowClear: true,
				// showSearch: true,
				multiple: true,
				
				popupClassName:'popcasc'
			},
			// widget: 'select',
			// props: {
			// 	allowClear: true,
			// 	options: dict.map.order_delivery_method,
			// 	mode: 'multiple',
			// 	
			// },
			rules: [{ required: true, message: '请选择配送方式' }],
			fieldCol: 18
		},
		useCondition: {
			type: 'number',
			title: '使用条件',
			widget: 'conditionsDom',
			props: {
				defaultValue: 1
			},
			rules: [{ required: true, message: '' }],
			fieldCol: 18
		}
	}
}

// 表格
const tabColumns: (
	operationsRender: (_: undefined, obj: Columns) => JSX.Element
) => ColumnsType<Columns> = operationsRender => [
	{
		title: '序号',
		dataIndex: 'index',
		render: (_, __, i) => i + 1,
		width: '60px'
	},
	{
		title: '操作',
		dataIndex: 'statusActionList',
		render: operationsRender,
		width: '104px'
	},
	{
		title: '配送类型',
		dataIndex: 'deliveryType',
		render: v => {
			return (
				<span
					style={{
						padding: '1px 6px',
						color: '#503fa6',
						background: '#edecf6',
						border: '1px solid #503fa6',
						borderRadius: '2px'
					}}
				>
					{dict?.order_delivery_type?.[v]}
				</span>
			)
		}
	},
	{
		title: '配送方式',
		dataIndex: 'deliveryMethodList',
		render: v => {
			return v.map((item: any, index: number) => {
				return (
					<span key={index}>
						{dict?.order_delivery_method?.[item]}
						{index !== v.length - 1 ? '，' : ''}
					</span>
				)
			})
		}
	},
	{
		title: '使用条件',
		dataIndex: 'useCondition',
		render: v => {
			return useConditionList[v]
		}
	},
	{
		title: '创建人',
		dataIndex: 'createdByName',
		render: v => {
			return v
		}
	},
	{
		title: '创建时间',
		dataIndex: 'createdTime',
		render: v => {
			return dayjs(v).format('YYYY-MM-DD HH:mm:ss')
		},
		sorter: (a: any, b: any) => {
			let aTime = +new Date(a.createdTime)
			let bTime = +new Date(b.createdTime)
			return aTime - bTime
		},
	},
	{
		title: '更新人',
		dataIndex: 'updatedByName',
		render: v => {
			return v
		}
	},
	{
		title: '更新时间',
		dataIndex: 'updatedTime',
		render: v => {
			return dayjs(v).format('YYYY-MM-DD HH:mm:ss')
		},
		sorter: (a: any, b: any) => {
			let aTime = +new Date(a.updatedTime)
			let bTime = +new Date(b.updatedTime)
			return aTime - bTime
		},
	}
]

export type { LocationState, Columns }
export { searchSchema, tabColumns, detailSchema }
