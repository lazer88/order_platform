import React, { useCallback, useMemo, useRef, useImperativeHandle } from '@shared/deps/react'
import { Button, Space, Typography } from '@shared/deps/antd'
import { DownOutlined, UpOutlined } from '@ant-design/icons'
import { FCP } from './interface'
import { eventBus } from '@/utils'
import { useLocation } from 'react-router-dom'
import { parseAllExpression } from 'form-render/es/models/expression'
import FormRender, { FormInstance, Schema, WatchProperties, WidgetProps } from '@/components/form-render'
import Template from '@/components/template'
import style from './style.module.scss'
import cx from 'classnames'

const Index = React.forwardRef<FormInstance, Partial<FCP>>((props, ref) => {
	const form = useRef<FormInstance>(null)

	const { column = 4, properties = {}, loading, history = {}, onReset, onSearch, onMount, onHistory } = props
	const { fold = true, formData = {} } = history

	const watch: WatchProperties = useMemo(() => {
		return {
			'#': formData => {
				const span = getActionsSpan(formData)
				form.current?.setSchemaByPath('actions', { span })
				onHistory?.({ ...history, formData })
			}
		}
	}, [history])

	const reset = useCallback(() => {
		const span = getActionsSpan({}, true)
		form.current?.setSchemaByPath('actions', { span })
		onReset?.()
	}, [history, onReset])

	const onFoldChange = useCallback(
		(fold: boolean) => {
			const span = getActionsSpan(formData, fold)
			form.current?.setSchemaByPath('actions', { span })
			onHistory?.({ ...history, fold })
		},
		[history]
	)

	const actions: React.FC<WidgetProps> = useCallback(() => {
		return (
			<div className={style.actions}>
				<Button type="primary" ghost loading={loading} htmlType="reset" onClick={reset}>
					重置
				</Button>
				<Button type="primary" loading={loading} htmlType="submit" onClick={onSearch}>
					查询
				</Button>
				<Typography.Link className={style.fold_btn} onClick={() => onFoldChange(!fold)}>
					<Template
						open={fold}
						fillers={
							<Space>
								折叠
								<UpOutlined />
							</Space>
						}
					>
						<Space>
							展开
							<DownOutlined />
						</Space>
					</Template>
				</Typography.Link>
			</div>
		)
	}, [fold, loading, reset, onSearch, onFoldChange])

	const schema: Schema = useMemo(() => {
		return {
			type: 'object',
			labelCol: 7,
			fieldCol: 17,
			displayType: 'row',
			column,
			properties: {
				...properties,
				actions: {
					type: 'html',
					widget: 'actions',
					fieldCol: 24
				}
			}
		}
	}, [properties])

	const getActionsSpan = useCallback(
		(formData: object, action = fold) => {
			const all = Object.keys(properties).reduce((acc, key) => {
				const fieldSchema = form.current?.getSchemaByPath(key)
				const { hidden = false, span = 24 / column } = parseAllExpression(fieldSchema, formData, '', schema)
				if (hidden === false) {
					acc = acc + span
				}
				return acc
			}, 0)
			if (action && all >= 24) {
				return 24 / column
			}
			return 24 - (all % 24)
		},
		[fold, schema]
	)

	const init = useCallback(() => {
		const span = getActionsSpan(formData)
		form.current?.setValues(formData)
		form.current?.setSchemaByPath('actions', { span })
		onMount?.()
	}, [formData])

	useImperativeHandle(ref, () => form.current!, [])

	// useEffect(init, [history])

	return (
		<FormRender
			ref={form}
			className={cx(style.form, style[`column_${column}`], { [style.fold]: fold })}
			schema={schema}
			watch={watch}
			widgets={{ actions }}
			onMount={init}
		/>
	)
})

export type { FormInstance as SearchFormInstance }

export default React.memo(Index)
