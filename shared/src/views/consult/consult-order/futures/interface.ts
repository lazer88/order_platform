import { IResponseData } from '@/interface/api'
import { DrawerProps } from 'antd'
import { Location } from 'react-router-dom'
interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	formData: Partial<FormData>
	pagination: Pagination
	params: object
	id?: number
	sysCRM?: boolean
}
interface FormData {
	code: string
	opptyProjectCode: string
	consultType: string
	createdTime: [string, string]
	categoryIds: number[][]
	model: string
	status: string
}
interface Pagination {
	page: number
	size: number
}

interface Columns {
	deliveryItemPageResultDTOS: any
	processInstanceId: any
	replyPageListVO: any
	id: number
	code: string
	status: number
	consultType: number
	model: string
	projectCode: string
	projectName: string
	projectStatus: string
	projectProgress: string
	participationMode: string
	createdByName: string
	categoryIds?: number
	rootOrgName: string
	createdTime: number
	todoTasks?: {
		assignee: number | undefined
		assigneeName: string
		processInstanceId: string
	}[]
	statusActionList?: string[]
}
interface ICategoryListItem {
	disable: boolean
	id: number
	level: number
	name: string
	parentId: number
	children?: ICategoryListItem[]
}
export type { Locations, HistoryState, FormData, Pagination, Columns, ICategoryListItem }

export interface MyDrawerProps extends DrawerProps {
	type: number
	state: TShowType //showType =see 是查看，receive是接单， approval 是审批
	loading?: boolean
	statusActionList?: string[]
}
export type TShowType = {
	id: number
	processInstanceId?: string
	showType: string
	consultType?: number
	status?: number
	apiFn?: (data: any) => Promise<IResponseData<any>>
	showApproveRecord?: boolean
}