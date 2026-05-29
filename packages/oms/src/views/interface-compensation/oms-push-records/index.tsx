import React, { useRef, useCallback, useMemo } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import TabTable, { Tab, TableReference } from '@/components/tab-table'
import { EVENT_TYPE_OPTIONS, getColumns, getProperties, REQUEST, TAB_KEY } from './config'
import { Columns, State } from './interface'
import { setRePush } from '@/api/interface-compensation/oms-push-records'
import { App } from '@shared/deps/antd'
import { useLocation } from 'react-router-dom'
import { useSetState } from '@shared/deps/ahooks'

const Index: React.FC = () => {
	const deliveryRef = useRef<TableReference>(null)
	const detailRef = useRef<TableReference>(null)
	const { modal } = App.useApp()
	const { pathname } = useLocation()
	const [state, setState] = useSetState<Partial<State>>({})

	const PATH_BASE = useMemo(() => stripAdminPath(pathname), [pathname])

	const onErrorLogView = useCallback(content => {
		modal.info({
			title: '查看错误日志',
			content
		})
	}, [])

	const onRequest = useCallback((tabKey: TAB_KEY, value: Partial<{ retryTimeRange: string[] }>) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			const { retryTimeRange = [], ...rest } = value
			const [retryTimeFrom, retryTimeTo] = retryTimeRange
			const params = {
				...rest,
				eventTypes: EVENT_TYPE_OPTIONS[tabKey]?.map(({ value = '' }) => value),
				retryTimeFrom: retryTimeFrom ? new Date(`${retryTimeFrom} 00:00:00`) : void 0,
				retryTimeTo: retryTimeTo ? new Date(`${retryTimeTo} 23:59:59`) : void 0
			}
			REQUEST[tabKey](params)
				.then(({ data }) => {
					const { records, total } = data ?? {}
					resolve({ records, total })
				})
				.catch(reject)
		})
	}, [])

	const onSelected = useCallback(
		(keys: React.Key[], rows: Partial<Columns>[], tabKey: TAB_KEY) => {
			const { selectedRowKeys, selectedRows } = state
			const list = selectedRowKeys?.[tabKey] ?? []
			if (list.length === 0 && rows.length) {
				const [{ eventType }] = rows
				const _rows = rows.filter(item => item.eventType === eventType)
				const keys = _rows.map(item => item.id).slice(0, 10)
				setState({
					selectedRowKeys: { ...selectedRowKeys, [tabKey]: keys },
					selectedRows: { ...selectedRows, [tabKey]: _rows }
				})
			} else {
				setState({
					selectedRowKeys: { ...selectedRowKeys, [tabKey]: keys },
					selectedRows: { ...selectedRows, [tabKey]: rows }
				})
			}
		},
		[state.selectedRowKeys]
	)

	const onManualPush = useCallback(
		(tabKey: TAB_KEY) => {
			const { loading, selectedRowKeys } = state
			const keys = selectedRowKeys?.[tabKey] ?? []
			const ref = { [TAB_KEY.DELIVERY]: deliveryRef, [TAB_KEY.DETAIL]: detailRef }[tabKey]
			setState({ loading: { ...loading, [tabKey]: true } })
			setRePush(keys)
				.then(() => {
					ref.current?.init()
				})
				.finally(() => {
					setState({ loading: { ...loading, [tabKey]: false } })
				})
		},
		[state.loading, state.selectedRowKeys]
	)

	const items = useMemo(() => {
		const { loading, selectedRowKeys, selectedRows } = state
		const DELIVERY_LOADING = loading?.[TAB_KEY.DELIVERY] ?? false
		const DELIVERY_KEYS = selectedRowKeys?.[TAB_KEY.DELIVERY] ?? []
		const DELIVERY_ROWS = selectedRows?.[TAB_KEY.DELIVERY] ?? []
		const DETAIL_LOADING = loading?.[TAB_KEY.DETAIL] ?? false
		const DETAIL_KEYS = selectedRowKeys?.[TAB_KEY.DETAIL] ?? []
		const DETAIL_ROWS = selectedRows?.[TAB_KEY.DETAIL] ?? []
		const items: Partial<Tab>[] = [
			{
				ref: deliveryRef,
				title: '发货单相关',
				properties: getProperties(),
				actions: {
					items: [
						{
							type: 'primary',
							disabled: DELIVERY_KEYS.length === 0,
							loading: DELIVERY_LOADING,
							path: `${PATH_BASE}/manual-push`,
							children: '手动重推',
							onClick: () => onManualPush(TAB_KEY.DELIVERY)
						}
					]
				},
				table: {
					rowKey: 'id',
					rowSelection: {
						type: 'checkbox',
						selectedRowKeys: DELIVERY_KEYS,
						getCheckboxProps(record) {
							const { id = 0, eventType: ET, pushResult, retryResult } = record
							return {
								disabled:
									pushResult === 1 ||
									retryResult === 2 ||
									(DELIVERY_KEYS.length >= 10 && !DELIVERY_KEYS.includes(id)) ||
									(DELIVERY_ROWS.length
										? !DELIVERY_ROWS.some(({ eventType }) => eventType === ET)
										: void 0)
							}
						},
						onChange: (keys, rows) => onSelected(keys, rows, TAB_KEY.DELIVERY)
					},
					columns: getColumns({ onErrorLogView })
				},
				tabKey: TAB_KEY.DELIVERY,
				onRequest: value => onRequest(TAB_KEY.DELIVERY, value)
			},
			{
				ref: detailRef,
				title: '发货计划明细行相关',
				properties: getProperties({ tabKey: TAB_KEY.DETAIL }),
				actions: {
					items: [
						{
							type: 'primary',
							disabled: DETAIL_KEYS.length === 0,
							loading: DETAIL_LOADING,
							path: `${PATH_BASE}/manual-push`,
							children: '手动重推',
							onClick: () => onManualPush(TAB_KEY.DETAIL)
						}
					]
				},
				table: {
					rowKey: 'id',
					rowSelection: {
						type: 'checkbox',
						selectedRowKeys: DETAIL_KEYS,
						getCheckboxProps(record) {
							const { id = 0, eventType: ET, pushResult, retryResult } = record
							return {
								disabled:
									pushResult === 1 ||
									retryResult === 2 ||
									(DETAIL_KEYS.length >= 10 && !DETAIL_KEYS.includes(id)) ||
									(DETAIL_ROWS.length
										? !DETAIL_ROWS.some(({ eventType }) => eventType === ET)
										: void 0)
							}
						},
						onChange: (keys, rows) => onSelected(keys, rows, TAB_KEY.DETAIL)
					},
					columns: getColumns({ tabKey: TAB_KEY.DETAIL, onErrorLogView })
				},
				tabKey: TAB_KEY.DETAIL,
				onRequest: value => onRequest(TAB_KEY.DETAIL, value)
			}
		]
		return items
	}, [state.loading, state.selectedRowKeys])

	const onChange = useCallback((key: string) => {
		setState({ tabKey: key as TAB_KEY })
	}, [])

	return <TabTable items={items} onChange={onChange} />
}

export default React.memo(Index)
