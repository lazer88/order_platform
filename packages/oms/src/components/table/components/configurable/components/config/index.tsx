import React, { useEffect, useRef } from 'react'
import { useMemoizedFn } from 'ahooks'
import { FCP } from './interface'
import { Modal } from '@shared/deps/antd'
import { schema } from './config'
import FormRender, { FormInstance } from '@/components/form-render'
import columns from './columns'
import { ColumnsType } from '../../'
import { traverse } from './util'

const Index: React.FC<Partial<FCP>> = props => {
	const form = useRef<FormInstance>(null)
	const { open, records = [], onCancel, onOk } = props

	const onSubmit = useMemoizedFn(() => {
		form.current?.validateFields().then(formData => {
			const { left, right, columns } = formData as { left: number; right: number; columns: ColumnsType }
			const data = columns.map((item, index) => {
				return { ...item, fixed: index < left ? 'left' : index >= columns.length - right ? 'right' : void 0 }
			}) as ColumnsType
			onOk?.(traverse(data))
		})
	})

	const init = useMemoizedFn(() => {
		const left = records.filter(item => item.fixed === 'left').length
		const right = records.filter(item => item.fixed === 'right').length
		const value = { left, right, columns: records }
		form.current?.setValues(value)
	})

	useEffect(init, [])

	return (
		<Modal open={open} title={'自定义配置'} width={1000} centered onCancel={onCancel} onOk={onSubmit}>
			<FormRender ref={form} schema={schema} widgets={{ columns }} onMount={init} />
		</Modal>
	)
}

export default React.memo(Index)
