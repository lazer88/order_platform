import Approval, { ACP } from '@/components/approval'
import View from '../view'
import { useRef } from '@shared/deps/react'

export default () => {
    const atr = useRef<ACP>(null)

    const init = () => {
        const { onAsyncInit, setApprovalState, setApprovalProps } = atr.current ?? {}
        onAsyncInit?.().then(() => {
            console.log(999999);
            setApprovalState?.({ taskName: '' })
            setApprovalProps?.('footer', <></>)

        })
    }
    return (
        <Approval ref={atr} >
            <View onAsyncInit={init}></View>
        </Approval>
    )
}