import React, { useCallback, useImperativeHandle, useMemo, useRef } from '@shared/deps/react'
import {
	Button,
	Form,
	Space,
	Typography,
	FormInstance as AntFormInstance,
	Divider,
	Alert,
	AlertProps
} from '@shared/deps/antd'
import type { Reference } from 'rc-table'
import { DownOutlined, UpOutlined } from '@ant-design/icons'
import { TableRest, State, TableProps, TableRefProps, Actions } from './interface'
import { useMemoizedFn, useSize } from '@shared/deps/ahooks'
import { actionsFactory, TableContext } from './config'
import { useAsyncState } from '@/hooks'
import { pagination } from '@/const'
import { getSchemaCount } from './utils'
import { cx } from '@shared/deps'
import Template from '@/components/template'
import TableConfig from '@/components/table-config'
import FormRender, { FormInstance, Schema, WatchProperties } from '@/components/form-render'
import style from './style.module.scss'
import { getTicket } from '@/api/common/compoents/report'

const getChildrenByClassName = (element?: HTMLElement, className: string = ''): HTMLElement | null => {
	const children = element?.children ?? []
	for (let i = 0; i < children.length; i++) {
		const child = children[i] as HTMLElement
		if (child.classList.contains(className)) {
			return child
		} else if (child.children.length > 0) {
			const result = getChildrenByClassName(child, className)
			if (result) {
				return result
			}
		}
	}
	return null
}

