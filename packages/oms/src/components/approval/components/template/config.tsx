import { listOrgUserTree } from '@/api/approval'
import { Schema } from '@/components/form-render'

const schema: (e: Partial<{ needToAppointNextNodeAssignee: boolean }>) => Schema = e => {
	const { needToAppointNextNodeAssignee } = e
	const nextNodeAssigneeListHide = `{{ !((${!!needToAppointNextNodeAssignee} === true && Math.floor(formData.actionType) === 1) || Math.floor(formData.actionType) === 4)  }}`
	return {
		type: 'object',
		displayType: 'row',
		labelCol: 2,
		fieldCol: 22,
		colon: false,
		properties: {
			actionType: {
				width: '100%',
				type: 'string',
				title: '审批动作',
				widget: 'radio',
				rules: [{ required: true, message: '请选择审批动作' }]
			},
			registeredProjectCode: {
				width: '100%',
				type: 'object',
				title: '请选择已登录的项目',
				widget: 'opptySelect',
				hidden: true,
				rules: [{ required: true, message: '请选择已登录的项目' }]
			},
			fileList: {
				width: 840,
				type: 'array',
				title: '附件',
				widget: 'inlineUpload',
				hidden: true,
				tooltip:
					'支持.cdr、.pdf、.doc、.docx、.jpg、.jpeg、.png、.xls、.xlsx、.zip、.dwg、.ahus单文件最大50MB、多文件整包最大100MB。',
				props: {
					multiple: true,
					accept: '.cdr,.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.dwg,.ahus'
				}
				// rules: [{ required: true, message: '请上传附件' }]
			},
			content: {
				width: '100%',
				type: 'string',
				title: '审批意见 ',
				placeholder: '请输入审批意见',
				widget: 'textArea',
				max: 500,
				props: {
					showCount: true
				}
			},
			nextNodeAssigneeList: {
				width: '100%',
				type: 'array',
				title: '审批处理人 ',
				placeholder: '请选择下个节点审批处理人',
				widget: 'treeSelect',
				hidden: nextNodeAssigneeListHide,
				dependencies: ['actionType'],
				rules: [{ required: true, message: '请选择下个节点审批处理人' }],
				props: {
					allowClear: true,
					treeCheckable: true,
					fieldNames: {
						label: 'name',
						value: 'id'
					},
					treeNodeFilterProp: 'name'
				}
			}
		}
	}
}

interface ListProps {
	id: number | string
	name: string
	userList?: { id: number; nickname: string }[]
	children?: ListProps[]
}

const listHandle: (arr?: ListProps[]) => ListProps[] | undefined = arr => {
	const list = arr
		?.map(e => {
			const { id, name, children: childrenCopy, userList } = e
			const users = userList?.map(e => ({ id: e.id, name: e.nickname }))
			const children = [
				...(listHandle(childrenCopy?.map(e => ({ ...e, disableCheckbox: true }))) ?? []),
				...(users ?? [])
			]
			if (children.length === 0) {
				return void 0
			}
			return {
				id: `0${id}`,
				name,
				disableCheckbox: true,
				children
			}
		})
		.filter(Boolean) as ListProps[]
	return list
}

const getUserTree = (assignOrg?: number, assignPost?: number) => {
	return new Promise((resolve, reject) => {
		const params = {
			orgQueryType: 1,
			userQueryType: 1,
			appointOrgId: assignOrg,
			appointPostCodeList: assignPost ? [assignPost] : null
		}
		listOrgUserTree(params).then(({ data }) => {
			const list = listHandle(data)
			resolve(list)
		})
	})
}

export { schema, getUserTree }
