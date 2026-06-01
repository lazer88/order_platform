import useLocation from '@/hooks/use-location'
import React, {
	createContext,
	forwardRef,
	useCallback,
	useContext,
	useEffect,
	useImperativeHandle,
	useMemo,
	useRef
} from '@shared/deps/react'
import { Button, Table } from '@shared/deps/antd'
import type { Reference } from 'rc-table'
import { SettingOutlined } from '@ant-design/icons'
import { ForwardTable, State, TableConfigColumns, TableConfigProps, TableContextProps } from './interface'
import { useDebounceFn, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import {
	buildNested,
	getTableConfigColumns,
	getTableConfigColumnsDefault,
	getTableConfigColumnsMerge,
	mergeByCode
} from './utils'

import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { deepOmit, getTextHash } from '@/utils'
import { MainContext } from '../layouts'
import type { AnyObject } from '@shared/deps/antd'
import { findOne, save } from '@/api/common/compoents/table-config'
import { summaryArrayHandler } from './components/summary'
import { tenantId } from '@/const'
import { cx } from '@shared/deps'
import ConfigModal from './components/config-modal'
import ResizableTitle from './components/resizable-title'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'

const TableContext = createContext<Partial<TableContextProps>>({})

const Index = forwardRef<Reference, Partial<TableConfigProps>>((props, ref) => {
	const tableRef = useRef<Reference>(null)
	const {
		tableId = '',
		rowSelection: originalRowSelection,
		columns: originalColumns,
		components: originalComponents,
		summary: originalSummary,
		scroll,
		onRow: originalOnRow,
		loading,
		className,
		...restProps
	} = props
	const { pathname } = useLocation()
	const { user, routes } = useSelector((store: StoreState) => store.counter)
	const { scrollSize } = useContext(MainContext)

	const tableConfigCode = useMemo(() => {
		// console.log(tableId, getTextHash(`table-config-${user?.id}-${pathname}-${tableId}`))
		return getTextHash(`table-config-${user?.id}-${pathname}-${tableId}`)
	}, [pathname, tableId, user?.id])

	const tableConfigPathName = useMemo(() => {
		const breadcrumb = routes.find(({ path }) => path === pathname)?.label.split('-') ?? []
		return breadcrumb.join('-')
	}, [pathname])

	const [state, setState] = useSetState<State>({
		open: false,
		loading: false,
		tableConfigColumns: [],
		tableConfigScrollX: void 0,
		submit: false
	})

	const tableConfigColumns = useMemo(() => {
		return getTableConfigColumnsMerge(originalColumns, state.tableConfigColumns)
	}, [originalColumns, state.tableConfigColumns])

	const onTitleResize = useMemoizedFn((paths: string[], width: number) => {
		const value = buildNested(paths, width)
		const { tableConfigScrollX } = state
		const currentTableConfigColumns = mergeByCode([...tableConfigColumns], value)
		onDebounceSubmit({ tableConfigScrollX, tableConfigColumns: currentTableConfigColumns })
		setState({ tableConfigColumns })
	})

	// 标题拖拽结束更新列表总宽度差值
	const onTitleResizeStop = useMemoizedFn((differ: number) => {
		const { tableConfigScrollX: SCROLL_X_SIZE } = state
		const tableConfigScrollX = Math.max(
			1,
			Math.floor((SCROLL_X_SIZE ?? scrollSize?.width ?? window.innerWidth) + differ)
		)
		onDebounceSubmit({ tableConfigScrollX, tableConfigColumns })
		setState({ tableConfigScrollX })
	})

	const rowSelection = useMemo(() => {
		const { columnWidth = 32 } = originalRowSelection ?? {}
		return originalRowSelection
			? {
					...originalRowSelection,
					columnWidth
			  }
			: void 0
	}, [originalRowSelection])

	const columns = useMemo(() => {
		return getTableConfigColumns(originalColumns, tableConfigColumns)
	}, [originalColumns, tableConfigColumns])

	const components = useMemo(() => {
		return {
			...originalComponents,
			header: {
				...originalComponents?.header,
				cell: ResizableTitle
			}
		}
	}, [originalComponents])

	const summary = useCallback(
		(data: readonly any[]) => {
			if (originalSummary instanceof Array) {
				return summaryArrayHandler(data, columns, originalSummary, !!rowSelection?.type)
			} else if (originalSummary instanceof Function) {
				return originalSummary?.(data, columns)
			}
		},
		[originalSummary, columns]
	)

	const onRow = useCallback(
		(record: AnyObject, index?: number) => {
			const { onClick, ...restEvent } = originalOnRow?.(record, index) ?? {}
			return {
				...restEvent,
				onClick: (e: React.MouseEvent<any, MouseEvent>) => {
					const { parentElement } = e.target as HTMLElement
					const tr = parentElement?.closest('.ant-table-row')
					if (tr?.classList.contains('ant-table-row-click')) {
						tr.classList.remove('ant-table-row-click')
					} else {
						tr?.classList.add('ant-table-row-click')
					}
					onClick?.(e)
				}
			}
		},
		[props.onRow]
	)

	const onSubmit = (
		value: Partial<{ tableConfigColumns: Partial<TableConfigColumns<AnyObject>>[]; tableConfigScrollX: number }>
	) => {
		const { tableConfigColumns = [], tableConfigScrollX } = value
		const params = {
			tenantId,
			tableConfigCode,
			tableConfigPath: pathname,
			tableConfigPathName,
			tableConfigColumns: deepOmit(tableConfigColumns, 'required'),
			tableConfigScrollX: tableConfigScrollX ?? null
		}
		setState({ submit: true })
		save(params)
			.then(() => {
				setState({ tableConfigColumns, tableConfigScrollX, submit: false, open: false })
			})
			.catch(() => {
				setState({ submit: false })
			})
	}

	const { run: onDebounceSubmit, cancel: cancelDebounceSubmit } = useDebounceFn(onSubmit, { wait: 500 })

	const init = useMemoizedFn(() => {
		const originalTableConfigScrollX = typeof props.scroll?.x === 'number' ? props.scroll?.x : void 0
		setState({ loading: true })
		findOne(tableConfigCode)
			.then(({ data }) => {
				const { tableConfigColumns, tableConfigScrollX = originalTableConfigScrollX } = data ?? {}
				setState({ tableConfigColumns, tableConfigScrollX, loading: false })
			})
			.catch(() => {
				const tableConfigColumns = getTableConfigColumnsDefault(originalColumns)
				setState({ tableConfigColumns, tableConfigScrollX: originalTableConfigScrollX, loading: false })
			})
		return () => {
			cancelDebounceSubmit()
		}
	})

	useEffect(init, [tableId])

	useImperativeHandle(ref, () => tableRef.current as Reference, [tableRef.current])

	return (
		<div className={cx(className, style.table_config)}>
			<TableContext.Provider value={{ onTitleResize, onTitleResizeStop }}>
				<Table
					ref={tableRef}
					rowSelection={rowSelection}
					loading={state.loading || loading}
					columns={columns}
					components={components}
					summary={summary}
					scroll={{
						...scroll,
						x: state.tableConfigScrollX
					}}
					onRow={onRow}
					{...restProps}
				/>
			</TableContext.Provider>
			<ConfigModal
				open={state.open}
				columns={originalColumns}
				tableConfigColumns={tableConfigColumns}
				tableConfigScrollX={state.tableConfigScrollX}
				okButtonProps={{ loading: state.submit }}
				scroll={scroll}
				onSubmit={onSubmit}
				onClose={() => setState({ open: false })}
			/>
			<Button
				className={style.table_config_btn}
				icon={<SettingOutlined />}
				disabled={state.loading}
				onClick={() => setState({ open: true })}
			/>
		</div>
	)
})

const TableConfig = Object.assign(React.memo(Index) as any, {
	// 继承antd Table 的属性
	Column: Table.Column,
	ColumnGroup: Table.ColumnGroup,
	Summary: Table.Summary,
	SELECTION_COLUMN: Table.SELECTION_COLUMN,
	EXPAND_COLUMN: Table.EXPAND_COLUMN,
	SELECTION_ALL: Table.SELECTION_ALL,
	SELECTION_INVERT: Table.SELECTION_INVERT,
	SELECTION_NONE: Table.SELECTION_NONE
})

export { TableContext }

export type { TableConfigProps }

export default TableConfig as ForwardTable
