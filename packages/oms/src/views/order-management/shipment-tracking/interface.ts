import React from 'react'
import { Location } from 'react-router-dom'

interface State {
	delivery: Partial<{
		loading: boolean
		selectedRowKeys: React.Key[]
		total: number
	}>
	carArrangement: Partial<{
		loading: boolean
		total: number
	}>
}

export type { State }
