import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { useSetState } from '@shared/deps/ahooks'
import { Modal, ModalProps } from '@shared/deps/antd'
import React, { useEffect, useRef } from '@shared/deps/react'
import { MyModuleProps } from '@shared/src/views/consult/consult-order/futures/detail'
// import { MyModuleProps } from '../../consult-order/futures/detail'

export default function index(props: MyModuleProps) {
	const machineForm = useRef<FormInstance>(null) // 机组表单
	const schema: Schema = {
		type: 'object',
		labelCol: 5,
		fieldCol: 19,
		column: 1,
		displayType: 'row',
		properties: {
			assign: {
				width: '100%',
				type: 'number',
				title: '选择处理人',
				placeholder: '请选择接单人员',
				widget: 'treeSelect',
				rules: [{ required: true, message: '请选择接单人员' }],
				props: {
					allowClear: true,
					showSearch: true,
					// treeCheckable: true,
					treeNodeFilterProp: 'label',
					fieldNames: {
						label: 'label',
						value: 'id'
					},
					treeData: props?.orgList ?? []
				}
			}
		}
	}
	useEffect(() => {
		if (!props.open) {
			machineForm.current?.resetFields()
		}
	}, [props.open])
	return (
		<Modal
			{...props}
			onOk={() => {
				machineForm.current?.validateFields().then(res => {
					console.log('res', res)
					props?.enterForm?.(res)
				})
			}}
		>
			<FormRender ref={machineForm} schema={schema}></FormRender>
		</Modal>
	)
}
