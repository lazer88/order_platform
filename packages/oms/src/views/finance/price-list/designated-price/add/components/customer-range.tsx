import { Button, Form, Space, Table, Typography } from '@shared/deps/antd'
import { WidgetProps } from '@shared/deps/form-render'
import type { ColumnsType } from '@shared/deps/antd'
import { useEffect, useState } from '@shared/deps/react'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import ChooseCustomer from '../../components/choose-customer'
import OperateModal from '../../../components/operate-modal'
import { IConfirmModalData } from '../../../interface'
import { ModalTypeEnum } from '../../../modal-type.enum'

interface Props extends Omit<WidgetProps, 'value'> {
	value?: any
}

interface DataType {
	id: number
	name: string
}

const CustomerRange = (props: Props) => {
	const { value } = props
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [pagination, setPagination] = useState<{ size: number; page: number }>({ size: 10, page: 1 })
	const [customerDrawer, setCusotmerDrawer] = useState(false)
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const columns: ColumnsType<DataType> = [
		{
			title: '序号',
			width: '10%',
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: '10%',
			render: (text: string, record: DataType, index: number) => (
				<Typography.Link
					style={{ color: 'red' }}
					onClick={() => {
						delCustomer(record.id)
					}}
				>
					删除
				</Typography.Link>
			)
		},
		{
			title: '客户名称',
			dataIndex: 'name'
		}
	]

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: DataType[]) => {
			setSelectedRowKey(selectedRowKeys)
		}
	}

	//  确认客户选择
	const confirmCustomer = (data: any) => {
		props.onChange([...data, ...(value || [])])
	}

	//  删除客户
	const delCustomer = (id: number) => {
		const newData = value.filter((i: { id: number }) => i.id !== id)
		props.onChange(newData)
	}

	//  批量删除客户
	const batchDelCustomer = () => {
		const newData = value.filter((i: { id: number }) => !selectedRowKey.includes(i.id))
		props.onChange(newData)
		setModalData({ visible: false })
		setSelectedRowKey([])
	}

	return (
		<div>
			{props.addons.getValues().customerScopeConfig === '2' ? (
				<>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
							marginBottom: 16
						}}
					>
						<Space>
							<Button type="primary" onClick={() => setCusotmerDrawer(true)}>
								选择客户
							</Button>
							{selectedRowKey.length > 0 && (
								<Button
									danger
									onClick={() => {
										setModalData({
											visible: true,
											num: selectedRowKey.length,
											operateType: ModalTypeEnum.BATCH_DEL
										})
									}}
								>
									批量删除
								</Button>
							)}
						</Space>
						<span>已选择{selectedRowKey.length}项</span>
					</div>
					<div>
						<Form.List name={props.addons.dataPath}>
							{() => {
								return (
									<Table
										columns={columns}
										dataSource={props.value}
										pagination={{
											showQuickJumper: true,
											showSizeChanger: true,
											pageSize: pagination.size,
											current: pagination.page,
											total: props.value?.length,
											showTotal: () => `共 ${props.value.length} 条记录`,
											pageSizeOptions: [10, 20, 30, 50, 100],
											onChange: (page, size) => {
												setPagination({ page, size })
											}
										}}
										rowKey="id"
										rowSelection={{
											type: 'checkbox',
											...rowSelection
										}}
									></Table>
								)
							}}
						</Form.List>
					</div>
				</>
			) : (
				<></>
			)}
			<ChooseCustomer
				open={customerDrawer}
				type="add"
				selectedIds={value?.map((i: { id: number }) => i.id)}
				onClose={() => setCusotmerDrawer(false)}
				onConfirm={confirmCustomer}
			/>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				priceType={3}
				onConfirm={batchDelCustomer}
			/>
		</div>
	)
}

export default CustomerRange