const Index = React.forwardRef<Partial<TableRefProps>, Partial<TableProps>>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const foldRef = useRef<HTMLDivElement>(null)
	const actionsFormRef = useRef<AntFormInstance>(null)
	const tableRef = useRef<Reference>(null)
	const tableHeaderRef = useRef<HTMLTableSectionElement>(null)
	const {
		history = {},
		query = {},
		dependencies,
		alert,
		actions: defaultActions,
		className,
		setHistory,
		onQueryChange,
		...rest
	} = props
	const [state, setState] = useAsyncState<Partial<State>>({ loading: false })

	// 获取表格列宽配置
	const schemaInfo = useMemo(() => {
		return getSchemaCount(form, history, query.properties)
	}, [history?.formData, query.properties])

	const formRowSize = useMemo(() => {
		const { properties = {} } = query
		return Math.floor((Object.keys(properties).length + 1) / 4)
	}, [query.properties])

	const schema: Schema = useMemo(() => {
		const { properties = {} } = query
		const { fold } = history
		const { ACTION_SPAN, FOLD_ACTION_SPAN } = schemaInfo
		return {
			type: 'object',
			displayType: 'row',
			labelCol: 7,
			fieldCol: 17,
			column: 4,
			colon: false,
			properties: {
				...properties,
				actions: {
					type: 'html',
					className: 'form-actions',
					widget: 'formActions',
					span: fold ? FOLD_ACTION_SPAN : ACTION_SPAN,
					fieldCol: 24
				}
			}
		}
	}, [query.properties, history.fold, schemaInfo])

	const onReset = useMemoizedFn(async () => {
		form?.current?.resetFields?.()
		try {
			const values = await form?.current?.validateFields?.()
			const actions = await actionsFormRef?.current?.validateFields()
			const params = { ...values, ...actions, ...pagination }
			setHistory?.({ formData: {}, pagination, params })
			onQueryChange?.(params)
			onRequest(params)
		} catch {}
	})

	const onSearch = useMemoizedFn(async () => {
		try {
			const values = await form?.current?.validateFields()
			const actions = await actionsFormRef?.current?.validateFields()
			const searchpagination = { page: 1, size: history.pagination?.size || pagination.size }
			const params = { ...values, ...actions, ...searchpagination }
			setHistory?.({ pagination: searchpagination, params })
			onQueryChange?.(params)
			onRequest(params)
		} catch {}
	})

	const onFold = useMemoizedFn(() => {
		setHistory?.({ fold: !history?.fold })
	})

	const formActions: React.FC = useCallback(() => {
		return (
			<Space size={'middle'} style={{ justifyContent: 'flex-end' }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" onClick={onSearch}>
					查询
				</Button>
				<Typography.Link className={style.fold_btn} onClick={onFold}>
					<Template
						open={history?.fold}
						fillers={
							<Space size={'small'}>
								收起
								<UpOutlined />
							</Space>
						}
					>
						<Space size={'small'}>
							展开
							<DownOutlined />
						</Space>
					</Template>
				</Typography.Link>
			</Space>
		)
	}, [history?.fold])

	const tableSize = useSize(getChildrenByClassName(tableRef.current?.nativeElement, 'ant-table'))
	const tableHeaderSize = useSize(tableHeaderRef)

	const tableHeaderWrapper = useMemo(() => {
		return (props: object) => <thead ref={tableHeaderRef} {...props} />
	}, [rest.columns])

	const watch: WatchProperties = useMemo(() => {
		return {
			...query?.watch,
			'#': (formData: any) => {
				if (typeof query?.watch?.['#'] === 'function') {
					query?.watch?.['#']?.(formData)
				}
				setHistory?.({ formData })
			}
		}
	}, [query?.watch, history])

	const widgets = useMemo(() => {
		return {
			...query?.widgets,
			formActions
		}
	}, [query?.widgets, formActions])

	const actions = useMemo(() => {
		return actionsFactory(defaultActions)
	}, [defaultActions])

	const scrollHeight = useMemo(() => {
		const { height: tableHeight = 0 } = tableSize ?? {}
		const { height: tableHeaderHeight = 0 } = tableHeaderSize ?? {}
		return tableHeight - tableHeaderHeight
	}, [tableSize?.height, tableHeaderSize?.height])

	const onActionsChange = useMemoizedFn((actions: object) => {
		const searchpagination = { page: 1, size: history.pagination?.size || pagination.size }
        const params = { ...history?.params, ...actions, ...searchpagination}
		setHistory?.({ actions, params, pagination: searchpagination })
		onQueryChange?.(params)
		onRequest(params)
	})

	const columns = useMemo(() => {
		const { field, order } = history ?? {}
		return props.columns?.map(item => {
			const { dataIndex } = item as any
			return {
				...item,
				sortOrder: field === dataIndex ? order : void 0
			}
		})
	}, [props.columns, history?.field, history?.order])

	const onTableChange = useMemoizedFn((paginationInfo, filters, sorter) => {
		const { current, pageSize } = paginationInfo
		const { field, order } = sorter
		const pagination = { page: history?.pagination?.size === pageSize ? current : 1, size: pageSize }
		const params = {
			...history?.params,
			...pagination,
			sort: order ? field : void 0,
			order
		}
		setHistory?.({ params, pagination, field, order })
		onRequest(params)
	})

	const onRequest = useMemoizedFn((params: object) => {
		return new Promise((resolve, reject) => {
			setState({ loading: true, records: [], total: 0 })
			props
				.onRequest?.(params)
				.then(value => {
					setState(value)
					resolve(value)
				})
				.catch(reject)
				.finally(() => {
					setState({ loading: false })
				})
		})
	})

	const tableInit = useMemoizedFn((parentParams?: object) => {
		return new Promise<any>(async (resolve, reject) => {
			try {
				const values = await form?.current?.validateFields?.()
				const actions = await actionsFormRef.current?.validateFields?.()
				const params = history?.params || { ...values, ...actions, ...history?.pagination, ...parentParams }
				setHistory?.({ params })
				onRequest(params).then(resolve).catch(reject)
			} catch (error) {
				reject(error)
			}
		})
	})

	const init = useMemoizedFn(() => {
		props.query?.onMount?.()
		form?.current?.setValues?.(history?.formData)
		actionsFormRef.current?.setFieldsValue?.(history?.actions)
		tableInit()
	})

	useImperativeHandle(ref, () => ({
		...form.current,
		total: state.total,
		tableInit,
		getParams: () => history?.params
	}))

	return (
		<div className={style.content}>
			<TableContext.Provider value={{ tableInit }}>
				<div ref={foldRef} className={cx(style.fold, { [style.fold_show]: history?.fold })}>
					<FormRender
						{...props.query}
						ref={form}
						className={cx(style.form, {
							[style[`form_has_actions_${schemaInfo.FOLD_ACTION_INDEX}`]]: schemaInfo.FOLD_ACTION_INDEX,
							[style[`form_row_${formRowSize}`]]: formRowSize
						})}
						disabled={state.loading}
						schema={schema}
						watch={watch}
						widgets={widgets}
						onMount={init}
					/>
				</div>
				{/* <Divider style={{ margin: `${history?.fold ? '16px' : '0px'} 0px 16px 0px` }} /> */}
				<Divider style={{ marginBottom: '16px', marginTop: '0' }} />
				<div className={style.table_wrapper}>
					<Template open={!!actions || !!dependencies || !!alert}>
						<Space direction="vertical" style={{ width: '100%' }}>
							<Form
								ref={actionsFormRef}
								disabled={state.loading}
								className={style.actions}
								onValuesChange={onActionsChange}
							>
								<div className={style.actions_content}>{actions}</div>
								<div className={style.dependencies}>{dependencies}</div>
							</Form>
							<Template open={!!alert}>
								<Template
									open={
										(alert as { $$typeof: Symbol })?.$$typeof?.toString() !==
										'Symbol(react.element)'
									}
									fillers={alert}
								>
									<Alert {...(alert as AlertProps)} />
								</Template>
							</Template>
						</Space>
					</Template>
					<TableConfig
						rowKey={'id'}
						ref={tableRef}
						{...rest}
						className={cx(style.table_config, className)}
						loading={state.loading}
						columns={columns}
						dataSource={state.records}
						components={{
							...rest.components,
							header: {
								...rest.components?.header,
								wrapper: tableHeaderWrapper
							}
						}}
						pagination={{
							current: history?.pagination?.page,
							pageSize: history?.pagination?.size,
							total: state.total,
							pageSizeOptions: [10, 20, 50, 100].concat(props.virtual ? [500] : []),
							// hideOnSinglePage: true,
							showSizeChanger: true,
							showQuickJumper: true,
							showTotal: total => `共 ${total} 条`
						}}
						scroll={{
							...props.scroll,
							y: scrollHeight
						}}
						onChange={onTableChange}
					/>
				</div>
			</TableContext.Provider>
		</div>
	)
})

export { TableContext }

export type { TableRest, Actions }

export default React.memo(Index)
