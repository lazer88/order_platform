import React, { useMemo } from '@shared/deps/react'
import { FCP, History } from './interface'
import { TableRefProps } from './table/interface'
import { pagination } from '@/const'
import { useHistoryState } from '@/hooks'
import Tabs, { TabsProps } from './tabs'
import Table, { TableContext, TableRest, Actions } from './table'

const Index = React.forwardRef<TableRefProps, Partial<FCP>>((props, ref) => {
	const tab = useMemo(() => {
		const { tabs = {} } = props
		const { items } = tabs
		return items?.reduce<Record<string, Partial<History>>>((pver, cur, index) => {
			const { key = index } = cur
			return { ...pver, [key]: { fold: true, pagination } }
		}, {})
	}, [props.tabs?.items])
	const [history, setHistory] = useHistoryState<Partial<History>>({
		fold: true,
		pagination,
		tab,
		tabKey: props.tabs?.activeKey || props.tabs?.items?.[0]?.key || '0'
	})

	return props.tabs ? (
		<Tabs destroyInactiveTabPane ref={ref} history={history} setHistory={setHistory} {...props.tabs} />
	) : (
		<Table ref={ref} history={history} setHistory={setHistory} {...props} />
	)
})

export { TableContext }

export type { TableRest, TableRefProps, TabsProps, Actions }

export default Index
