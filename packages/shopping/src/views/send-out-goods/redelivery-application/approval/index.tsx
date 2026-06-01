import useLocation from '@/hooks/use-location'
import { useRef } from '@shared/deps/react'
import { FormInstance } from '@/components/form-render'
import Approval, { ACP } from '@/components/approval'
import View from '../view'
import { setTaskHandler } from '@/api/send-out-goods/redelivery-application'

import { Locations } from '../view/interface'
import ReactBus from '@/utils/react-bus'
import { useSetState } from '@shared/deps/ahooks'
import { State } from './interface'
import FailInfo from './fail-info'
import { message } from 'antd'

const Index = () => {
	const atr = useRef<ACP>(null)
	const form = useRef<FormInstance>(null)
	const { pathname, state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({})

	const onSubmit = () => {
		const { id, businessKey } = History ?? {}
		const { getApprovalParams, setApprovalState } = atr.current ?? {}
		getApprovalParams?.().then(result => {
			const redevelopmentId = businessKey ?? id
			const params = {
				redevelopmentId,
				taskHandleInfo: result
			}
			setApprovalState?.({ submit: true })
			setTaskHandler(params)
				.then(({ data }) => {
					const {
						result,
						noRedevelopmentQtyList,
						redevelopmentFailList,
						errorErpCodeList,
						errorWarehouseCodeList
					} = data ?? {}
					if (result) {
						ReactBus.$emit('closeCurrentPage')
					} else {
						if (errorErpCodeList?.length) {
							setState({ open: true, errorErpCodeList })
						} else if (errorWarehouseCodeList?.length) {
							setState({ open: true, errorWarehouseCodeList })
						} else {
							setState({ open: true, noRedevelopmentQtyList, redevelopmentFailList })
						}
					}
				})
				.finally(() => {
					setApprovalState?.({ submit: false })
				})
		})
	}

	const init = () => {
		const { onAsyncInit, setApprovalProps } = atr.current ?? {}
		onAsyncInit?.().then(taskInfo => {
			if (taskInfo) {
				setApprovalProps?.('okButtonProps', { onClick: onSubmit })
			} else if (pathname.endsWith('approval')) {
				message.error('任务信息获取失败，请重试')
				ReactBus.$emit('closeCurrentPage')
			}
		})
	}

	return (
		<Approval ref={atr}>
			<View ref={form} onAsyncInit={init} />
			<FailInfo
				open={state.open}
				noRedevelopmentQtyList={state.noRedevelopmentQtyList}
				redevelopmentFailList={state.redevelopmentFailList}
				errorErpCodeList={state.errorErpCodeList}
				errorWarehouseCodeList={state.errorWarehouseCodeList}
				onCancel={() => setState({ open: false })}
				onOk={() => setState({ open: false })}
			/>
		</Approval>
	)
}

export default Index
