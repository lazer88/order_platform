import { ColumnsType, BaseType } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { Location } from 'react-router-dom'
import { Fail } from './invoice-application/create/interface'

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
	manage: Partial<{
		loading: boolean
		total: number
		selectedRowKeys: React.Key[]
	}>
	application: Partial<{
		loading: boolean
		total: number
		selectedRowKeys: React.Key[]
	}>
	download: Partial<{
		id: number
		open: boolean
	}>
	progress: Partial<{
		open: boolean
		id: string
	}>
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
	deleteConfirm: Partial<{
		open: boolean
		loading: boolean
		id: number
		submit: boolean
	}>
	fail: Partial<Fail>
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
		readonly onClick: (record: Partial<Columns>) => void
	}[]
}) => ColumnsType<Partial<Columns>>

export { ACTION }

export type { Locations, State, Columns, ColumnsHandlerProps }
