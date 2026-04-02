import React, { useEffect, useMemo, useRef, useImperativeHandle } from '@shared/deps/react'
import { Form, Button, Divider } from '@shared/deps/antd'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import modules from './index.module.scss'

type CompProps = {
	schema: object
	ref?: any
	submit: Function
	reset?: Function
	showReset?: boolean
	hasDivider?: boolean
	fields?: any[]
	initialValues?: object
	colon?: boolean
	disabled?: boolean
	widgets?: object
}
const CompForm: React.FC<CompProps> = React.forwardRef((props, ref) => {
	const formRef = useRef<any>(null)

	const { showReset = true, hasDivider = true, colon = false, disabled, widgets } = props
	const schema = useMemo(
		() => ({
			type: 'object',
			column: 4,
			labelWidth: 100,
			displayType: 'row',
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
		[]
	)
	useEffect(() => {
		props.fields?.map(v => {
			formRef.current.setValues(v)
		})
	}, [props.fields])
	const onReset = () => {
		formRef.current.resetFields()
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
			<div className="a" style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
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
				className={modules['header-form']}
				colon={colon}
				ref={formRef}
				disabled={disabled}
				schema={schema as Schema}
				widgets={{ ...widgets, searchBtnPage }}
			/>
			{hasDivider && <Divider style={{ marginTop: 8, marginBottom: 16 }} />}
		</>
	)
})
export default CompForm
