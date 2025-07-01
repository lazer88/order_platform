import { useSetState } from 'ahooks'
import { SetState } from 'ahooks/es/useSetState'
import { useEffect, useRef } from 'react'

const useSetAsyncState = <T extends Record<string, any>>(value: T) => {
	const renderRef = useRef(true)
	const [state, setState] = useSetState(value)
	const setCurrentState: SetState<T> = value => {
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
