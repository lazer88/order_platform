import { RouterContextProps } from '@/router/interface'
import { SetState } from 'ahooks/es/useSetState'

interface FCP {
	path: string
}
type MakeOptional<T> = {
	[K in keyof T]?: T[K]
}
interface MainContextProps extends MakeOptional<RouterContextProps> {
	path: string
	submenu: SubmenuProps[]
	scrollSize: Partial<{ width: number; height: number }>
	setSubmenu: (state: SubmenuProps[]) => void
	setSubmenuItem: (name: string, state: SubmenuProps) => void
}

interface SubmenuProps {
	path: string
	label: string
	state: object | null
}

export type { FCP, MainContextProps, SubmenuProps }
