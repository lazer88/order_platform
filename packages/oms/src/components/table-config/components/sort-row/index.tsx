import { createContext, useContext, useMemo } from '@shared/deps/react'
import { CSS } from '@dnd-kit/utilities'
import { RowContextProps } from './interface'
import { useSortable } from '@dnd-kit/sortable'
import { Button } from '@shared/deps/antd'
import { MenuOutlined } from '@ant-design/icons'
import React from '@shared/deps/react'

interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
	'data-row-key': string
}

const RowContext = createContext<RowContextProps>({})

const DragHandle: React.FC = React.memo(() => {
	const { setActivatorNodeRef, listeners } = useContext(RowContext)
	return (
		<Button
			type="text"
			size="small"
			icon={<MenuOutlined />}
			style={{ cursor: 'move' }}
			ref={setActivatorNodeRef}
			{...listeners}
		/>
	)
})

const Row: React.FC<RowProps> = props => {
	const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
		id: props['data-row-key']
	})

	const style: React.CSSProperties = {
		...props.style,
		transform: CSS.Translate.toString(transform),
		transition,
		...(isDragging ? { position: 'relative', zIndex: 9999 } : {})
	}

	const contextValue = useMemo<RowContextProps>(
		() => ({ setActivatorNodeRef, listeners }),
		[setActivatorNodeRef, listeners]
	)

	return (
		<RowContext.Provider value={contextValue}>
			<tr {...props} ref={setNodeRef} style={style} {...attributes} />
		</RowContext.Provider>
	)
}

export { RowContext, DragHandle }

export default React.memo(Row)
