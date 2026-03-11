import React from '@shared/deps/react'

interface FCP {
	className: string
	innerClassName: string
	children: React.ReactNode
	style: React.CSSProperties
	innerStyle: React.CSSProperties
	onScroll: (e: React.UIEvent<HTMLElement, UIEvent>) => void
	onReachBottom: (e: React.UIEvent<HTMLElement, UIEvent>) => void
}

interface ScrollRef extends HTMLElement {
	scrollX: number
	scrollY: number
	innerRef: React.RefObject<HTMLElement>
}

interface State {
	scrollX: number
	scrollY: number
}

export type { FCP, ScrollRef, State }
