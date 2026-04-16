import Approval, { ACP } from '@/components/approval'
import View from '../view'
import { useRef } from '@shared/deps/react'
import { Button } from '@shared/deps/antd'
import { ReactBus } from '@/utils/common'

export default () => {
	const atr = useRef<ACP>(null)
	const onCancel = () => {
		ReactBus.$emit('closeCurrentPage')
	}
	const init = () => {
		const { onAsyncInit, onSetApprovalState, onSetApprovalProps } = atr.current ?? {}
		onAsyncInit?.().then(() => {
			console.log(999999)
			onSetApprovalState?.({ taskName: '' })
			onSetApprovalProps?.(
				'footer',
				<>
					<Button type="primary" ghost onClick={onCancel}>
						取消
					</Button>
				</>
			)
		})
	}
	return (
		<Approval ref={atr} subtractHeight={70}>
			<View onAsyncInit={init}></View>
		</Approval>
	)
}
