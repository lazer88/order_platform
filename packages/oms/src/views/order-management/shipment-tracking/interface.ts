import React from '@shared/deps/react'
import { Location } from 'react-router-dom'

interface State {
	delivery: Partial<{
		loading: boolean
		total: number
		export: boolean
	}>
	carArrangement: Partial<{
		loading: boolean
		total: number
	}>
}

export type { State }
