import { Modal, Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import index from '@/components/card-customer-add'
import { useSetState } from '@shared/deps/ahooks'
import { useEffect, useState } from '@shared/deps/react'
import { getOrderDeliveryExternalWarehouse } from '@/api/send-out-goods/send-order/add'
import { columnsConfig } from '../config'
import { ISelfReceiveTable } from '../interface'
import { useEye } from '../use-eye'

interface Props {
	open: boolean
	onClose: () => void
	selectedId: number
	onConfirm: (data: ISelfReceiveTable[]) => void
}

const WareHouseModal = (props: Props) => {
	const { open, onClose, selectedId, onConfirm } = props
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [tableData, setTableData] = useSetState<{ loading: boolean; data: ISelfReceiveTable[] }>({
		loading: false,
		data: []
	})
    const [eyeOpen, EyeWrapper] = useEye()

	const closeModal = () => {
		onClose()
	}

	useEffect(() => {
		if (open) getData()
	}, [open])

	useEffect(() => {
		if (selectedId) setSelectedRowKey([selectedId])
	}, [selectedId])

	const getData = () => {
		setTableData({ loading: true })
		getOrderDeliveryExternalWarehouse()
			.then(({ data }) => {
				setTableData({
					data: data.map((i: { warehouseCode: string; warehouseName: string }) => {
						return { ...i, externalWarehouseCode: i.warehouseCode, externalWarehouseName: i.warehouseName }
					})
				})
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKey: React.Key[]) => {
			setSelectedRowKey(selectedRowKey)
		}
	}

	const onOk = () => {
		const chooseData = tableData.data.filter(i => selectedRowKey.includes(i.id))
		onConfirm(chooseData)
		closeModal()
	}

	return (
		<Modal open={open} title="选择外仓" onCancel={closeModal} width={1200} onOk={onOk}>
            {EyeWrapper}
			<Table
				columns={columnsConfig('4', eyeOpen)}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey="id"
				scroll={{ y: 500 }}
				rowSelection={{ type: 'radio', ...rowSelection }}
				pagination={false}
			></Table>
		</Modal>
	)
}

export default WareHouseModal
