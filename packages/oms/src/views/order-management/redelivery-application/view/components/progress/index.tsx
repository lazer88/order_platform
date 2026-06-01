import useLocation from '@/hooks/use-location'
import React, { useEffect } from '@shared/deps/react'
import { columns } from '@/components/approval/config'
import { Table } from '@shared/deps/antd'
import { Locations } from '../../interface'

import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getTaskListPage } from '@/api/approval'

const Index: React.FC = () => {
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState({ loading: true, list: [] })

	const init = useMemoizedFn(() => {
		const { processInstanceId } = History ?? {}
		if (processInstanceId) {
			const params = { processInstanceId, showProgressName: true }
			getTaskListPage(params).then(({ data }) => {
				setState({
					loading: false,
					list: data
				})
			})
		} else {
			setState({ loading: false })
		}
	})

	useEffect(init, [History?.processInstanceId])

	return <Table rowKey={'id'} loading={state.loading} columns={columns} dataSource={state.list} pagination={false} />
}

export default Index
