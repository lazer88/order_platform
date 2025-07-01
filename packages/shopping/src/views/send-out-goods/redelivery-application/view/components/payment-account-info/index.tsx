import { getPaymentAccount } from '@/api/send-out-goods/redelivery-application'
import { useMemoizedFn, useSetState } from 'ahooks'
import { Table } from 'antd'
import { columns } from './config'
import { FCP, State } from './interface'
import React, { useEffect } from 'react'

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
