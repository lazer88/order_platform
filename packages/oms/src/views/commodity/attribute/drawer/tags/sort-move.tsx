import React, { useRef } from '@shared/deps/react'
import { useDrop, useDrag } from '@shared/deps/react-dnd'

interface FCP {
	index: number
	onUpdate?: (oldIndex: number, newIndex: number) => void
}

const Index: React.FC<FCP> = props => {
	const ref = useRef<HTMLSpanElement>(null)

	const [{ isOver, handlerId }, drop] = useDrop({
		accept: 'tag-list',
		collect: monitor => {
			const { index: dragIndex } = monitor.getItem() || {}
			return dragIndex === props.index
				? {}
				: {
						isOver: monitor.isOver(),
						handlerId: monitor.getHandlerId()
				  }
		},
		drop: (item: { index: number }) => {
			props.onUpdate?.(item.index, props.index)
		}
	})

	const [, drag] = useDrag({
		type: 'tag-list',
		item: { index: props.index },
		collect: monitor => ({
			isDragging: monitor.isDragging()
		})
	})

	drop(drag(ref))

	return (
		<span
			ref={ref}
			className={['tag-move', handlerId ? '' : 'handler', isOver ? 'is-move' : ''].filter(Boolean).join(' ')}
		>
			{props.children}
		</span>
	)
}

export default Index
