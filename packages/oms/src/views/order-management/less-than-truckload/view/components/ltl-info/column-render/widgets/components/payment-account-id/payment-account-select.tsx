import { message, Modal, Select, Table } from '@shared/deps/antd'
import React, { useRef } from '@shared/deps/react'
import { columns } from '@/views/order-management/redelivery-application/view/components/payment-account-select/config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { BaseSelectRef } from 'rc-select'
import { getPaymentAccount } from '@/api/order-management/redelivery-application'
import { Columns as PaymentAccountColumns } from '@/views/order-management/redelivery-application/view/components/payment-account-select/interface'

interface FCP {
	value?: number
	disabled?: boolean
	onChange?: (id: number) => void
}

const getPaymentAccountHandler = () => {
	return new Promise<Partial<PaymentAccountColumns>[] | undefined>(resolve => {
		getPaymentAccount(2)
			.then(({ data }) => {
				resolve(data)
			})
			.catch(() => resolve([]))
	})
}

const paymentAccountList = await getPaymentAccountHandler()

const Index: React.FC<FCP> = props => {
	const ref = useRef<BaseSelectRef>(null)
	const [state, setState] = useSetState({ open: false, id: 0 })

	const onSelect = useMemoizedFn(() => {
		setState({ open: true })
	})

	const onChange = useMemoizedFn(selectedRowKeys => {
		const [first] = selectedRowKeys
		setState({ id: first as number })
	})

	const onRowClick = useMemoizedFn((record: Partial<PaymentAccountColumns>) => {
		const { id = 0 } = record
		setState({ id })
	})

	const onSubmit = useMemoizedFn(() => {
		if (state.id) {
			props.onChange?.(state.id) // 选中第一个
			setState({ open: false })
		} else {
			message.warning('请选择打款账号')
		}
	})

	return (
		<>
			<Select
				ref={ref}
				value={props.value}
				disabled={props.disabled}
				placeholder={'请选择'}
				open={false}
				options={paymentAccountList}
				fieldNames={{
					label: 'account',
					value: 'id'
				}}
				allowClear
				onClick={onSelect}
			/>
			<Modal
				title="选择打款账号"
				open={state.open}
				width={1000}
				onCancel={() => setState({ open: false })}
				onOk={onSubmit}
			>
				<Table
					rowSelection={{ type: 'radio', selectedRowKeys: [state.id], onChange }}
					rowKey={'id'}
					columns={columns}
					dataSource={paymentAccountList}
					pagination={false}
					scroll={{ x: 1800 }}
					onRow={record => ({ onClick: () => onRowClick(record) })}
				/>
			</Modal>
		</>
	)
}

export { paymentAccountList }

export default Index
