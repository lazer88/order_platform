import React from 'react'
import { useLocation } from 'react-router-dom'
import { Typography } from '@shared/deps/antd'
import { useSetState } from 'ahooks'
import { State } from './interface'
import { Columns } from '../../interface'
import { SALES_TASK_DETAIL_STATUS } from '@oms/views/sales-task/manage/view/components/task/config'
import Accept from '../accept'
import Commodity from '../commodity'
import Template from '@oms/components/template'

const Index: React.FC<Partial<Columns>> = props => {
	const { status = SALES_TASK_DETAIL_STATUS.WAIT_ACCEPT } = props
	const { pathname } = useLocation()
	const [state, setState] = useSetState<Partial<State>>({})
	return (
		<div style={{ display: 'flex', columnGap: 8 }}>
			<Template path={`${pathname}/view`}>
				<Typography.Link onClick={() => setState({ view: { open: true } })}>查看</Typography.Link>
				<Accept
					open={state.view?.open}
					closeButtonProps={{ ghost: false, value: '关闭' }}
					okButtonProps={{ show: false }}
					onClose={() => setState({ view: void 0 })}
				/>
			</Template>
			<Template path={`${pathname}/commodity`}>
				<Typography.Link onClick={() => setState({ commodity: { open: true } })}>任务商品</Typography.Link>
				<Commodity open={state.commodity?.open} onClose={() => setState({ commodity: void 0 })} />
			</Template>
			<Template path={`${pathname}/accept`}>
				<Template open={status === SALES_TASK_DETAIL_STATUS.WAIT_ACCEPT}>
					<Typography.Link onClick={() => setState({ accept: { open: true } })}>接受</Typography.Link>
				</Template>
				<Accept
					open={state.accept?.open}
					closeButtonProps={{ value: '关闭' }}
					okButtonProps={{ value: '接受' }}
					onClose={() => setState({ accept: void 0 })}
				/>
			</Template>
		</div>
	)
}

export default React.memo(Index)
