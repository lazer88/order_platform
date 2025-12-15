import React, { useEffect } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Divider, Spin } from '@shared/deps/antd'
import { State } from './interface'
import Header from './components/header'
import Task from './components/task'
import _ from 'lodash'

const Index: React.FC = () => {
	const [state, setState] = useSetState<Partial<State>>({})

	const init = useMemoizedFn(() => {
		setState({ loading: true })
		setTimeout(() => {
			const records = Array.from({ length: 32 }).map((_, index) => ({
				id: index,
				channelCode: (Math.floor(Math.random() * 3) + 1).toString(),
				status: Math.floor(Math.random() * 3) + 1,
				updateBy: 'admin',
				updateTime: '2024-01-01 00:00:00'
			}))
			setState({
				loading: false,
				info: {
					name: '销售任务单1',
					taskNo: 'RW202601012866',
					status: Math.floor(Math.random() * 3) + 1,
					productionCategoryId: 9,
					saleYear: '2023',
					timeRange: ['2023-01-01', '2023-12-31'],
					orgId: 1
				},
				records
			})
		}, 1000)
	})

	useEffect(init, [])

	return (
		<Spin spinning={state.loading}>
			<Header {...state.info} />
			<Divider size="middle" />
			<Task {...state.info} records={state.records} />
		</Spin>
	)
}

export default React.memo(Index)
