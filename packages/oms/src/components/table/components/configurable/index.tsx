import React, { useEffect, useMemo, useRef } from '@shared/deps/react'
import { useDebounceFn, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { SettingOutlined } from '@ant-design/icons'
import { useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { getTextHash } from '@/utils/common'
import { findOne, save } from '@/api/common/compoents/table-config'
import { tenantId, ADMIN_BASE_PATH, toAdminPath } from '@/const'
import { Column, ColumnsType, FCP, State } from './interface'
import type { Reference } from 'rc-table'
import { Button, Table } from '@shared/deps/antd'
import { columnsToTableConfigColumns, getColumns, tableColumnsToConfigColumns } from './util'
import ConfigModal from './components/config'
import headerCell from './components/header/cell'
import bodyCell from './components/body/cell'
import style from './style.module.scss'

const Index = React.forwardRef<Reference, Partial<FCP>>((props, ref) => {
	const {
		tabKey = 'base',
		columns: _columns,
		components: _components,
		summary: _summary,
		scroll,
		loading,
		...restProps
	} = props
	const { pathname } = useLocation()
	const { user, routes } = useSelector((store: StoreState) => store.counter)

	const [state, setState] = useSetState<Partial<State>>({
		open: false,
		version: 0,
		loading: false,
		submit: false,
		config: {}
	})

	const tableConfigCode = useMemo(() => {
		return getTextHash(`table-config-${user?.id}-${pathname}-${tabKey}`)
	}, [pathname, tabKey, user?.id])

	const tableConfigPathName = useMemo(() => {
		const breadcrumb =
			routes
				.find(({ path }) => (pathname.startsWith(ADMIN_BASE_PATH) ? toAdminPath(path) : path === pathname))
				?.label.split('-') ?? []
		return breadcrumb.join('-')
	}, [pathname])

	const components = useMemo(() => {
		return {
			..._components,
			header: { ..._components?.header, cell: headerCell },
			body: { ..._components?.body, cell: bodyCell }
		}
	}, [_components])

	const onSubmit = useMemoizedFn((config: Record<string, Partial<Column>>) => {
		const resolvedColumns = getColumns({ columns: _columns, config })
		const params = {
			tenantId,
			tableConfigCode,
			tableConfigPath: pathname,
			tableConfigPathName,
			tableConfigColumns: columnsToTableConfigColumns(resolvedColumns)
		}
		return save(params)
	})

	const { run: onDebounceSubmit, cancel: cancelDebounceSubmit } = useDebounceFn(onSubmit, { wait: 500 })

	// 使用 rAF 节流：同一帧内的多次拖拽事件只 setState 一次，避免阻塞主线程
	const resizeRafRef = useRef<number | null>(null)
	const pendingResizeRef = useRef<Map<string, number>>(new Map())

	const resize = useMemoizedFn((cellId: string, width: number) => {
		pendingResizeRef.current.set(cellId, width)
		if (resizeRafRef.current !== null) return
		resizeRafRef.current = window.requestAnimationFrame(() => {
			resizeRafRef.current = null
			const pending = pendingResizeRef.current
			if (pending.size === 0) return
			const { config = {} } = state
			const next = { ...config }
			pending.forEach((w, id) => {
				next[id] = { ...next[id], width: w }
			})
			pending.clear()
			setState({ config: next })
		})
	})

	useEffect(() => {
		return () => {
			if (resizeRafRef.current !== null) {
				window.cancelAnimationFrame(resizeRafRef.current)
				resizeRafRef.current = null
			}
		}
	}, [])

	const stop = useMemoizedFn(() => {
		onDebounceSubmit(state.config ?? {})
	})

	const columns = useMemo(() => {
		const { config } = state
		return getColumns({ columns: _columns, config, resize, stop })
	}, [state.config, _columns])

	const onOk = useMemoizedFn((config: Record<string, Partial<Column>>) => {
		// 打开弹窗点击确定时，先取消可能在排队的拖拽保存，避免两个请求乱序到达
		cancelDebounceSubmit()
		setState({ submit: true })
		onSubmit(config)
			.then(() => {
				setState({ open: false, submit: false, config })
			})
			.catch(() => {
				setState({ submit: false })
			})
	})

	const onOpen = useMemoizedFn(() => {
		setState({ open: true, version: Date.now() })
	})

	const onCancel = useMemoizedFn(() => {
		setState({ open: false })
	})

	const init = useMemoizedFn(() => {
		if (!user?.id) return
		setState({ loading: true })
		findOne(tableConfigCode)
			.then(({ data }) => {
				const { tableConfigColumns = [] } = data ?? {}
				setState({ config: tableColumnsToConfigColumns(tableConfigColumns), loading: false })
			})
			.catch(() => {
				setState({ config: {}, loading: false })
			})
		return () => {
			cancelDebounceSubmit()
		}
	})

	useEffect(init, [tableConfigCode])

	const tableScroll = useMemo(() => scroll ?? { x: 'max-content' }, [scroll])
	const okButtonProps = useMemo(() => ({ loading: state.submit }), [state.submit])

	return (
		<div className={style.table_wrapper}>
			<Table
				ref={ref}
				{...restProps}
				loading={state.loading || loading}
				components={components}
				columns={columns}
				scroll={tableScroll}
			/>
			<Button
				className={style.config}
				icon={<SettingOutlined />}
				disabled={state.loading || !!loading}
				onClick={onOpen}
			/>
			<ConfigModal
				open={state.open}
				version={state.version}
				records={columns}
				okButtonProps={okButtonProps}
				onCancel={onCancel}
				onOk={onOk}
			/>
		</div>
	)
})

export type { FCP as TableProps, ColumnsType }

export default React.memo(Index)
