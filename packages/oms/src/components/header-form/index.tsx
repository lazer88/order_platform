import React, { useEffect, useMemo, useRef, useImperativeHandle } from '@shared/deps/react'
import { Form, Button, Divider } from '@shared/deps/antd'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import Range from '@/views/commodity/produce/components/range'
import modules from './index.module.scss'
import { WatchProperties } from '@shared/deps/form-render'

type CompProps = {
	schema: object
	ref?: any
	submit: Function
	reset?: Function
	showReset?: boolean
	hasDivider?: boolean
	fields?: any[]
	initialValues?: object
	watch?: WatchProperties
	colon?: boolean
	widgets?: object
}
const CompForm: React.FC<CompProps> = React.forwardRef((props, ref) => {
	const formRef = useRef<any>(null)

	const { showReset = true, hasDivider = true, widgets } = props
	const schema = useMemo(
		() => ({
			type: 'object',
			column: 4,
			labelWidth: 100,
			displayType: 'row',
			colon: props.colon,
			properties: {
				...props.schema,
				search: {
					cellSpan:
						4 -
						(Object.values(props.schema)
							.filter(o => !o.hidden)
							.map(o => (o.cellSpan ? o.cellSpan : 1))
							.reduce((total, cur) => total + cur) %
							4),
					type: 'block',
					widget: 'searchBtnPage'
				}
			}
		}),
		[props.schema]
	)
	const setInitValues = () => {
		props.fields?.map(v => {
			formRef?.current?.setValues(v)
		})
	}
	useEffect(() => {
		setInitValues()
	}, [])
	const onReset = () => {
		formRef.current.resetFields()
		setInitValues()
		formRef.current.validateFields().then((res: any) => {
			props.reset && props.reset(res)
		})
	}

	const onFinish = () => {
		formRef?.current?.validateFields().then(() => {
			props.submit(formRef?.current?.getFieldValue?.())
		})
	}
	const searchBtnPage = (props: CompProps) => {
		return (
			<div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
				{showReset && (
					<Button type="primary" ghost onClick={() => onReset()}>
						重置
					</Button>
				)}
				<Button type="primary" style={{ marginLeft: 16 }} htmlType="submit" onClick={onFinish}>
					查询
				</Button>
			</div>
		)
	}

	useImperativeHandle(ref, () => formRef)
	return (
		<>
			<FormRender
				ref={formRef}
				schema={schema as Schema}
				widgets={{ ...widgets, searchBtnPage, Range }}
				watch={props.watch}
				colon={props.colon}
				initialValues={props.initialValues}
			/>
			{hasDivider && <Divider style={{ marginTop: 0, marginBottom: 16 }} />}
		</>
	)
})
export default CompForm
