import React, { useImperativeHandle } from '@shared/deps/react'
import formRender, { FormInstance, useForm, WidgetProps, WatchProperties } from '@shared/deps/form-render'
import type { RuleItem, FRProps, NFRP, Schema, SchemaBase } from './interface'
import inlineUpload from './components/inline-upload'
import uploadBlock from './components/upload-block'
import uploadFile from './components/upload-file'
import monthRange from './components/month-range'
import cascader from './components/cascader'
import titleBar from './components/title-bar'
import table from './components/table'
import password from './components/password'
import dateRangePlus from './components/date-range-plus'
import sensitive from './components/sensitive'
import fileView from '@oms/components/form-render/components/file-view'
import fileSelect from '@oms/components/form-render/components/file-select'
import style from './style.module.scss'
import { cx } from '@shared/deps'
import EnhancedTableList from './components/enhancedTableList'
const FormRender = formRender as React.FC<FRProps>

const defaultWidgets = {
	inlineUpload,
	uploadBlock,
	uploadFile,
    monthRange,
    enhancedTableList:EnhancedTableList,
	cascader,
	titleBar,
	table,
	password,
	dateRangePlus,
	sensitive,
	title: titleBar,
	fileView,
	fileSelect
}

const Index = React.forwardRef<FormInstance, NFRP>(({ className, widgets, ...props }, ref) => {
	const form = useForm()

	useImperativeHandle(ref, () => form)
	return (
		<FormRender
			className={cx(style.form_render, className, { 'form-read-only': props.readOnly })}
			form={form}
			widgets={{
				...defaultWidgets,
				...widgets
			}}
			{...props}
		/>
	)
})

export type { NFRP as FRProps, RuleItem, Schema, FormInstance, WidgetProps, WatchProperties, SchemaBase }

export default Index
