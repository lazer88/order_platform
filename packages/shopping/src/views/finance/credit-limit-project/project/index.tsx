import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, PaginationProps, Table, message } from '@shared/deps/antd'
import { FC, useRef, useState, useEffect, MouseEvent } from '@shared/deps/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PROJECT_CREDIT_LIMIT_PERMISSION, LocationState, TabState, searchSchema, tabColumns } from './config'
import { PlusOutlined } from '@ant-design/icons'
import FormRender, { FormInstance } from '@/components/form-render'
import Style from './index.module.scss'
import AuthWrapper from '@/components/auth-wrapper'
import ApplyDrawer from '../components/apply-drawer'
import { creditLimitProjectUpdate, getProjectCreditLimitPage } from '@/api/finance/project-credit-limit'
import { ICompanyCreditLimitPageItem } from '@/interface/credit-limit'
import { KEY } from '@/views/approval/finance-credit-limit/view/config'
import { CREDIT_LIMIT_APPROVAL_PAGE } from '../../credit-limit-company/company/config'
import TableRender, { TableRefProps } from '@/components/table-render'

interface IProps {
	dict: Record<string, any>
}

const ProjectCreditLimit: FC<IProps> = ({ dict }) => {
	const navigate = useNavigate()
	const [table, setTable] = useSetState<TabState>({ loading: false, data: [], total: 0 })
	const [modalVisible, setModalVisible] = useState(false)
	const [modalData, setModalData] = useSetState({
		id: undefined,
		isCheck: false
	})
	const tableForm = useRef<TableRefProps>(null)

	const onRequest = useMemoizedFn(async (formData: any) => {
		setTable({
			loading: true
		})
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			getProjectCreditLimitPage({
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
		navigate(PROJECT_CREDIT_LIMIT_PERMISSION.APPROVE, {
			state: {
				// id: record?.id,
				processInstanceId: record?.processInstanceId,
				taskId: record?.taskId,
				businessKey: record?.id,
				processKey: KEY.PROJECT
			}
		})
		// navigate(PROJECT_CREDIT_LIMIT_PERMISSION.APPROVE, {
		// 	state: {
		// 		id: record?.id,
		// 		processInstanceId: record?.processInstanceId,
		// 		taskId: record?.taskId,
		//         // businessKey: record?.id,
		//         // processKey: KEY.PROJECT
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

	const handleCloseDrawer = useMemoizedFn((refresh?: boolean) => {
		setModalData({
			id: undefined,
			isCheck: false
		})
		if (refresh) {
			tableForm.current?.tableInit()
		}
		setModalVisible(false)
	})

	// 更新操作
	const handleUpdate = useMemoizedFn(async (record: ICompanyCreditLimitPageItem) => {
		setTable({ loading: true })
		try {
			const res = await creditLimitProjectUpdate(record.id)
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
						<AuthWrapper permissionId={PROJECT_CREDIT_LIMIT_PERMISSION.APPLY}>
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
					columns={tabColumns(toApproval, handleEditAndSee, dict, handleUpdate)}
					scroll={{ x: 2950 }}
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

export default ProjectCreditLimit
