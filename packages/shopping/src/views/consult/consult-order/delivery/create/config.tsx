import { Schema } from '@/components/form-render'
import { showStringByLength } from '@/utils/common'
import { TableColumnType } from '@shared/deps/antd'
import { CONSULT_PROJECT_STATUS_COLOR } from '../order-delivery/config'

export const deliveryProjectSearchSchema: Schema = {
	projectNameLike: {
		type: 'string',
		title: '项目名称',
		widget: 'input',
		placeholder: '请输入项目名称',
		props: {
			maxLength: 100
		}
	},
	projectCodeLike: {
		type: 'string',
		title: '项目编码',
		widget: 'input',
		placeholder: '请输入项目编码',
		props: {
			maxLength: 100
		}
	}
}

export const deliveryProjectChooseColumn: (dict: any) => TableColumnType<any>[] = dict => {
	return [
		{
			title: '序号',
			width: 60,
			// align: 'right',
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '项目名称',
			dataIndex: 'name',
			render: (text: string) => <div style={{ color: '#333333' }}>{showStringByLength(text, 12) ?? '--'}</div>
		},
		{
			title: '项目编码',
			dataIndex: 'projectCode',
			render: text => <div style={{ color: '#333333' }}>{text || '--'}</div>
		},
		{
			title: '项目类型',
			dataIndex: 'projectType',
			render: (text: number) => <div style={{ color: '#333333' }}>{dict?.oppty_project_type[text] ?? '--'}</div>
		},
		{
			title: '项目状态',
			dataIndex: 'projectStatus',
			render: (value, record, index) => {
				if (value) {
					const text = dict?.oppty_project_status?.[value]

					if (text) {
						return (
							<div style={{ display: 'flex', flexDirection: 'column' }}>
								<span style={{ color: CONSULT_PROJECT_STATUS_COLOR[text], fontWeight: 600 }}>
									{text}
								</span>
							</div>
						)
					}
				}
				return '--'
			}
		}
	]
}

export const DELIVERY_CREATE_FORM_LIST_NAME = 'consult'

// 选择产品系列
export const deliverySelectProductColumns: TableColumnType<any>[] = [
	{
		title: '产品大类',
		dataIndex: 'productType',
		render: v => v || '--'
	},
	{
		title: '产品小类',
		dataIndex: 'productSmallType',
		render: v => v || '--'
	},
	{
		title: '产品系列',
		dataIndex: 'productSeries',
		render: v => v || '--'
	}
]

// 备品备件
export const SPARE_PARTS_NAME = {
	ALL_NAME: '备品备件/备品备件/备品备件',
	SHORT_NAME: '备品备件'
}
export const deliverySelectProductKeys = deliverySelectProductColumns.map(item => item.dataIndex)
