import { Location as Locations } from 'react-router-dom'
import { SetState } from 'ahooks/es/useSetState'
import type { FCP as AFCP } from '@/components/approval'

interface Location extends Locations {
	state: { id: number; processInstanceId: string }
}

interface todoTaskType {
	processInstanceId?: string
	taskId?: string
	taskName?: string
	taskKey?: string
	invisibleFieldTags?: string[]
	uneditableFieldTags?: string[]
	visibleFieldTags?: string[]
	editableFieldTags: string[]
	// formKey: string
}

interface taskParamsType {
	validityDuration: string
	priceLists:
	| {
		id: string
		adjustPrice: string
	}[]
	| []
}

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}
interface tableDataType {
	data: any,
	loading: boolean,
	size: number,
	current: number,
	total: number
}
export type { Location, todoTaskType, taskParamsType, PContextProps, tableDataType }
