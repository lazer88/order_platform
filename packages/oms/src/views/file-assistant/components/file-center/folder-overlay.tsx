import { delFileOrFolder, updateFolder } from '@/api/file-assistant'
import { useMemoizedFn } from 'ahooks'
import { Form, Input, Menu, Modal, Space, Typography } from 'antd'
import React, { useMemo } from 'react'

interface FCP {
	id: number
	name: string
	onUpdate: () => void
}

const Index: React.FC<Partial<FCP>> = props => {
	const [form] = Form.useForm()
	const [modalApi, modalContext] = Modal.useModal()
	const onUpdate = useMemoizedFn(() => {
		form.setFieldValue('name', props.name)
		modalApi.confirm({
			title: '编辑文件夹',
			type: 'info',
			width: 500,
			content: (
				<Form form={form}>
					<Form.Item
						label="文件夹名称"
						name="name"
						rules={[
							{ required: true, message: '请输入文件夹名称' },
							{ max: 25, message: '文件夹名称不能超过25个字符' },
							{ pattern: /^[a-zA-Z0-9\u4e00-\u9fa5]+$/, message: '文件夹名称只能包含字母、数字和中文' }
						]}
					>
						<Input placeholder="请输入文件夹名称" allowClear maxLength={128} />
					</Form.Item>
				</Form>
			),
			onCancel: () => {
				form.resetFields()
			},
			onOk: () => {
				return new Promise<void>((resolve, reject) => {
					form.validateFields()
						.then(formData => {
							const params = {
								id: props.id,
								name: formData.name
							}
							updateFolder(params)
								.then(() => {
									form.resetFields()
									props.onUpdate?.()
									resolve()
								})
								.catch(reject)
						})
						.catch(reject)
				})
			}
		})
	})
	const onDelete = useMemoizedFn(() => {
		modalApi.confirm({
			title: '删除文件夹',
			width: 500,
			content: (
				<Typography.Text>
					请确认要删除所选择的文件夹及文件夹中包含的文件，
					<Typography.Text type="danger">删除后无法恢复</Typography.Text>
				</Typography.Text>
			),
			onOk() {
				return new Promise<void>((resolve, reject) => {
					const params = { folderIdList: [props.id] }
					delFileOrFolder(params)
						.then(() => {
							props.onUpdate?.()
							resolve()
						})
						.catch(reject)
				})
			}
		})
	})
	const items = useMemo(() => {
		return [
			{
				label: (
					<Typography.Text type="warning" onClick={onUpdate}>
						编辑名称
					</Typography.Text>
				),
				key: 0
			},
			{
				label: (
					<Typography.Text type="danger" onClick={onDelete}>
						删除
					</Typography.Text>
				),
				key: 1
			}
		]
	}, [])
	return (
		<>
			<Menu items={items} />
			{modalContext}
		</>
	)
}

export default React.memo(Index)
