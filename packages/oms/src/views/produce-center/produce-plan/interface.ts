import React from '@shared/deps/react'
import { Location } from 'react-router-dom'

interface State {
	standard: Partial<{
		loading: boolean
		selectedRowKeys: React.Key[]
		total: number
	}>
	noStandard: Partial<{
		loading: boolean
		selectedRowKeys: React.Key[]
		total: number
	}>
}

export type { State }
