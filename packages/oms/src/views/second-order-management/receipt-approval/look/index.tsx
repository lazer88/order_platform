import Approval, { ACP } from '@/components/approval'
import View from '../view'
import { useRef } from '@shared/deps/react'

export default () => {
    const atr = useRef<ACP>(null)

    const init = () => {
        const { onAsyncInit, onSetApprovalState, onSetApprovalProps } = atr.current ?? {}
        onAsyncInit?.().then(() => {
            console.log(999999);
            onSetApprovalState?.({ taskName: '' })
            onSetApprovalProps?.('footer', <></>)

        })
    }
    return (
        <Approval ref={atr} >
            <View onAsyncInit={init}></View>
        </Approval>
    )
}