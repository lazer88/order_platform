import useLocation from '@/hooks/use-location'
import React, { useMemo } from '@shared/deps/react'
import { TableRefProps } from '../table/interface'
import { FCP, History } from '../interface'
import Table from '../table'
import { useMemoizedFn } from '@shared/deps/ahooks'

import { pagination } from '@/const'
import { useHistoryState } from '@/hooks'

interface ITabTable extends Partial<FCP> {
	// cacheKey: string
}

const TabTable = React.forwardRef<TableRefProps, ITabTable>(({ tableId = '', ...props }, ref) => {
	const { state } = useLocation()
	const [history, setHistory] = useHistoryState<Partial<History>>({
		fold: true,
		pagination
    })
	const currentHistory = useMemo(() => {
		const currentHistory = history.tab?.[tableId] ?? {}
		// 兼容 没有pagination的时候，点击分页还是第一页
		if (!currentHistory.pagination) {
			currentHistory.pagination = { ...pagination }
		}
		return currentHistory
	}, [history.tab, tableId])

	const setCurrentHistory = useMemoizedFn(values => {
		if (typeof values !== 'function') {
			setHistory({ tab: { ...(state?.tab ?? {}), [tableId]: { ...history.tab?.[tableId], ...values } } })
		}
	})

	return (
		<Table
			type="tab"
			ref={ref}
			history={currentHistory}
			tableId={tableId}
			setHistory={setCurrentHistory}
			{...props}
		/>
	)
})

export default TabTable
