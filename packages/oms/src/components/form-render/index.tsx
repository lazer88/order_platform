import React, { useImperativeHandle, useMemo } from '@shared/deps/react'
import formRender, { FormInstance, useForm, WidgetProps, SchemaBase, WatchProperties } from '@shared/deps/form-render'
import type { Rules } from 'async-validator'
import type { RuleItem, FRP, NFRP, Schema } from './interface'
import defaultWidgets from './widgets'
import style from './style.module.scss'
import cx from 'classnames'

const FormRender = formRender as unknown as React.FC<FRP>

const Index: React.FC<NFRP> = React.forwardRef((props, ref) => {
	const { className, widgets: _widgets, colon = false, ...restProps } = props
	console.log(colon)

	const form = useForm()

	const widgets = useMemo(() => ({ ...defaultWidgets, ..._widgets }), [_widgets])

	useImperativeHandle(ref, () => form)

	return (
		<FormRender className={cx(style.form, className)} colon={colon} form={form} widgets={widgets} {...restProps} />
	)
})

export default React.memo(Index)

export type { NFRP as FRProps, RuleItem, Schema, FormInstance, WidgetProps, SchemaBase, WatchProperties, Rules }
