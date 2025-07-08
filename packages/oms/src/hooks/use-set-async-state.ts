import { useSetState } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import { useEffect, useRef } from '@shared/deps/react'

const useSetAsyncState = <T extends Record<string, any>>(value: T) => {
	const renderRef = useRef(true)
	const [state, setState] = useSetState(value)
	const setCurrentState: SetState<T> = (value: any) => {
		if (renderRef.current) {
			setState(value)
		}
	}

	useEffect(() => {
		return () => {
			renderRef.current = false
		}
	}, [])

	return [state, setCurrentState] as [T, SetState<T>]
}

export default useSetAsyncState
