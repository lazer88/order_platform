import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, PaginationProps, Table, message } from '@shared/deps/antd'
import { FC, useRef, useState, useEffect, MouseEvent } from '@shared/deps/react'
import { TabState, searchSchema, tabColumns } from './config'
import FormRender, { FormInstance } from '@/components/form-render'
import Style from './index.module.scss'
import { getDictInfo, STRUCTURE } from '@/utils/dict.handler'
import { getConfirmPaymentPage } from '@/api/finance/confirm-payment'
import ApplyDrawer from './components/apply-drawer'
import ConfirmPaymentApprovalDrawer from './components/approve-drawer'
import { TableRefProps } from '@/components/table-render'
import TabTable from '@/components/table-render/tab-table'

const dict = await getDictInfo(
	`finance_payment_recognition_application_status,finance_payment_recognition_status`,
	false,
	STRUCTURE.OBJECT_MAP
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

	const onRequest = useMemoizedFn(async params => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			setTable({ loading: true })
			getConfirmPaymentPage(params)
				.then(res => {
					resolve(res.data)
				})
				.catch(reject)
				.finally(() => {
					setTable({ loading: false })
				})
		})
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
			businessKey: undefined,
			processInstanceId: undefined
		})
		if (refresh) {
			tableForm.current?.tableInit()
		}
	})

	return (
		<>
			<div className={Style['index']} style={{ height: '100%' }}>
				<TabTable
					tableId="apply"
					ref={tableForm}
					query={{ properties: searchSchema(dict) }}
					scroll={{ x: 2950 }}
					columns={tabColumns(toApproval, handleEditAndSee, dict)}
					rowKey="id"
					onRequest={onRequest}
				/>
				<ApplyDrawer isCheck={true} id={modalData.id} open={modalVisible} onClose={handleCloseDrawer} />
				<ConfirmPaymentApprovalDrawer
					isApprovalCenter={false}
					id={modalData.id}
					open={approvalVisible}
					onClose={() => handleCloseDrawer(false)}
					businessKey={modalData.id}
					onUpdated={() => tableForm.current?.tableInit()}
					processInstanceId={modalData.processInstanceId}
				/>
			</div>
		</>
	)
}

export default ConfirmPaymentApply
