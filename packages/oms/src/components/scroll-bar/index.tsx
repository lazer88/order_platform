import React, { useEffect, useRef } from '@shared/deps/react'
import { useDebounceEffect, useDebounceFn, useMemoizedFn, useSize } from '@shared/deps/ahooks'
import { FCP } from './interface'
import style from './style.module.scss'
import { cx } from '@shared/deps'
import _ from '@shared/deps/lodash'

const Index = React.forwardRef<HTMLDivElement, Partial<FCP>>((props, wrapperRef) => {
	const innerRef = useRef<HTMLDivElement>(null)
	const innerSize = useSize(innerRef)

	const init = useMemoizedFn((e?: React.UIEvent<HTMLDivElement>) => {
		const {
			scrollTop = 0,
			scrollLeft = 0,
			clientHeight = 0,
			scrollHeight = 0,
			clientWidth = 0,
			scrollWidth = 0
		} = innerRef.current ?? {}
		const view = innerRef.current as HTMLDivElement | null
		const wrapper = view?.closest(`.${style.scroll_wrapper}`)
		const list = [
			['x', clientWidth, scrollWidth, scrollLeft],
			['y', clientHeight, scrollHeight, scrollTop]
		] as const
		list.forEach(([key, clientSize, scrollSize, scroll]) => {
			if (clientSize === scrollSize) {
				wrapper?.removeAttribute(`data-scroll-track-${key}`)
			} else {
				const direction = scroll === 0 ? 'start' : clientSize + scroll === scrollSize ? 'stop' : 'middle'
				wrapper?.setAttribute(`data-scroll-track-${key}`, direction)
			}
		})
		return () => {
			cancelResize()
		}
	})

	const { run: onResize, cancel: cancelResize } = useDebounceFn(init, { wait: 100 })

	const onScroll = useMemoizedFn((e: React.UIEvent<HTMLDivElement>) => {
		const view = e.target as HTMLDivElement
		const { scrollTop, clientHeight, scrollHeight } = view
		// 触底
		if (scrollTop + clientHeight >= scrollHeight) {
			props.onReachBottom?.(e)
		}
		onResize()
		props.onScroll?.(e)
	})

	useDebounceEffect(init, [innerSize], { wait: 100 })

	useEffect(init, [])

	return (
		<div ref={wrapperRef} className={cx(style.scroll_wrapper, props.className)} style={props.style}>
			<div
				ref={innerRef}
				className={cx(style.scroll_inner, props.innerClassName)}
				style={props.innerStyle}
				onScroll={onScroll}
			>
				{props.children}
			</div>
			<div className={cx(style.scroll_track, style.scroll_track_x)} />
			<div className={cx(style.scroll_track, style.scroll_track_y)} />
		</div>
	)
})

export default React.memo(Index)
