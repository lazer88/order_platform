import React, { useCallback } from '@shared/deps/react'
import { Resizable, ResizeCallbackData } from 'react-resizable'
import { FCP } from './interface'

const Index: React.FC<Partial<FCP>> = props => {
	const { cellId = '', width = 500, minWidth = 50, maxWidth = 1000, style, onHeaderCellResizabel, ...rest } = props
	const onResize = useCallback((e: React.SyntheticEvent, data: ResizeCallbackData) => {
		const { width } = data.size
		onHeaderCellResizabel?.(cellId, width)
	}, [])
	return (
		<Resizable
			width={width}
			minConstraints={[minWidth, 0]}
			maxConstraints={[maxWidth, 0]}
			height={0} // 不需要调整高度，设为 0
			draggableOpts={{ grid: [1, 0] }}
			onResize={onResize}
		>
			<th {...rest} style={{ ...style, '--x': props.width } as React.CSSProperties} />
		</Resizable>
	)
}

export default React.memo(Index)
