import { Location as RouterLocation } from 'react-router-dom'
import { ACTION } from './config'

interface Location extends RouterLocation {
	state: Partial<History> | null
}

interface History {
	activeKey: string
	[ACTION.MESSAGE]: Partial<{
		pagination: Partial<{ page: number; size: number }>
		params: object
	}>
	[ACTION.NOTICE]: Partial<{
		activeKey: string
		tabs: Record<
			string,
			Partial<{
				formData: object
				pagination: Partial<{ page: number; size: number }>
				params: object
			}>
		>
	}>
}

interface Children {
	activeKey: string
	formData: object
	pagination: Partial<{ page: number; size: number }>
	params: object
}

interface CFP {
	history: Partial<Children>
	onChange: (history: Partial<Children>) => void
}

export type { Location, History, CFP }
