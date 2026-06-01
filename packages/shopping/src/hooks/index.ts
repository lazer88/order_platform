import { useEffect, useState, useRef, useCallback } from '@shared/deps/react'
import useHistoryState from './use-history-state'
import useAsyncState from './use-async-state'

type Callbeck<T> = (prev?: T) => void

interface Config {
	immdiate: Boolean
}

export const useWatch = <T>(data: T, callback: Callbeck<T>, config: Config = { immdiate: false }) => {
	const prev = useRef<T>()
	const { immdiate } = config
	const inited = useRef(false)
	const stop = useRef(false)
	useEffect(() => {
		const execute = () => callback(prev.current)
		if (!stop.current) {
			if (!inited.current) {
				inited.current = true
				immdiate && execute()
			} else {
				execute()
			}
			prev.current = data
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [data])
	return () => (stop.current = true)
}

// useCallbackState封装返回修改后的值
export const useCallbackState = (value: any) => {
	const cbRef = useRef()
	const current: any = cbRef.current
	const [data, setData] = useState(value)
	useEffect(() => {
		current && current(data)
	}, [current, data])
	return [
		data,
		(d: any, callback: any) => {
			cbRef.current = callback
			setData(d)
		}
	]
}

type InitialState = boolean | (() => boolean)

export function useBoolean(initialState: InitialState = false) {
	const [value, setValue] = useState(initialState)

	const on = useCallback(() => {
		setValue(true)
	}, [])

	const off = useCallback(() => {
		setValue(false)
	}, [])

	const toggle = useCallback(() => {
		setValue(prev => !prev)
	}, [])

	return [value, { on, off, toggle }] as const
}

// 定时器
export function useInterval(callback: any, timeout = 1000) {
	const latestCallback = useRef(() => {})

	useEffect(() => {
		latestCallback.current = callback
	})

	useEffect(() => {
		const timer = setInterval(() => latestCallback.current(), timeout)
		return () => clearInterval(timer)
	}, [])
}

// 带回调的useState
const useStateWithCall = (initValue: any) => {
	const ref = useRef(0)
	const callFRef = useRef<any>()
	const setFuncRef = useRef<any>()
	let [state, setState] = useState(initValue)
	if (!ref.current) {
		ref.current = 1
		setFuncRef.current = (newData: any, callF: Function) => {
			callFRef.current = callF
			setState(newData)
			return Promise.resolve(newData)
		}
	}
	useEffect(() => {
		callFRef.current?.(state)
	}, [state])
	return [state, setFuncRef.current]
}

export const useStateWithResize = <T>(callback: () => T) => {
	const [state, setState] = useState<T>(callback())
	const handleResize = () => {
		setState(callback())
	}
	useEffect(() => {
		window.addEventListener('resize', handleResize)
		return () => {
			window.removeEventListener('resize', handleResize)
		}
	})
	return state
}

export { useHistoryState, useAsyncState }
export { default as useNavigate } from './use-navigate'
export { default as useLocation } from './use-location'

export default useStateWithCall
