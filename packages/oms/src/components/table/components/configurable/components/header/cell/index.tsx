import React, { useRef } from '@shared/deps/react'
import { useMemoizedFn } from 'ahooks'
import { Resizable, ResizeCallbackData } from 'react-resizable'
import { FCP } from './interface'

const Index: React.FC<Partial<FCP>> = props => {
	const ref = useRef<HTMLTableCellElement>(null)
	const { cellId = '', width, minWidth = 70, maxWidth = 1000, style, resize, stop, ...rest } = props

	const defaultWidth = ref.current?.getBoundingClientRect().width ?? 500

	const onResize = useMemoizedFn((_: React.SyntheticEvent, data: ResizeCallbackData) => {
		resize?.(cellId, data.size.width)
	})

	return (
		<Resizable
			width={width ?? defaultWidth}
			minConstraints={[minWidth, 0]}
			maxConstraints={[maxWidth, 0]}
			height={0} // 不需要调整高度，设为 0
			draggableOpts={{ grid: [1, 0] }}
			onResize={onResize}
			onResizeStop={stop}
		>
			<th ref={ref} {...rest} style={{ ...style, '--x': width } as React.CSSProperties} />
		</Resizable>
	)
}

export default React.memo(Index)
