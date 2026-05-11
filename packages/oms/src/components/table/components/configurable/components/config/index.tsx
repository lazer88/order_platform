import React, { useCallback, useRef } from 'react'
import { useMemoizedFn, useUpdateLayoutEffect } from 'ahooks'
import { FCP } from './interface'
import { Button, Modal, Space } from '@shared/deps/antd'
import { schema } from './config'
import { ColumnsType } from '../../'
import { traverse } from './util'
import FormRender, { FormInstance } from '@/components/form-render'
import columns from './columns'

const Index: React.FC<Partial<FCP>> = props => {
	const form = useRef<FormInstance>(null)
	const { open, version, records = [], onCancel, onOk, ...restProps } = props

	const init = useMemoizedFn(() => {
		const left = records.filter(item => item.fixed === 'left').length
		const right = records.filter(item => item.fixed === 'right').length
		const value = { left, right, columns: records }
		form.current?.setValues(value)
	})

	const onReset = useMemoizedFn(() => {
		init()
	})

	const footer = useCallback((originNode, extra: { OkBtn: React.FC; CancelBtn: React.FC }) => {
		const { OkBtn, CancelBtn } = extra
		return (
			<Space>
				<CancelBtn />
				<Button type={'primary'} ghost onClick={onReset}>
					恢复默认配置
				</Button>
				<OkBtn />
			</Space>
		)
	}, [])

	const onSubmit = useMemoizedFn(() => {
		form.current?.validateFields().then(formData => {
			const { left, right, columns } = formData as { left: number; right: number; columns: ColumnsType }
			const data = columns.map((item, index) => {
				return { ...item, fixed: index < left ? 'left' : index >= columns.length - right ? 'right' : void 0 }
			}) as ColumnsType

			onOk?.(traverse(data))
		})
	})

	useUpdateLayoutEffect(init, [version])

	return (
		<Modal
			{...restProps}
			open={open}
			title={'自定义配置'}
			width={1000}
			centered
			footer={footer}
			onCancel={onCancel}
			onOk={onSubmit}
		>
			<FormRender ref={form} schema={schema} widgets={{ columns }} onMount={init} />
		</Modal>
	)
}

export default React.memo(Index)
