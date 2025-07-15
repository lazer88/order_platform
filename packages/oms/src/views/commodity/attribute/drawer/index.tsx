import React, { useEffect, useRef } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { getAttributeInfo } from '@/api/commodity/attribute'
import { Spin, message } from '@shared/deps/antd'
import { formStatus, schema, submitHandler } from './config'
import type { FCP } from './interface'
import Drawer from '@/components/drawer'
import FormRender, { FormInstance } from '@/components/form-render'
import tags from './tags'
import lodash from '@shared/deps/lodash'

const Index: React.FC<FCP> = props => {
	const { type, open, id } = props
	const [state, setState] = useSetState({ loading: false, submit: false })
	const tagRef = useRef<{ close: () => Promise<void> }>(null)
	const form = useRef<FormInstance>(null)

	const onClose = () => {
		const { close } = tagRef.current ?? {}
		close
			? close().then(() => {
					props.onClose()
			  })
			: props.onClose()
	}

	const onOk = () => {
		form.current?.validateFields().then(({ itemList, ...value }) => {
			const params = {
				...value,
				id,
				itemList: itemList.map((item: { id: number; name: string; status: string }) => {
					const obj: { id?: number; value: string } = { value: item.name }
					if (item.status !== 'create') obj.id = item.id
					return obj
				})
			}
			setState({ submit: true })
			submitHandler[type]?.(params)
				.then(() => {
					message.success(`成功${formStatus[type]}属性：${params.name}`)
					props.onClose()
					props.onUpdatePage()
				})
				.finally(() => {
					setState({ submit: false })
				})
		})
	}

	const DP = lodash.omitBy(
		{
			title: `${formStatus[type] ?? ''}属性`,
			open,
			footer: type === 1 ? false : void 0,
			okButtonProps: {
				loading: state.submit,
				value: '保存'
			},
			onClose,
			onOk
		},
		lodash.isUndefined
	)

	useEffect(() => {
		if (open && id) {
			setState({ loading: true })
			getAttributeInfo(id)
				.then(({ data: { itemList, ...value } }) => {
					form.current?.setValues({
						...value,
						itemList: itemList.map((item: { id: number; value: string }) => ({
							id: item.id,
							name: item.value
						}))
					})
				})
				.finally(() => {
					setState({ loading: false })
				})
		} else {
			form.current?.resetFields()
		}
	}, [open])

	return (
		<Drawer {...DP}>
			<Spin spinning={state.loading}>
				<FormRender
					ref={form}
					schema={schema({
						type,
						tagRef
					})}
					widgets={{ tags }}
				/>
			</Spin>
		</Drawer>
	)
}

export default Index
