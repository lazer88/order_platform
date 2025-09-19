import ApprovalDrawer from '@/components/approval/components/approval-drawer'
import CheckDrawerContent from '../check-drawer/content'
import { DFCP } from '@/views/approval/components/drawer-map/interface'
import { FC, useEffect, useRef } from '@shared/deps/react'
import { IConsultFobListItem } from '@/interface/consult-order'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { deliveryInnerSubmit } from '@/api/consult/other-consult'
import { message } from '@shared/deps/antd'
import { getTaskListHistoryPage } from '@/api/approval'
import { CONSULT_TYPE_PROCESS_KEY, CREATE_CONSULT_STATUS } from '../../config'

const OrderConsultApprovalDrawer: FC<
	Partial<
		DFCP & {
			data?: Pick<IConsultFobListItem, 'id' | 'consultType' | 'processInstanceId' | 'innerProcessInstanceId'>
		}
	>
> = ({ data, ...props }) => {
	const drawerRef = useRef<React.ElementRef<typeof ApprovalDrawer>>(null)
	const handleSubmitApproval = useMemoizedFn(e => {
		drawerRef?.current?.getApprovalParams?.().then(val => {
			drawerRef.current?.setApprovalState?.({
				submit: true
			})
			deliveryInnerSubmit({
				id: data?.id,
				actTaskHandleDTO: val
			})
				.then(() => {
					message.success('审批成功')
					props.onUpdated?.()
					props.onClose?.(e)
				})
				.finally(() => {
					drawerRef.current?.setApprovalState?.({
						submit: false
					})
				})
		})
	})

	const handleGetTaskListPage = useMemoizedFn(async () => {
        // 没有值是在审批的时候货期咨询没办法知道是3还是4，所以默认给3
        const consultType = data?.consultType ?? CREATE_CONSULT_STATUS.FOB
		return await getTaskListHistoryPage({
            businessId: data?.id,
            processKeyList: CONSULT_TYPE_PROCESS_KEY[consultType as 3 | 4 | 7]
        })
	})

	return (
		<ApprovalDrawer
			okButtonProps={{
				onClick: handleSubmitApproval
			}}
			getTaskListPage={handleGetTaskListPage}
			ref={drawerRef}
			title="审批"
			{...props}
		>
			<CheckDrawerContent isApprove={true} data={data} />
		</ApprovalDrawer>
	)
}

export default OrderConsultApprovalDrawer
