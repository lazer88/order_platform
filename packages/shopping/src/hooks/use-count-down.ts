import { storageKey } from '@shared/src/utils/storage'
import { useLocalStorageState, useCountDown, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useEffect, useMemo } from '@shared/deps/react'

interface Options {
	targetDate?: number
	duration: number
	interval?: number
	bracketing: boolean
	key: string
	onEnd?: () => void
	onRequest: (...rest: any[]) => Promise<unknown>
}

const Index = (options?: Partial<Options>) => {
	const { duration = 60, interval = 1000, bracketing = true, onRequest, onEnd } = options ?? {}
	const key = useMemo(() => {
		const { pathname } = location
		const name = `${pathname}/count-down-time/${options?.key ?? ''}`
		return storageKey(
			BigInt(
				name
					.split('')
					.map(s => s.charCodeAt(0))
					.join('')
			).toString(36)
		)
	}, [])
	const [targetDate = 0, setTargetDate] = useLocalStorageState<number>(key)
	const [state, setState] = useSetState({
		targetDate: 0,
		loading: false
	})
	const [countdown] = useCountDown({ targetDate: state.targetDate, interval, onEnd })

	const timeRemain = useMemo(() => {
		const content = Math.round(countdown / interval)
		return content ? (bracketing ? `(${content})` : content) : ''
	}, [countdown, bracketing])

	const onStart = useMemoizedFn((...rest: any[]) => {
		const handler = () => {
			const { targetDate } = options ?? {}
			const time = targetDate ?? Date.now() + duration * interval
			setTargetDate(time)
			setState({ targetDate: time })
		}
		if (onRequest) {
			setState({ loading: true })
			onRequest(...rest)
				.then(handler)
				.finally(() => {
					setState({ loading: false })
				})
		} else {
			handler()
		}
	})

	useEffect(() => {
		if (targetDate > Date.now()) {
			setState({ targetDate })
		} else {
			setTargetDate(0)
		}
	}, [])
	return {
		timeRemain,
		loading: state.loading,
		disabled: countdown !== 0,
		onStart,
		remove: () => setState({ targetDate: 0 })
	}
}

export default Index
