import useNavigate from '@/hooks/use-navigate'
import React, { useEffect, useImperativeHandle } from '@shared/deps/react'
import { DFCP } from '../../components/drawer-map/interface'
import { useMemoizedFn, useMount, useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks'

// import ConsultDetail from '@/views/consult/consult-order/futures/detail'
import { MyDrawerProps } from '@/views/consult/consult-order/futures'
// import Detail from '@/views/consult/consult-order/futures/detail'
// import DetailDunAn from '@/views/consult/consult-order/futures/detail-dunan'
import DetailDunAn from '@shared/src/views/consult/consult-order/futures/detail-dunan'

import Approval from '@shared/src/views/consult/consult-order/futures/approval'
import { HTML } from '@antv/x6/lib/shape'

// interface myColumns extends DFCP {
// 	business: string
// 	viewType: string
// }
const Index: React.FC<DFCP> = props => {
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
			let type = 1
			if (props?.processKey == 'consult_order_erlei_submit') {
				type = VIEW_TEXT == '查看表单' && !props?.processInstanceId ? 3 : 2
			} else {
				type = 2
			}
			setDrawerConfig({
				open: true,
				state: {
					id: Number(props.businessKey!),
					processInstanceId: props?.processInstanceId,
					showType: VIEW_TEXT == '查看表单' ? 'see' : 'approval',
					consultType: props?.processKey == 'consult_order_erlei_submit' ? 7 : void 0
				},
				title: VIEW_TEXT == '查看表单' ? '查看咨询单' : '咨询单审批',
				type: type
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
			{/* 二类订单咨询 的查看详情和接单 */}
			{drawerConfig.type == 3 && drawerConfig.open && (
				<DetailDunAn
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					getPageList={onUpdated}
					showTablePrice={true}
				></DetailDunAn>
			)}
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
