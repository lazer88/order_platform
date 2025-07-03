import { getPaymentAccount } from '@/api/send-out-goods/redelivery-application'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Table } from '@shared/deps/antd'
import { columns } from './config'
import { FCP, State } from './interface'
import React, { useEffect } from '@shared/deps/react'

const Index: React.FC<FCP> = props => {
	const [state, setState] = useSetState<Partial<State>>({})

	const init = useMemoizedFn(() => {
		getPaymentAccount(1)
			.then(({ data }) => {
				const [first = {}] = data ?? []
				props.onChange(first.id)
				setState({ list: data, selectedRowKeys: [first.id] })
			})
			.finally(() => {
				setState({ loading: false })
			})
	})

	useEffect(init, [])

	return (
		<Table
			rowKey="id"
			loading={state.loading}
			columns={columns}
			dataSource={state.list?.filter(item => item.id === props.value)}
			pagination={false}
			scroll={{ x: 1800 }}
		/>
	)
}

export default Index
