interface RouterContextProps {
	loading: boolean
	routes: Partial<RoutesProps>[]
	setRoutes: (menus: Partial<RoutesProps>[]) => void
}

interface State {
	loading: boolean
	open: boolean
	routes: Partial<{
		path: string
		element: JSX.Element
	}>[]
}

interface Routes {
	path: string
	element: JSX.Element
}

interface RoutesProps {
	path: string
	label: string
	type: number
}

interface OriginalMenus {
	selectedIcon?: string
	menuName: string
	code: string
	type: number
	icon: string
	newPage: boolean
	children: Partial<OriginalMenus>[]
}

interface StandardMenu {
	iconSrc?: string
	selectedIcon?: string
	key: string
	label: string
	children: StandardMenus
}

type StandardMenus = (Partial<StandardMenu> | undefined)[] | undefined

export type { RouterContextProps, State, Routes, RoutesProps, OriginalMenus, StandardMenu, StandardMenus }
