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
		const str = name
			.split('')
			.map(s => s.charCodeAt(0))
			.join('')
		return BigInt(str).toString(36)
	}, [])
	const [targetDate = 0, setTargetDate] = useLocalStorageState<number>(key)
	const [state, setState] = useSetState({
		targetDate: 0,
		loading: false
	})
	const [countdown] = useCountDown({ targetDate: state.targetDate, interval, onEnd })

    const timeRemain = useMemo(() => {
        const seconds = Math.ceil(countdown / 1000); // 改为向上取整
        return seconds > 0 ? (bracketing ? `(${seconds})` : seconds) : '';
    }, [countdown, bracketing]);

    const onStart = useMemoizedFn((...rest: any[]) => {
        const handler = () => {
            const time = Date.now() + duration * interval;
            setTargetDate(time);
            setState({ targetDate: time }); // 增加双重状态更新
        };

        if (onRequest) {
            setState({ loading: true });
            onRequest(...rest)
                .then(() => {
                    handler();
                    setState({ loading: false }); // 成功回调后更新状态
                })
                .catch(() => {
                    setState({ loading: false, targetDate: 0 }); // 失败时重置状态
                });
        }
    });
    useEffect(() => {
        const validDate = targetDate > Date.now() ? targetDate : 0;
        setState({ targetDate: validDate });
    }, []);
	
	return {
		timeRemain,
		loading: state.loading,
		disabled: countdown !== 0,
		onStart,
		remove: () => setState({ targetDate: 0 })
	}
}

export default Index
