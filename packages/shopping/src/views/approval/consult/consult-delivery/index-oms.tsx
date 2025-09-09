import React, { FC, useEffect } from '@shared/deps/react'
import { DFCP } from '../../components/drawer-map/interface'
import {  useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks'
import Approval from '@shared/src/views/consult/consult-order/futures/approval'
import { MyDrawerProps } from '@/interface/consult-order'

// interface myColumns extends DFCP {
// 	business: string
// 	viewType: string
// }
const Index: FC<Partial<DFCP>> = props => {
	const { status, open, processInstanceId, onUpdated, VIEW_TEXT } = props ?? {}
	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1200,
		footer: void 0
	})

	useEffect(() => {
		if (open && processInstanceId) {
			setDrawerConfig({
				open: true,
				state: {
					id: Number(props.businessKey!),
					processInstanceId: props?.processInstanceId,
					showType: VIEW_TEXT == '查看表单' ? 'see' : 'approval',
					consultType: props?.processKey == 'consult_order_erlei_submit' ? 7 : void 0
				},
				title: VIEW_TEXT == '查看表单' ? '查看咨询单' : '咨询单审批',
				type: 2
			})
		}
	}, [open, processInstanceId])

	useUpdateLayoutEffect(() => {
		if (!drawerConfig.open) {
			const event = null as unknown as React.MouseEvent
			props?.onClose?.(event)
		}
	}, [drawerConfig.open])

	return (
		<>
			{/* 货期咨询和货期+价格咨询和二类订单 的审批和详情 */}
			{drawerConfig.type == 2 && drawerConfig.open && (
				<Approval
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					getPageList={onUpdated!}
					showTablePrice={true}
				></Approval>
			)}
		</>
	)
}
export default Index
