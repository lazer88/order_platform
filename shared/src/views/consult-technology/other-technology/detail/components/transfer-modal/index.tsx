import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { StoreState } from '@/store'
import { message, Modal, ModalProps } from 'antd'
import React, { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import UserAutoComplete from './userAutoComplete'
import ReactBus from '@/utils/react-bus'
import { transferUserTask } from '@/api/approval'
export type ModuleProps = {
	taskId?: string
	onOk?: () => void
	loading?: boolean
	onCancel?: () => void
	closeDrawer?: () => void
} & ModalProps
export default function index(props: ModuleProps) {
	const { user } = useSelector((store: StoreState) => store.counter)
	const formRef = useRef<FormInstance>(null)
	const [loading, setLoading] = useState(false)
	useEffect(() => {
		if (!props.open) {
			formRef?.current?.resetFields()
		}
	}, [props.open])
	const schema: Schema = {
		type: 'object',
		column: 1,
		labelWidth: 120,
		displayType: 'row',
		properties: {
			approvalName: {
				title: '当前审批人',
				default: user?.nickname,
				readOnly: true
			},
			transferName: {
				title: '转交给',
				widget: 'UserAutoComplete',
				type: 'object',
				rules: [
					{
						required: true,
						message: '请选择'
					}
				]
			},
			transferDes: {
				title: '转交说明',
				widget: 'textArea',
				placeholder: '请输入',
				max: 200
			}
		}
	}
	const submit = () => {
		formRef.current?.validateFields().then(async res => {
			console.log(res)
			try {
				setLoading(true)
				let result: any = await transferUserTask({
					assignee: res.transferName?.id,
					content: res.transferDes,
					taskId: props?.taskId
				})
				setLoading(false)
				if (!result.data) return
				message.success('转审成功！')
				// ReactBus.$emit('closeCurrentPage')
				props.onCancel?.()
				props.closeDrawer?.()
			} catch (error) {
				setLoading(false)
			}
		})
	}
	return (
		<Modal {...props} title="转他人审批" onOk={submit} okButtonProps={{ loading }}>
			<FormRender ref={formRef} schema={schema} widgets={{ UserAutoComplete }}></FormRender>
		</Modal>
	)
}
