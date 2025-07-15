import FormRender, { FormInstance } from '@/components/form-render'
import { Modal } from '@shared/deps/antd'
import { FC, useRef } from '@shared/deps/react'
import { batchNumSchema } from '../config'

interface IProps {
	open: boolean
	onClose: () => void
	onDetermine: (data: { deliveryBatchNum: string }) => void
}

const BatchEditNumModal: FC<IProps> = ({ open, onClose, onDetermine }) => {
	const batchFormRef = useRef<FormInstance>(null)

	const closeModal = () => {
		batchFormRef.current?.resetFields()
		onClose()
	}

	const onDetermineBatchNum = () => {
		batchFormRef.current?.validateFields().then(res => {
			onDetermine(res)
			closeModal()
		})
	}

	return (
		<Modal title="批量修改发货批次号" open={open} onOk={onDetermineBatchNum} onCancel={closeModal}>
			<FormRender ref={batchFormRef} schema={batchNumSchema} />
		</Modal>
	)
}

export default BatchEditNumModal
