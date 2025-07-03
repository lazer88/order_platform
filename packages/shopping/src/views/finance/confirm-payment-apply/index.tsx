import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button } from '@shared/deps/antd'
import { FC, useRef, useState, useMemo } from '@shared/deps/react'
import { CONFIRM_PAYMENT_APPLY_PERMISSION, TabState, searchSchema, tabColumns } from './config'
import { PlusOutlined } from '@ant-design/icons'
import Style from './index.module.scss'
import AuthWrapper from '@/components/auth-wrapper'
import ApplyDrawer from './components/apply-drawer'
import { getDictDetails, ObjectMapStructure } from '@/utils/dict.handler'
import { getConfirmPaymentPage } from '@/api/finance/confirm-payment'
import ConfirmPaymentApprovalDrawer from './components/approve-drawer'
import TableRender, { TableRefProps } from '@/components/table-render'

const dict = await getDictDetails(
	`finance_payment_recognition_application_status,finance_payment_recognition_status,finance_file_type`,
	false,
	ObjectMapStructure
)

const ConfirmPaymentApply: FC = () => {
	const tableForm = useRef<TableRefProps>(null)
	const [table, setTable] = useSetState<TabState>({ loading: false, data: [], total: 0 })
	const [modalVisible, setModalVisible] = useState(false)
	const [modalData, setModalData] = useSetState({
		id: undefined,
		isCheck: false,
		businessKey: undefined,
		processInstanceId: undefined
	})
	const [approvalVisible, setApprovalVisible] = useState(false)

	const onRequest = useMemoizedFn(async (formData: any) => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			setTable({
				loading: true
			})
			getConfirmPaymentPage({
				...formData
			})
				.then(res => {
					resolve(res.data)
				})
				.catch(err => {
					reject(err)
				})
				.finally(() => {
					setTable({
						loading: false
					})
				})
		})
	})

	const handleAddValue = useMemoizedFn(() => {
		setModalVisible(true)
	})

	const toApproval = useMemoizedFn(record => {
		setModalData({
			id: record?.id,
			processInstanceId: record?.processInstanceId,
			businessKey: record?.id
		})
		setApprovalVisible(true)
	})

	const handleEditAndSee = useMemoizedFn((record, type) => {
		if (type === 1) {
			setModalData({
				id: record?.id,
				isCheck: true
			})
		} else {
			setModalData({
				id: record?.id,
				isCheck: false
			})
		}
		setModalVisible(true)
	})

	const handleCloseDrawer = useMemoizedFn(refresh => {
		setModalVisible(false)
		setApprovalVisible(false)
		setModalData({
			id: undefined,
			isCheck: false,
			processInstanceId: undefined,
			businessKey: undefined
		})
		if (refresh) {
			tableForm.current?.tableInit()
		}
	})

	const actions = useMemo(() => {
		return (
			<AuthWrapper permissionId={CONFIRM_PAYMENT_APPLY_PERMISSION.APPLY}>
				<div className="mb-16">
					<Button
						className="add-btn"
						type="primary"
						disabled={table.loading}
						icon={<PlusOutlined />}
						onClick={() => handleAddValue()}
					>
						认款申请
					</Button>
				</div>
			</AuthWrapper>
		)
	}, [table.loading])

	return (
		<>
			<div className={Style['index']}>
				<TableRender
					ref={tableForm}
					query={{ properties: searchSchema(dict) }}
					actions={actions}
					rowKey="id"
					scroll={{ x: 2950 }}
					columns={tabColumns(toApproval, handleEditAndSee, dict)}
					onRequest={onRequest}
				/>
				<ApplyDrawer
					isCheck={modalData.isCheck}
					id={modalData.id}
					open={modalVisible}
					onClose={handleCloseDrawer}
				/>
				<ConfirmPaymentApprovalDrawer
					open={approvalVisible}
					onUpdated={() => tableForm.current?.tableInit()}
					onClose={() => handleCloseDrawer(false)}
					businessKey={modalData.id}
					processInstanceId={modalData.processInstanceId}
				/>
			</div>
		</>
	)
}

export default ConfirmPaymentApply
