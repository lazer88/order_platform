import { useMemoizedFn, useSetState } from 'ahooks'
import { eventBus } from '@/utils'
import { SetState } from 'ahooks/es/useSetState'
import { useLocation } from 'react-router-dom'

const useHistoryState = <T extends object>(history: T) => {
	const { state: historyState } = useLocation()
	const [state, setState] = useSetState({ ...history, ...historyState })
	const setHistory: SetState<T> = useMemoizedFn(history => {
		if (typeof history === 'function') {
			const value = history(state)
			eventBus.$emit('update-sub-menu', { ...state, ...value })
		} else {
			eventBus.$emit('update-sub-menu', { ...state, ...history })
		}
		setState(history)
	})

	return [state, setHistory] as const
}

export default useHistoryState
