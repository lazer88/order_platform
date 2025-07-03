import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '../form-render/interface'
import { Columns, SchemaConfig } from './interface'
import { formatTime } from '@/utils/common'

const actionConfig: { [key: string]: string } = {
	'1.0': '同意',
	'1.1': '批准通过',
	'1.2': '共同跟进',
	'1.3': '经评估批准通过',
	'1.4': '不同意',
	'1.5': '经评估同意',
	'2.0': '驳回',
	'2.1': '未批准',
	'3.0': '不同意'
}

const actionConfigList: Record<string, string[]> = {
	blank: [],
	default: ['1.0', '2.0'],
	trans_regional_projects: ['1.0', '2.0'],
	file_upload: ['1.0', '2.0'],
	cross_region_reply: ['1.0', '1.4', '1.2', '1.5'],
	cross_region_final_jude: ['1.1', '1.2', '1.3', '2.1', '2.0'],
	cross_region_material_reply: ['1.0', '3.0']
}

const schema: (config: SchemaConfig) => Schema = config => {
	const { labelWidth, formKey, businessType, needToAppointNextNodeAssignee } = config
	return {
		type: 'object',
		displayType: 'row',
		labelCol: 3,
		fieldCol: 21,
		properties: {
			actionType: {
				width: '100%',
				type: 'string',
				title: '审批动作',
				widget: 'radio',
				rules: [{ required: true, message: '请选择审批动作' }],
				props: {
					options: Object.keys(actionConfig)
						.map(e => ({ label: actionConfig[e], value: e }))
						.filter(e => actionConfigList[formKey]?.includes(e.value))
				}
			},
			registeredProjectCode: {
				width: '100%',
				type: 'object',
				title: '请选择已登录的项目',
				widget: 'oppty',
				hidden: `{{'${formKey}' !== 'cross_region_reply' || !formData.actionType || formData.actionType === '1.0'}}`,
				rules: [{ required: true, message: '请选择已登录的项目' }]
			},
			fileList: {
				width: 840,
				type: 'array',
				title: '附件',
				widget: 'inlineUpload',
				hidden: `{{!('${formKey}' === 'file_upload' || ('${formKey}' === 'cross_region_reply' && formData.actionType && formData.actionType !== '1.0'))}}`,
				description: '支持.doc,.docx,.pdf,.jpg,.jpeg,.png,单文件最大10MB、多文件整包最大100MB。',
				props: {
					multiple: true,
					accept: '.doc,.docx,.pdf,.jpg,.jpeg,.png'
				},
				rules: [{ required: formKey === 'file_upload', message: '请上传附件' }]
			},
			content: {
				width: '100%',
				type: 'string',
				title: '审批意见',
				placeholder: '请输入审批意见',
				widget: 'textArea',
				hidden: !formKey || formKey === 'blank',
				max: 500,
				required: `{{('${formKey}' === 'cross_region_reply') || formData.actionType === '2.0' || formData.actionType === '2.1' || formData.actionType === '3.0' || ('${formKey}' === 'default' && ('${businessType}' === 'need_opt'))}}`,
				props: {
					showCount: true,
					style: {
						flex: 'auto'
					}
				}
			},
			nextNodeAssigneeList: {
				width: '100%',
				type: 'array',
				title: '审批处理人',
				placeholder: '请选择下个节点审批处理人',
				widget: 'treeSelect',
				hidden: `{{!(formData.actionType === '1.0' && ${needToAppointNextNodeAssignee} === true)}}`,
				rules: [{ required: true, message: '请选择下个节点审批处理人' }],
				props: {
					allowClear: true,
					treeCheckable: true,
					fieldNames: {
						label: 'name',
						value: 'id'
					}
				}
			}
		}
	}
}

const columns: ColumnsType<Columns> = [
	{
		title: '序号',
		dataIndex: 'no',
		render: (value, obj, index) => index + 1
	},
	{
		title: '审批节点名称',
		dataIndex: 'taskName'
	},
	{
		title: '审批人',
		dataIndex: 'assigneeName'
	},
	{
		title: '审批结果',
		dataIndex: 'actionName'
	},
	{
		title: '审批意见',
		dataIndex: 'content'
	},
	{
		title: '审批时间',
		dataIndex: 'createdTime',
		render: value => formatTime(value)
	}
]

export { actionConfig, schema, columns }
