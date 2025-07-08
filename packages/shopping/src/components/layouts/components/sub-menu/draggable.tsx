import { useRef } from '@shared/deps/react'
import { useDrag, useDrop } from '@shared/deps/react-dnd'

const Draggable: React.FC<{ index: number; onUpdate?: (oldIndex: number, newIndex: number) => void }> = props => {
	const ref = useRef<HTMLSpanElement>(null)

	const [{ isOver, isActive }, drop] = useDrop({
		accept: 'sub-nav',
		collect: monitor => {
			const { index: dragIndex } = monitor.getItem() || {}
			return dragIndex === props.index
				? {}
				: {
						isOver: monitor.isOver(),
						isActive: monitor.getHandlerId()
				  }
		},
		drop: (item: { index: number }) => {
			props.onUpdate?.(item.index, props.index)
		}
	})

	const [, drag] = useDrag({
		type: 'sub-nav',
		item: { index: props.index },
		collect: monitor => ({
			isDragging: monitor.isDragging()
		})
	})

	const className = ['draggable', isOver && 'is-over', !isActive && 'is-move'].filter(Boolean).join(' ')

	drop(drag(ref))

	return (
		<span ref={ref} className={className}>
			{props.children}
		</span>
	)
}

export default Draggable
