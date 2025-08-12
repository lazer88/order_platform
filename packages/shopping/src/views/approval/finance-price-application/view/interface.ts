import { Location as Locations } from 'react-router-dom'
import type { FCP as AFCP } from '@/components/approval'
import { SetState } from '@shared/deps/ahooks'
import { FailData, PAItem } from '@/views/finance/price-apply/components/interface';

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
	editableFieldTags?: string[]
	// formKey: string
}

interface taskParamsType {
	validityDuration: string,
	priceLists: {
		id: string,
		adjustPrice: string
	}[] | []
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

interface valInputType {
	validityDuration: number,
	correspondingBusinessDept: number,
	contractOption: number
	isCompanySpecialApproval: number | undefined
}

interface modalDataType {
	visible: boolean
	operateType: string
	num?: number
	id?: number
	type?: string
	width?: number
	failData?: FailData
	delOperate?: Function
	loading?: boolean
}

interface querySelectType {
	showQuery: boolean; rowList: PAItem[]
}

interface statusDataType {
	valInput: valInputType
	modalData: modalDataType
	submitLoading: boolean
	querySelect: querySelectType
	paramsForSubmit: object
}


export type {
	Location,
	todoTaskType,
	taskParamsType,
	PContextProps,
	tableDataType,
	valInputType,
	modalDataType,
	querySelectType,
	statusDataType,
}