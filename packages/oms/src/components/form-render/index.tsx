import React, { useImperativeHandle } from '@shared/deps/react'
import formRender, { FormInstance, useForm, WidgetProps, SchemaBase, WatchProperties } from '@shared/deps/form-render'
import type { Rules } from 'async-validator'
import type { RuleItem, FRP, NFRP, Schema } from './interface'
import inlineUpload from './components/inline-upload'
import uploadBlock from './components/upload-block'
import password from './components/password'
import uploadFile from './components/upload-file'
import cascader from './components/cascader'
import titleBar from './components/title-bar'
import monthRange from './components/month-range'
import table from './components/table'
import dateRangePlus from './components/date-range-plus'
import verifyCode from './components/verify-code'
import sensitive from './components/sensitive'
import fileView from './components/file-view'
import fileSelect from './components/file-select'
import dayRange from '@/views/commodity/produce/components/range'
import modules from './index.module.scss'
import { useEffect } from 'react'

const FormRender = formRender as unknown as React.FC<FRP>

const widgetsDefault = {
	inlineUpload,
	uploadBlock,
	password,
	cascader,
	titleBar,
	uploadFile,
	monthRange,
	table,
	dateRangePlus,
	verifyCode,
	sensitive,
	title: titleBar,
	fileView,
	fileSelect,
	dayRange
}

const Index: React.FC<NFRP> = React.forwardRef(({ className, widgets, ...props }, ref) => {
	const form = useForm()

	useImperativeHandle(ref, () => form)

	return (
		<FormRender
			className={`${modules.form_render}${className ? ' ' + className : ''}`}
			colon={false}
			form={form}
			widgets={{ ...widgetsDefault, ...widgets }}
			{...props}
		/>
	)
})

export default React.memo(Index)

export type { NFRP as FRProps, RuleItem, Schema, FormInstance, WidgetProps, SchemaBase, WatchProperties, Rules }
