import React, { useCallback, useEffect, useImperativeHandle, useMemo } from 'react'
import { BP, FCP } from './interface'
import { Button, Form, FormInstance, Space } from 'antd'
import { getBtnJurisdiction } from '@/utils/common'
import Template from '@/components/template'
import style from './style.module.scss'

const Index = React.forwardRef<FormInstance, Partial<FCP>>((props, ref) => {
	const { loading, items, extra, history, onHistory } = props
	const [form] = Form.useForm()

	const SHOW = useMemo(() => {
		return [items, extra].some(item => React.isValidElement(item)) || (items instanceof Array && items.length > 0)
	}, [items, extra])

	const btns = useMemo(() => {
		if (items instanceof Array) {
			return (
				<Space size={'middle'}>
					{items.map((item, index) => {
						const { path, ...rest } = item as BP
						if (React.isValidElement(item)) {
							return React.cloneElement(item, { key: index })
						} else if (path && !getBtnJurisdiction(path)) {
							return null
						}
						return <Button key={index} {...rest} />
					})}
				</Space>
			)
		}
	}, [items])

	const onValuesChange = useCallback(actions => onHistory?.({ ...history, actions }), [onHistory])

	const init = useCallback(() => form.setFieldsValue(history?.actions), [])

	useImperativeHandle(ref, () => form, [])

	useEffect(init, [])

	return (
		<Template open={SHOW}>
			<Form form={form} className={style.actions} disabled={loading} onValuesChange={onValuesChange}>
				<div>{btns}</div>
				<div>{extra}</div>
			</Form>
		</Template>
	)
})

export type { FormInstance as ActionsRef }

export default Index
