import useLocation from '@/hooks/use-location'
import React, { useEffect, useImperativeHandle, useMemo, useRef } from 'react'

import { Divider, Alert, AlertProps } from '@shared/deps/antd'
import { Location, FCP, State, TableReference } from './interface'
import { useSetState, useMemoizedFn } from 'ahooks'
import { pagination as defaultPagination } from '@/const'
import { eventBus } from '@/utils/common'
import type { Reference } from 'rc-table'
import Config from './components/configurable'
import Search, { SearchRef } from './components/search'
import Actions, { ActionsRef } from './components/actions'
import style from './style.module.scss'
import cx from 'classnames'

const Index = React.forwardRef<TableReference, Partial<FCP>>((props, ref) => {
	const searchRef = useRef<SearchRef>(null)
	const actionsRef = useRef<ActionsRef>(null)
	const tableRef = useRef<Reference>(null)
	const requestIdRef = useRef(0)
	const { className, tabKey = 'base', properties, actions, alert, table = {}, onRequest } = props
	const { state: History } = useLocation() as Location
	const history = useMemo(() => History?.[tabKey] ?? {}, [History, tabKey])

	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		records: [],
		total: 0,
		pagination: defaultPagination
	})

	// tabKey 切换或组件卸载时，让未完成的请求失效，避免回填到错误的 tab 上
	useEffect(() => {
		return () => {
			requestIdRef.current++
		}
	}, [tabKey])

	const onHistory = useMemoizedFn((nextHistory: object) => {
		eventBus.$emit('update-sub-menu', { ...History, [tabKey]: nextHistory })
	})

	const onQuery = useMemoizedFn((params: object, next: Partial<State> = {}, nextHistory: object = {}) => {
		const id = ++requestIdRef.current
		setState({ ...next, loading: true })
		onHistory(nextHistory)
		onRequest?.(params)
			.then(({ records, total }) => {
				if (id !== requestIdRef.current) return
				setState({ records, total, loading: false })
			})
			.catch(() => {
				if (id !== requestIdRef.current) return
				setState({ loading: false })
			})
	})

	const onReset = useMemoizedFn(() => {
		searchRef.current?.resetFields()
		actionsRef.current?.resetFields()
		const list = [searchRef.current?.validateFields(), actionsRef.current?.validateFields()]
		Promise.all(list).then(([search, actions]) => {
			const params = {
				...defaultPagination,
				...search,
				...actions
			}
			onQuery(params, { pagination: defaultPagination }, {})
		})
	})

	const onSearch = useMemoizedFn(() => {
		searchRef.current?.validateFields().then(formData => {
			const pagination = defaultPagination
			const params = { ...defaultPagination, ...formData }
			onQuery(params, { pagination }, { ...history, pagination, params })
		})
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const pagination = { page: state.pagination?.size === size ? page : 1, size }
		const params = {
			...history.params,
			...pagination
		}
		onQuery(params, { pagination }, { ...history, pagination, params })
	})

	const init = useMemoizedFn(() => {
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
	})

	useImperativeHandle(ref, () => ({ searchRef, actionsRef, tableRef, init }), [])

	const alertNode = useMemo<React.ReactNode>(() => {
		if (React.isValidElement(alert)) return alert
		const alertProps = (alert as AlertProps) ?? {}
		if (Object.keys(alertProps).length > 0) return <Alert {...alertProps} />
		return null
	}, [alert])

	const pagination = useMemo(
		() => ({
			current: state.pagination?.page,
			pageSize: state.pagination?.size,
			showSizeChanger: true,
			showQuickJumper: true,
			total: state.total,
			showTotal: (total: number) => `共${total}条`,
			onChange: onPaginationChange
		}),
		[state.pagination?.page, state.pagination?.size, state.total, onPaginationChange]
	)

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
				{alertNode}
				<Config
					ref={tableRef}
					{...table}
					tabKey={tabKey}
					loading={state.loading}
					dataSource={state.records}
					pagination={pagination}
				/>
			</div>
		</div>
	)
})

export type { FCP as TableProps, TableReference }

export default React.memo(Index)
