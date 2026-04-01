import React, { useImperativeHandle, useMemo } from '@shared/deps/react'
import type { RuleItem, FRProps, NFRP, Schema, SchemaBase } from './interface'
import { cx } from '@shared/deps'
import formRender, { FormInstance, useForm, WidgetProps, WatchProperties } from '@shared/deps/form-render'
import defaultWidgets from './widgets'
import style from './style.module.scss'

const FormRender = formRender as React.FC<FRProps>

const Index = React.forwardRef<FormInstance, NFRP>((props, ref) => {
	const { className, widgets: _widgets, colon = false, readOnly, ...restProps } = props
	const form = useForm()

	const widgets = useMemo(() => ({ ...defaultWidgets, ..._widgets }), [_widgets])

	useImperativeHandle(ref, () => form)

	return (
		<FormRender
			className={cx(style.form, className, { 'form-read-only': readOnly })}
			form={form}
			colon={colon}
			widgets={widgets}
			readOnly={readOnly}
			{...restProps}
		/>
	)
})

export type { NFRP as FRProps, RuleItem, Schema, FormInstance, WidgetProps, WatchProperties, SchemaBase }

export default Index
