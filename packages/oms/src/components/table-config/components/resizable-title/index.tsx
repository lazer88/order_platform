import { useSize } from '@shared/deps/ahooks'
import { FC, memo, useContext, useMemo, useRef, useState } from '@shared/deps/react'
import { Resizable, ResizeCallbackData } from 'react-resizable'
import { TableContext } from '../..'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'
import 'react-resizable/css/styles.css'

interface FCP {
	width: number
	paths: string[]
	minWidth?: number
	maxWidth?: number
	hasChildren: boolean
	[key: string]: any
}

const ResizableTitle: FC<Partial<FCP>> = props => {
	const thRef = useRef<HTMLTableHeaderCellElement>(null)
	const {
		width: _width,
		minWidth: columnMinWidth,
		maxWidth: columnMaxWidth,
		hasChildren,
		title,
		paths = [],
		onResizeHeader,
		...restProps
	} = props

	const minWidth = columnMinWidth ?? 70
	const maxWidth = columnMaxWidth ?? 500

	const thSize = useSize(thRef)
	const [startWidth, setStartWidth] = useState(0) // 拖拽起始宽度
	const { onTitleResize, onTitleResizeStop } = useContext(TableContext)

	const width = useMemo(() => {
		return _width ?? thSize?.width ?? 200
	}, [_width, thSize?.width])

	// 有内嵌或者没有标题（整个表格，checkbox）或者是序号的不展示可移动icon
	if (hasChildren || !title || title === '序号') {
		return <th {...restProps} />
	}

	const onResizeStart = (e: React.SyntheticEvent<Element, Event>, data: ResizeCallbackData) => {
		setStartWidth(data.size.width)
	}

	const handleResize = (e: React.SyntheticEvent<Element, Event>, data: ResizeCallbackData) => {
		onTitleResize?.(paths, data.size.width)
	}

	const onResizeStop = (e: React.SyntheticEvent<Element, Event>, data: ResizeCallbackData) => {
		const differ = data.size.width - startWidth
		onTitleResizeStop?.(differ)
	}

	return (
		<Resizable
			width={width}
			minConstraints={[minWidth, 0]}
			maxConstraints={[maxWidth, 0]}
			height={0} // 不需要调整高度，设为 0
			draggableOpts={{ grid: [1, 0] }}
			// resizeHandles={['e', 'w']}
			onResizeStart={onResizeStart}
			onResizeStop={onResizeStop}
			onResize={handleResize}
			className={style.resize}
		>
			<th ref={thRef} {...restProps} />
		</Resizable>
	)
}

export default memo(ResizableTitle)
