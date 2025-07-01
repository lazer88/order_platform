import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'

interface RowContextProps {
	setActivatorNodeRef?: (element: HTMLElement | null) => void
	listeners?: SyntheticListenerMap
}

export type { RowContextProps }
