import React from '@shared/deps/react'

interface FoldRef {
	view: HTMLDivElement | null
    btn: HTMLButtonElement | null
	setFold: (fold: boolean) => void
}

interface FCP {
	foldKey: string
	children: React.ReactNode
	onChange: (fold: boolean) => void
	onResize: (value: Partial<{ width: number; height: number }>) => void
}

interface State {
	fold: boolean
	width: number
	height: number
}

export type { FoldRef, FCP, State }
