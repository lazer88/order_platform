import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, PaginationProps, Table, message } from '@shared/deps/antd'
import { FC, useRef, useState, useEffect, MouseEvent } from '@shared/deps/react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
	COMPANY_CREDIT_LIMIT_PERMISSION,
	CREDIT_LIMIT_APPROVAL_PAGE,
	LocationState,
	TabState,
	searchSchema,
	tabColumns
} from './config'
import { PlusOutlined } from '@ant-design/icons'
import FormRender, { FormInstance } from '@/components/form-render'
import Style from './index.module.scss'
import AuthWrapper from '@/components/auth-wrapper'
import ApplyDrawer from '../components/apply-drawer'
import { creditLimitCompanyUpdate, getCompanyCreditLimitPage } from '@/api/finance/company-credit-limit'
import { ICompanyCreditLimitPageItem } from '@/interface/credit-limit'
import { KEY } from '@/views/approval/finance-credit-limit/view/config'
import TableRender, { TableRefProps } from '@/components/table-render'

interface IProps {
	dict: Record<string, any>
}

const CompanyCreditLimit: FC<IProps> = ({ dict }) => {
	const navigate = useNavigate()
	const [table, setTable] = useSetState<TabState>({ loading: false, data: [], total: 0 })
	const tableForm = useRef<TableRefProps>(null)
	const [modalVisible, setModalVisible] = useState(false)
	const [modalData, setModalData] = useSetState({
		id: undefined,
		isCheck: false
	})

	const onRequest = useMemoizedFn(async (formData: any) => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			setTable({
				loading: true
			})
			getCompanyCreditLimitPage({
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
		navigate(COMPANY_CREDIT_LIMIT_PERMISSION.APPROVE, {
			state: {
				// id: record?.id,
				taskId: record?.taskId,
				processInstanceId: record?.processInstanceId,
				businessKey: record?.id,
				processKey: KEY.COMPANY
			}
		})
		// navigate(COMPANY_CREDIT_LIMIT_PERMISSION.APPROVE, {
		// 	state: {
		// 		id: record?.id,
		// 		taskId: record?.taskId,
		// 		processInstanceId: record?.processInstanceId,
		//         // businessKey: record?.id,
		//         // processKey: KEY.COMPANY
		// 	}
		// })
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
		setModalData({
			id: undefined,
			isCheck: false
		})
		if (refresh) {
			tableForm.current?.tableInit()
		}
	})

	// 接口补偿
	const handleUpdate = useMemoizedFn(async (record: ICompanyCreditLimitPageItem) => {
		setTable({ loading: true })
		try {
			const res = await creditLimitCompanyUpdate(record.id)
			if (res.data) {
				message.success('更新成功')
				tableForm.current?.tableInit()
			} else {
				message.error('更新失败，请重试')
			}
		} catch (e) {
			setTable({ loading: false })
		}
	})

	return (
		<>
			<div className={Style['index']}>
				<TableRender
					ref={tableForm}
					query={{ properties: searchSchema(dict) }}
					actions={
						<AuthWrapper permissionId={COMPANY_CREDIT_LIMIT_PERMISSION.APPLY}>
							<div className={Style['btn-wrapper']}>
								<Button
									className="add-btn"
									type="primary"
									disabled={table.loading}
									icon={<PlusOutlined />}
									onClick={handleAddValue}
								>
									申请额度
								</Button>
							</div>
						</AuthWrapper>
					}
					rowKey="id"
					scroll={{ x: 2950 }}
					columns={tabColumns(toApproval, handleEditAndSee, dict, handleUpdate)}
					onRequest={onRequest}
				/>
				<ApplyDrawer
					isCheck={modalData.isCheck}
					id={modalData.id}
					dict={dict}
					open={modalVisible}
					onClose={handleCloseDrawer}
				/>
			</div>
		</>
	)
}

export default CompanyCreditLimit
