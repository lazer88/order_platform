import React from '@shared/deps/react'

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
