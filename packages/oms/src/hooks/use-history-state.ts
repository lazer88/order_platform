import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { eventBus } from '@/utils/common'
import { SetState } from '@shared/deps/ahooks'
import useLocation from '@/hooks/use-location'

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
