import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import { useEffect, useRef } from '@shared/deps/react'

const useAsyncState = <T extends Record<string, any>>(value: T) => {
	const renderRef = useRef(true)
	const [state, setState] = useSetState(value)
	const setAsyncState: SetState<T> = (value: any) => {
		// 防止在组件卸载后调用 setState 导致报错
		if (renderRef.current) {
			setState(value)
		}
	}

	const init = useMemoizedFn(() => {
		renderRef.current = true
		return () => {
			renderRef.current = false
		}
	})

	useEffect(init, [])

	return [state, setAsyncState] as const
}

export default useAsyncState
