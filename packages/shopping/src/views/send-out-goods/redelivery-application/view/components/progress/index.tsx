import React, { useEffect } from 'react'
import { columns } from '@/components/approval/config'
import { Table } from 'antd'
import { Locations } from '../../interface'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn, useSetState } from 'ahooks'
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
