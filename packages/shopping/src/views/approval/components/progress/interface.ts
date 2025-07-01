import { DrawerProps } from '@/components/drawer'

interface FCP extends DrawerProps {
	showProgressName: boolean
	processInstanceId: string
}

interface State {
	loading: boolean
	status: number
	taskProgressInfo: Partial<TaskInfo>[]
}

interface ProgressProps {
	status: number
	taskProgressInfo: Partial<TaskInfo>[]
}

interface TaskInfo {
	taskName: string
	createdTime: number
	status: number
	detail: Partial<Columns>[]
	children: Partial<Columns>[]
}

interface Columns {
	id: number
	taskId: string
	taskKey: string
	taskName: string
	processInstanceId: string
	assignee: number
	formKey: string
	actionName: string
	actionType: number
	fileList: Partial<File>[]
	assigneeName: string
	createdTime: number
}

interface File {
	fileName: string
	fileUrl: string
}

export type { FCP, State, ProgressProps, TaskInfo, Columns }
