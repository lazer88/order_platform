import useLocation from '@/hooks/use-location'
import { useSetState } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import ReactBus from '@/utils/react-bus'

const useEventBus = <T extends Record<string, any>>(value: T) => {
	const { state: History } = useLocation()
	const [state, setState] = useSetState({ ...value, ...History })
	const setCurrentState: SetState<T> = value => {
		const data = typeof value === 'function' ? value(state) : value
		setState(value)
		ReactBus.$emit('update-sub-menu', { ...state, ...data })
	}

	return [state, setCurrentState] as [T, SetState<T>]
}

export default useEventBus
