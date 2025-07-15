import { getPaymentAccount } from '@/api/order-management/redelivery-application'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { message, Modal, Space, Table, Typography } from '@shared/deps/antd'
import { columns } from './config'
import { FCP, State } from './interface'
import React, { useEffect } from '@shared/deps/react'
import Template from '@/components/template'

const Index: React.FC<FCP> = props => {
	console.log(props)
	const [state, setState] = useSetState<Partial<State>>({})

	const onSelect = useMemoizedFn((selectedRowKeys: React.Key[]) => {
		setState({ selectedRowKeys })
	})

	const onSubmit = useMemoizedFn(() => {
		const [selected] = state.selectedRowKeys ?? []
		if (selected) {
			props.onChange(selected)
			setState({ open: false })
		} else {
			message.error('请选择打款账号')
		}
	})

	const init = useMemoizedFn(() => {
		getPaymentAccount(1)
			.then(({ data }) => {
				const [first = {}] = data ?? []
				if (!first.id) {
					props.onChange(first.id)
				}
				setState({ list: data, selectedRowKeys: [first.id] })
			})
			.finally(() => {
				setState({ loading: false })
			})
	})

	useEffect(init, [])

	return (
		<Space direction="vertical" style={{ width: '100%' }}>
			<Template open={!props.readOnly}>
				<Typography.Link onClick={() => setState({ open: true })}>选择其他打款账号</Typography.Link>
			</Template>
			<Table
				rowKey="id"
				loading={state.loading}
				columns={columns}
				dataSource={state.list?.filter(item => item.id === props.value)}
				pagination={false}
				scroll={{ x: 1200 }}
			/>
			<Modal
				title={'选择打款账号'}
				open={state.open}
				width={1000}
				onCancel={() => setState({ open: false })}
				onOk={onSubmit}
			>
				<Table
					rowSelection={{ type: 'radio', selectedRowKeys: state.selectedRowKeys, onChange: onSelect }}
					columns={columns}
					dataSource={state.list}
					pagination={false}
					loading={state.loading}
					rowKey="id"
				/>
			</Modal>
		</Space>
	)
}

export default Index
