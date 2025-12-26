import React, { useCallback, useMemo, useRef } from 'react'
import { columnsMerge, properties } from './config'
import { Columns } from './interface'
import { getSalesTaskPage } from '@/api/sales-task/manage'
import TableRender, { TableReference } from '@oms/components/table'
import actions from './components/actions'

const Index: React.FC = () => {
	const tableRef = useRef<TableReference>(null)
	const columns = useMemo(() => columnsMerge({ actions, tableRef }), [])

	const onRequest = useCallback(params => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			getSalesTaskPage(params)
				.then(({ data }) => resolve(data))
				.catch(reject)
		})
	}, [])

	return (
		<TableRender ref={tableRef} properties={properties} table={{ rowKey: 'id', columns }} onRequest={onRequest} />
	)
}

export default React.memo(Index)
