import { useMemoizedFn } from '@shared/deps/ahooks'
import React, { useRef } from '@shared/deps/react'

interface FCP extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onMouseDown'> {}

const Index: React.FC<FCP> = props => {
	let pageX = 0
	let pageY = 0
	const contentRef = useRef<HTMLDivElement>(null)
	const { children, onClick, ...rest } = props
	const onMouseDown = useMemoizedFn((e: React.MouseEvent<HTMLDivElement>) => {
		pageX = e.pageX
		pageY = e.pageY
	})

	const onBtnClick = useMemoizedFn((e: React.MouseEvent<HTMLDivElement>) => {
		const x = Math.abs(e.pageX - pageX) <= 10 // x轴起落坐标不超过10px偏差
		const y = Math.abs(e.pageY - pageY) <= 10 // y轴起落坐标不超过10px偏差
		const isDefaultPrevented = !e.defaultPrevented // 阻止默认事件
		const rangs = !window.getSelection()?.toString() // 判断是否选中文字
		const isChildren = contentRef.current?.contains(e.target as Node) // 判断是否点击子元素
		if (x && y && isDefaultPrevented && rangs && isChildren) {
			onClick?.(e)
		}
	})

	return (
		<div ref={contentRef} {...rest} onMouseDown={onMouseDown} onClick={onBtnClick}>
			{children}
		</div>
	)
}

export default Index
