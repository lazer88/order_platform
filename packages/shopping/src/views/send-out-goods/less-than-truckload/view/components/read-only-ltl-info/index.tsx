import React, { useMemo, useState } from '@shared/deps/react'
import { columns as paymentAccountColumns } from '../../../../redelivery-application/view/components/payment-account-info/config'
import { FCP, State } from './interface'
import { Modal, Table } from '@shared/deps/antd'
import { columnsFactory, paymentAccountList } from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'

const Index: React.FC<FCP> = props => {
	const [state, setState] = useSetState<Partial<State>>({ open: false, paymentAccountList: [] })

	const onView = useMemoizedFn((id: number) => {
		const list = paymentAccountList?.filter(item => item.id === id)
		setState({ open: true, paymentAccountList: list })
	})

	const columns = useMemo(() => {
		return columnsFactory({ onView })
	}, [])

	const selectedRowKeys = useMemo(() => {
		return props.value?.filter(item => item.isSelected).map(item => item.id ?? 0)
	}, [props.value])

	return (
		<>
			<Table
				rowKey={'id'}
				rowSelection={{ type: 'radio', selectedRowKeys, getCheckboxProps: () => ({ disabled: true }) }}
				columns={columns}
				dataSource={props.value}
				pagination={false}
			/>
			<Modal
				title="物流公司对公打款账号"
				open={state.open}
				width={1200}
				onCancel={() => setState({ open: false })}
				onOk={() => setState({ open: false })}
			>
				<Table
					rowKey={'id'}
					columns={paymentAccountColumns}
					dataSource={state.paymentAccountList}
					pagination={false}
				/>
			</Modal>
		</>
	)
}

export default Index
