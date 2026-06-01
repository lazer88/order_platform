import useLocation from '@/hooks/use-location'
import { useEffect, useState } from '@shared/deps/react'
import Drawer from '@/components/drawer'
import { useSetState } from '@shared/deps/ahooks'
import Approval from '@/components/approval'
import { PContextProps } from '@/views/approval/finance-price-application/view/interface'
import Children from './children'
import { viewApproval } from '@/api/finance/price-apply'

import { drawerStateType } from '@/views/finance/price-apply/components/interface'
import { DFCP } from '../../components/drawer-map/interface'
import ReactBus from '@/utils/react-bus'
import { Locations } from '@/components/approval/interface'
import { CloseOutlined } from '@ant-design/icons'
import { getLatestRejectTaskByInstance } from '@/api/approval'

const Index: React.FC<Partial<DFCP>> = props => {
	const { open, processInstanceId, VIEW_TEXT, businessKey, onUpdated } = props ?? {}
	const { state: HistoryState } = useLocation() as Locations

	const [loading, setLoading] = useState(false)
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	const [advanceDeliveryState, setAdvanceDeliveryState] = useState<any>()
	const [footerList, setFooterList] = useState<any>()

	const [advanceShipmentDrawerState, setAdvanceShipmentDrawerState] = useSetState<drawerStateType>({
		id: 0,
		type: '',
		open: false,
		loading: false,
		submitLoading: false
	})

	useEffect(() => {
		ReactBus.$emit('update-sub-menu', {
			...HistoryState,
			processInstanceId: processInstanceId
		})
		if (open) {
			setAdvanceShipmentDrawerState({ type: 'approve', open: open, id: Number(businessKey) })
			setLoading(true)
			viewApproval(Number(businessKey) ?? 0)
				.then(({ data }) => {
					setAdvanceDeliveryState(data)
					setConfig?.({
						showTaskInfo: data?.status === 23
					})
				})
				.finally(() => setLoading(false))
		} else {
			setAdvanceDeliveryState({})
			setAdvanceShipmentDrawerState({ open: false })
		}
	}, [open, processInstanceId])

	const onClose = () => {
		setAdvanceShipmentDrawerState({ type: '', open: false, loading: false, submitLoading: false })
		const event = null as unknown as React.MouseEvent
		props?.onClose?.(event)
	}

	return (
		<div>
			<Drawer
				title={
					<div className="header-node">
						<span>提前发货申请单</span>
						<CloseOutlined onClick={() => onClose()} />
					</div>
				}
				// title={<span style={{ fontWeight: 'bold' }}></span>}
				// open={true}
				open={advanceShipmentDrawerState.open}
				width={1010}
				onClose={onClose}
				footer={footerList}
			>
				{advanceShipmentDrawerState.open && (
					<Approval
						{...config}
						footer={null}
						getTaskListPage={getLatestRejectTaskByInstance}
						// className={modules.approves}
						see={VIEW_TEXT == '查看表单'}
					>
						<Children
							onUpdateConfig={setConfig}
							drawerState={advanceShipmentDrawerState}
							setDrawerState={setAdvanceShipmentDrawerState}
							setFooterList={setFooterList}
							advanceDeliveryState={advanceDeliveryState}
							pageClose={onClose}
							onSubmit={() => {
								onClose()
								onUpdated && onUpdated()
							}}
							// loading={loading}
						></Children>
					</Approval>
				)}
			</Drawer>
		</div>
	)
}
export default Index
