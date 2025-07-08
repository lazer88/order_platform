import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '@/components/form-render/interface'
type opptyType = {
	name: string
	code: string
	type: string
	status: number
}
export const schema = {
	nameLike: {
		type: 'string',
		placeholder: '请输入商机名称',
		title: '商机名称'
	},
	projectCodeLike: {
		title: '项目编号',
		placeholder: '请输入项目编号',
		type: 'string'
	}
}
export const getColumns = (dict: any) => {
    
	const columns: ColumnsType<opptyType> = [
		{
			title: '序号',
			width: 60,
			align: 'center',
			render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
		},
		{
			title: '商机名称',
			dataIndex: 'name'
		},
		{
			title: '项目编号',
			dataIndex: 'projectCode'
		},
		{
			title: '项目类型',
			dataIndex: 'projectType',
			render: text => (text ? dict?.oppty_project_type[text] : '')
		},
		{
			title: '项目状态',
			dataIndex: 'projectStatus',
			render: text => (text ? dict?.oppty_project_status[text] : '')
		}
	]
	return columns
}
