import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useEffect, useContext, useState, useMemo } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import { completeTask, queryTaskFormFieldPermission } from '@/api/finance/price-apply'
import { AContext } from '@/components/approval'
import { PContext } from '.'
import BasicPrice from './components/basic-approval/basic-price'
import PolityPrice from './components/polity-price'
import AdjustApproval from './components/adjust-approval'
import DesignatedPrice from './components/designated-price'
import { Button, message } from '@shared/deps/antd'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { ReactBus } from '@/utils'
import { listPriceTypeByIdList } from '@/api/finance/price-list'

export default () => {
	const {
		taskId,
		taskKey,
		taskName,
		processInstanceId,
		toggle,
		onAsyncInit,
		onCancel,
		onSetApprovalState,
		onParamsHandler
	} = useContext(AContext)
	const { onUpdateConfig } = useContext(PContext)
	const { state: HistoryState } = useLocation()
	const { path, businessKey } = HistoryState ?? {}
	const [modalData, setModalData] = useState<ConfirmProps>({
		visible: false,
		title: '',
		description: ''
	})
	const [priceType, setPriceType] = useState(0)
	const approveDetails: Record<number, JSX.Element> = {
		1: <BasicPrice priceId={Number(businessKey)} />, //  基准价格表审批
		2: <PolityPrice priceId={Number(businessKey)} />, //  政策价格表审批
		3: <DesignatedPrice priceId={Number(businessKey)} />, //  指定价格表审批
		4: <AdjustApproval adjustId={Number(businessKey)} /> //  基准价，政策价，指导价调整审批
	}

	const init = useMemoizedFn(() => {
		toggle?.()
		// onUpdateConfig?.({ okButtonProps: { onClick: priceListSubmit } })
		onAsyncInit?.()
			.then(() => {})
			.finally(() => {
				toggle?.()
			})
	})

	const priceListSubmit = useMemoizedFn(async () => {
		onParamsHandler?.().then(params => {
			onSetApprovalState?.({ submit: true })
			completeTask({
				...params,
				businessDataJson: approvalType === 4 ? JSON.stringify({ id: Number(businessKey) }) : ''
			})
				.then(() => {
					message.success('提交成功')
					onCancel?.()
				})
				.catch(err => {
					onSetApprovalState?.({ submit: false })
					console.log(err)
					if (err.response?.data?.popupType == 2) {
						setModalData({
							title: '操作失败',
							visible: true,
							description: [1, 2, 3].includes(approvalType ?? 0) ? '审批价格表' : '审批调整单',
							content: <span>{err.response.data.msg}</span>,
							warningMsg: '操作失败，请检查！',
							footer: [
								<Button type="primary" onClick={() => setModalData({ visible: false, title: '' })}>
									确定
								</Button>
							]
						})
					}
				})
		})
	})

	useEffect(() => {
		if (onUpdateConfig) {
			console.log(taskName)
			onUpdateConfig({
				okButtonProps: {
					onClick: priceListSubmit
				},
				footer: taskName ? undefined : (
					<div
						style={{
							display: 'flex',
							justifyContent: 'center',
							gap: '8px',
							marginTop: '16px',
							paddingTop: '16px',
							borderTop: '1px solid #f0f0f0'
						}}
					>
						<Button
							type="primary"
							ghost
							onClick={() => {
								ReactBus.$emit('closeCurrentPage', { to: path })
							}}
						>
							关闭
						</Button>
					</div>
				)
			})
		}
	}, [onUpdateConfig, taskName])

	//  根据id查价格表类型
	const getType = useMemoizedFn(() => {
		if (businessKey) {
			listPriceTypeByIdList([Number(businessKey)]).then(({ data }) => {
				const type = data[0]?.type ?? 1
				setPriceType(type)
			})
		}
	})

	const approvalType = useMemo(() => {
		if (priceType) {
			const type = HistoryState?.processKey?.indexOf('adjust') > -1 ? 4 : priceType
			return type
		}
	}, [priceType])

	useEffect(() => {
		init()
	}, [])

	useEffect(() => {
		if (HistoryState?.processKey?.indexOf('adjust') > -1) {
			//  调整审批页面默认价格表类型4
			setPriceType(4)
		} else {
			//  审批中心数据无法判断价格表类型，提交审批页需根据业务id查询
			getType()
		}
	}, [HistoryState])

	return (
		<>
			{approvalType && <div>{approveDetails[approvalType]}</div>}
			<ConfirmModal
				{...modalData}
				onCancel={() => {
					setModalData({ visible: false, title: '' })
				}}
			/>
		</>
	)
}
