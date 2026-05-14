import React, { useEffect, useImperativeHandle, useMemo } from 'react'
import { BP, FCP } from './interface'
import { Button, Form, FormInstance, Space } from 'antd'
import { useMemoizedFn } from 'ahooks'
import { getBtnJurisdiction } from '@/utils/common'
import Template from '@/components/template'
import style from './style.module.scss'

const Index = React.forwardRef<FormInstance, Partial<FCP>>((props, ref) => {
	const { loading, items, extra, history, onHistory } = props
	const [form] = Form.useForm()

	const SHOW = useMemo(() => {
		return [items, extra].some(item => React.isValidElement(item)) || (Array.isArray(items) && items.length > 0)
	}, [items, extra])

	const btns = useMemo(() => {
		if (Array.isArray(items)) {
			return (
				<Space size={'middle'}>
					{items.map((item, index) => {
						const { path, ...rest } = (item ?? {}) as BP
						if (React.isValidElement(item)) {
							return React.cloneElement(item, { key: (item.key ?? path ?? index) as React.Key })
						} else if (path && !getBtnJurisdiction(path)) {
							return null
						}
						return <Button key={(path ?? String(rest.children) ?? index) as React.Key} {...rest} />
					})}
				</Space>
			)
		}
	}, [items])

	const onValuesChange = useMemoizedFn(actions => onHistory?.({ ...history, actions }))

	const init = useMemoizedFn(() => form.setFieldsValue(history?.actions))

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

export default React.memo(Index)
