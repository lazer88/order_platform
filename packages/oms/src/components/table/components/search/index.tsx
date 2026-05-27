import React, { useMemo, useRef, useImperativeHandle } from '@shared/deps/react'
import { useMemoizedFn } from 'ahooks'
import { Button, Space, Typography } from '@shared/deps/antd'
import { DownOutlined, UpOutlined } from '@ant-design/icons'
import { FCP } from './interface'
import { parseAllExpression } from 'form-render/es/models/expression'
import FormRender, { FormInstance, Schema, WatchProperties, WidgetProps } from '@/components/form-render'
import Template from '@/components/template'
import style from './style.module.scss'
import cx from 'classnames'

const Index = React.forwardRef<FormInstance, Partial<FCP>>((props, ref) => {
	const form = useRef<FormInstance>(null)

	const { column = 4, properties = {}, loading, history = {}, onReset, onSearch, onMount, onHistory } = props
	const { fold = true, formData = {} } = history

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
	}, [properties, column])

	const FOLD_ACTION_INDEX = useMemo(() => {
		const { formData } = history
		const list = Object.keys(properties)
			.map(key => {
				const fieldSchema = form.current?.getSchemaByPath(key) ?? properties?.[key]
				const {
					hidden = false,
					span = 24 / column,
					cellSpan = 1
				} = parseAllExpression(fieldSchema, formData, '', schema)
				return hidden ? 0 : span * cellSpan
			})
			.filter(Boolean)
		let FOLD_ACTION_INDEX = 0
		let sum = 0
		for (let i = 0; i < list.length; i++) {
			sum += list[i]
			if (sum >= 24) {
				FOLD_ACTION_INDEX = i + 1
				break
			}
		}
		return FOLD_ACTION_INDEX
	}, [history, properties])

	// const getActionsSpan = useMemoizedFn((nextFormData: object, action = fold) => {
	// 	const list = Object.keys(properties)
	// 		.map(key => {
	// 			const fieldSchema = form.current?.getSchemaByPath(key) ?? properties?.[key]
	// 			const {
	// 				hidden = false,
	// 				span = 24 / column,
	// 				cellSpan = 1
	// 			} = parseAllExpression(fieldSchema, nextFormData, '', schema)
	// 			return hidden ? 0 : span * cellSpan
	// 		})
	// 		.filter(Boolean)
	// 	const FOLD_ACTION_INDEX = findFirstIndex(list)
	// 	const all = Object.keys(properties).reduce((acc, key) => {
	// 		const fieldSchema = form.current?.getSchemaByPath(key)
	// 		const {
	// 			hidden = false,
	// 			span = 24 / column,
	// 			cellSpan = 1
	// 		} = parseAllExpression(fieldSchema, nextFormData, '', schema)
	// 		if (hidden === false) {
	// 			acc = acc + span * cellSpan
	// 		}
	// 		return acc
	// 	}, 0)
	// 	if (action && all >= 24) {
	// 		return 24 / column
	// 	}
	// 	return 24 - (all % 24)
	// })

	const onRootChange = useMemoizedFn((nextFormData: object) => {
		// const span = getActionsSpan(nextFormData)
		// form.current?.setSchemaByPath('actions', { span })
		onHistory?.({ ...history, formData: nextFormData })
	})

	const watch = useMemo<WatchProperties>(() => ({ '#': onRootChange }), [])

	const reset = useMemoizedFn(() => {
		// const span = getActionsSpan({}, true)
		// form.current?.setSchemaByPath('actions', { span })
		onReset?.()
	})

	const onFoldChange = useMemoizedFn((nextFold: boolean) => {
		// const span = getActionsSpan(formData, nextFold)
		// form.current?.setSchemaByPath('actions', { span })
		onHistory?.({ ...history, fold: nextFold })
	})

	const actions: React.FC<WidgetProps> = useMemo(() => {
		return () => (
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
	}, [fold, loading])

	const init = useMemoizedFn(() => {
		// const span = getActionsSpan(formData)
		form.current?.setValues(formData)
		// form.current?.setSchemaByPath('actions', { span })
		onMount?.()
	})

	useImperativeHandle(ref, () => form.current!, [])

	return (
		<FormRender
			ref={form}
			className={cx(style.form, style[`fold_index_${FOLD_ACTION_INDEX}`], { [style.fold]: fold })}
			schema={schema}
			watch={watch}
			widgets={{ actions }}
			onMount={init}
		/>
	)
})

export type { FormInstance as SearchRef }

export default React.memo(Index)
