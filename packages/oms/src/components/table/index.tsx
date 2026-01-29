import React, { useCallback, useImperativeHandle, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { Divider, Alert, AlertProps } from '@shared/deps/antd'
import { FCP, State, TableReference } from './interface'
import { useSetState } from 'ahooks'
import { pagination as defaultPagination } from '@/const'
import { eventBus } from '@/utils/common'
import type { Reference } from 'rc-table'
import Config from './components/configurable'
import Template from '@/components/template'
import Search, { SearchRef } from './components/search'
import Actions, { ActionsRef } from './components/actions'
import style from './style.module.scss'
import cx from 'classnames'

const Index = React.forwardRef<TableReference, Partial<FCP>>((props, ref) => {
	const searchRef = useRef<SearchRef>(null)
	const actionsRef = useRef<ActionsRef>(null)
	const tableRef = useRef<Reference>(null)
	const { className, tabKey = 'base', properties, actions, alert, table = {}, onRequest } = props
	const { state: History } = useLocation()
	const history = History?.[tabKey] ?? {}

	const [state, setState] = useSetState<Partial<State>>({})

	const onHistory = useCallback(
		(history: object) => eventBus.$emit('update-sub-menu', { ...History, [tabKey]: history }),
		[History]
	)

	const onReset = useCallback(() => {
		const pagination = defaultPagination
		searchRef.current?.resetFields()
		actionsRef.current?.resetFields()
		const list = [searchRef.current?.validateFields(), actionsRef.current?.validateFields()]
		Promise.all(list).then(([search, actions]) => {
			const params = {
				...defaultPagination,
				...search,
				...actions
			}
			onQuery(params, { pagination }, {})
		})
	}, [history])

	const onSearch = useCallback(() => {
		searchRef.current?.validateFields().then(formData => {
			const pagination = defaultPagination
			const params = { ...defaultPagination, ...formData }
			onQuery(params, { pagination }, { ...history, pagination, params })
		})
	}, [history])

	const onPaginationChange = useCallback(
		(page: number, size: number) => {
			const pagination = { page: state.pagination?.size === size ? page : 1, size }
			const params = {
				...history.params,
				...pagination
			}
			onQuery(params, { pagination }, { ...history, pagination, params })
		},
		[history, state.pagination]
	)

	const onQuery = useCallback(
		(params: object, state: Partial<State> = {}, history: object = {}) => {
			setState({ ...state, loading: true })
			onHistory(history)
			onRequest?.(params)
				.then(({ records, total }) => setState({ records, total }))
				.finally(() => setState({ loading: false }))
		},
		[onHistory]
	)

	const init = useCallback(() => {
		const list = [searchRef.current?.validateFields(), actionsRef.current?.validateFields()]
		Promise.all(list).then(([search, actions]) => {
			const defaultParams = {
				...defaultPagination,
				...search,
				...actions
			}
			const { pagination = defaultPagination, params = defaultParams } = history
			onQuery(params, { pagination }, history)
		})
	}, [])

	useImperativeHandle(ref, () => ({ searchRef, actionsRef, tableRef, init }))

	return (
		<div className={cx(style.table, className)}>
			<Search
				ref={searchRef}
				loading={state.loading}
				properties={properties}
				history={history}
				onReset={onReset}
				onSearch={onSearch}
				onMount={init}
				onHistory={onHistory}
			/>
			<Divider size={'middle'} style={{ marginBlockStart: 'initial' }} />
			<div className={style.table_content}>
				<Actions
					ref={actionsRef}
					loading={state.loading}
					history={history}
					onHistory={onHistory}
					{...actions}
				/>
				<Template
					open={React.isValidElement(alert)}
					fillers={
						<Template open={Object.keys((alert as AlertProps) ?? {}).length > 0}>
							<Alert {...(alert as AlertProps)} />
						</Template>
					}
				>
					{alert}
				</Template>
				<Config
					ref={tableRef}
					{...table}
					loading={state.loading}
					dataSource={state.records}
					pagination={{
						current: state.pagination?.page,
						pageSize: state.pagination?.size,
						showSizeChanger: true,
						showQuickJumper: true,
						total: state.total,
						showTotal: total => `共${total}条`,
						onChange: onPaginationChange
					}}
				/>
			</div>
		</div>
	)
})

export type { FCP as TableProps, TableReference }

export default React.memo(Index)
