import React, { createContext, useMemo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { FCP, RowContextProps } from './interface'
import { CSS } from '@dnd-kit/utilities'

const RowContext = createContext<Partial<RowContextProps>>({})

const Index: React.FC<FCP> = props => {
	const { style: _style, ...restProps } = props
	const { attributes, transform, transition, isDragging, listeners, setNodeRef, setActivatorNodeRef } = useSortable({
		id: props['data-row-key']
	})

	const style: React.CSSProperties = useMemo(
		() => ({
			..._style,
			transform: CSS.Translate.toString(transform),
			transition,
			...(isDragging ? { position: 'relative', zIndex: 9999 } : {})
		}),
		[_style, transform, transition, isDragging]
	)

	return (
		<RowContext.Provider value={{ listeners, setActivatorNodeRef }}>
			<tr ref={setNodeRef} style={style} {...restProps} {...attributes} />
		</RowContext.Provider>
	)
}

export { RowContext }

export default React.memo(Index)
