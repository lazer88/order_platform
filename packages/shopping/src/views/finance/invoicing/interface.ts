import { ColumnsType } from 'antd/es/table'
import { Location } from 'react-router-dom'
import { Fail } from './create/interface'
import React from '@shared/deps/react'
import { BaseType } from 'antd/lib/typography/Base'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState {
	formData: object
	pagination: {
		page: number
		size: number
	}
	params: {}
}

interface State {
	loading: boolean
	data: Partial<Columns>[]
	total: number
	pagination: {
		page: number
		size: number
	}
	submitConfirm: Partial<{
		open: boolean
		loading: boolean
		submit: boolean
		data: Partial<{
			id: number
			type: number
			invoiceTitle: string
			taxpayerCode: string
			depositBank: number
			branchBank: string
			bankAccount: string
			amount: number
		}>
	}>
	fail: Partial<Fail>
	deleteConfirm: Partial<{
		open: boolean
		loading: boolean
		id: number
		submit: boolean
	}>
	download: Partial<{
		open: boolean
		id: number
	}>
	selectedRowKeys: React.Key[]
	progress: Partial<{
		open: boolean
		id: string
	}>
}

interface Columns {
	id: number
	statusActionList: ACTION[]
	code: string
	applicationStatus: number
	taskId: string
	processInstanceId: string
	processInstanceName: string
	sellerSubject: number
	sellerSubjectName: string
	invoiceStatus: number
	invoiceType: number
	invoiceKind: number
	invoiceTitle: string
	taxpayerCode: string
	invoiceDate: number
	applicantId: number
	applicantName: string
	applicantOwnerOrgPath: string
	applicationTime: number
	createdTime: number
	productLine: string
}

enum ACTION {
	VIEW = '查看',
	UPDATE = '编辑',
	SUBMIT = '提交',
	DELETE = '删除',
	APPROVE = '审批单',
	DOWNLOAD = '发票下载',
	PROGRESS = '审批进度'
}

type ColumnsHandlerProps = (config: {
	actions: readonly {
		readonly title: ACTION
		readonly type?: BaseType
		readonly key: string
		readonly onClick: (value: Partial<Columns>) => void
	}[]
	data?: Partial<Columns>[]
}) => ColumnsType<Partial<Columns>>

export { ACTION }

export type { Locations, State, Columns, ColumnsHandlerProps }
