import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useRef, useState } from 'react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useBoolean } from '@/hooks'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { Button, message, Space, Form, Input, Typography } from 'antd'
import { adjustCancel, adjustPage, monthPlanCancel, monthPlanDelete, planPage, summaryPage } from '@/api/monthly'
import AuthWrapper from '@/components/auth-wrapper'
import { DataType } from '../const'

import CancelModal from '../components/cancel-modal'
import DeleteModal from '../components/delete-modal'

type Props = {
	items: string[]
	type: 'link' | 'button'
	record: DataType
	activePane: string
	cancelSuccess: () => void
	deleteSuccess: () => void
}

const Index = (props: Props) => {
	const navigate = useNavigate()
	const { items, record, activePane, cancelSuccess, deleteSuccess } = props
	const [pane, setPane] = useState('')
	const [cancelModal, onCancelModal] = useBoolean(false)
	const [deleteModal, onDeleteModal] = useBoolean(false)
	const [loading, setLoading] = useBoolean(false)
	const [id, setId] = useState<number | null>(null)

	const actionConf = {
		view: {
			title: '查看',
			per: '/monthly/plan/detail',
			func: (record: DataType) => navigate('/monthly/plan/detail', { state: { id: record.id } })
		},
		approve: {
			title: '审批',
			per: '/monthly/plan/approve',
			func: (record: DataType) =>
				navigate('/monthly/plan/approve', {
					state: { businessKey: record.id, processInstanceId: record?.processInstanceId }
				})
		},
		edit: {
			title: '修改',
			per: '/monthly/plan/edit',
			func: (record: DataType) => navigate('/monthly/create-plan', { state: { id: record.id } })
		},
		cancel: {
			title: '取消计划',
			per: '/monthly/plan/cancel',
			func: (record: DataType, activePane: string) => goCancel(record.id, activePane)
		},
		delete: {
			title: '删除',
			per: '/monthly/plan/delete',
			func: (record: DataType) => goDelete(record.id)
		}
	}
	const goCancel = (id: number, activePane: string) => {
		onCancelModal.on()
		setPane(activePane)
		setId(id)
	}
	const goDelete = (id: number) => {
		onDeleteModal.on()
		setId(id)
	}
	const cancelOk = () => {
		setLoading.on()
		let cancelApi = pane == '1' ? monthPlanCancel : adjustCancel
		cancelApi({ id })
			.then((res: any) => {
				cancelSuccess()
				setLoading.off()
			})
			.finally(() => {
				setLoading.off()
				onCancelModal.off()
			})
	}
	const deleteOk = () => {
		setLoading.on()
		id &&
			monthPlanDelete(id)
				.then((res: any) => {
					deleteSuccess()
				})
				.finally(() => {
					setLoading.off()
					onDeleteModal.off()
				})
	}

	return (
		<>
			<Space>
				{items?.map(item => {
					const actionConfig = Object.values(actionConf).find(i => i.title === item)
					if (!actionConfig) return null
					const { title, func, per } = actionConfig
					const isCancelPlan = title === '取消计划'

					return (
						<AuthWrapper key={item} permissionId={per || ''}>
							{props.type === 'link' ? (
								<Typography.Link
									type={isCancelPlan ? 'danger' : undefined}
									onClick={() => func(record, activePane)}
									style={{ cursor: 'pointer' }}
								>
									{title}
								</Typography.Link>
							) : (
								<Button
									type="primary"
									ghost
									danger={isCancelPlan}
									onClick={() => func(record, activePane)}
								>
									{title}
								</Button>
							)}
						</AuthWrapper>
					)
				})}
			</Space>
			{cancelModal && (
				<CancelModal
					cancelModal={cancelModal}
					loading={loading}
					onCancel={() => onCancelModal.off()}
					cancelOk={cancelOk}
				/>
			)}
			{deleteModal && (
				<DeleteModal
					deleteModal={deleteModal}
					loading={loading}
					onCancel={() => onDeleteModal.off()}
					deleteOk={deleteOk}
				/>
			)}
		</>
	)
}
export default Index
