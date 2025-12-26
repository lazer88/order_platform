import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'

interface FCP {
	style: React.CSSProperties
	'data-row-key': string
}

interface RowContextProps {
	listeners: SyntheticListenerMap
	setActivatorNodeRef: (node: HTMLElement | null) => void
}

export type { FCP, RowContextProps }
