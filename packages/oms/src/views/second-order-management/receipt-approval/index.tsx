import TableRender, { TableRefProps } from '@/components/table-render'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { FC, useRef } from 'react'
import { getSearchSchema, getTableColumns } from './config'
import { useMemoizedFn, useSetState } from 'ahooks'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import { Typography } from 'antd'
import { useNavigate } from 'react-router-dom'
import Progress from '@/views/approval/components/progress'
import { notSecondCategoryOrderPage, receiptApprovalPage } from '@/api/order-management/receipt-approval'

const Index = (props: { listType?: 'order' }) => {
	const { listType } = props
	let baseUrl = listType ? 'order-management' : 'second-order-management'
	const tableForm = useRef<TableRefProps>(null)

	const navigate: any = useNavigate()
	const [state, setState] = useSetState({ progressOpen: false, loading: false, processInstanceId: '' })

	const onRequest = useMemoizedFn(async (formData: any) => {
		const params = {
			...formData
		}
		return new Promise<{ records: Partial<IDeliveryCancelApplyListItem>[]; total: number }>((resolve, reject) => {
			let api = listType ? notSecondCategoryOrderPage : receiptApprovalPage
			api(params).then(res => {
				if (res.code == '00000') {
					resolve({ records: res.data?.records || [], total: res.data?.total || 0 })
				}
			})
		})
	})

	const seeDetail = useMemoizedFn(record => {
		navigate(toAdminPath(`/${baseUrl}/receipt-approval/look`), {
			state: {
				listType,
				id: record.id,
				businessKey: record.id,
				path: toAdminPath(`/${baseUrl}/receipt-approval`),
				processKey: 'order_delivery_info_receipt_file_approval',
				processInstanceId: record.processInstanceId
			}
		})
	})

	const getOperate = useMemoizedFn((record: any): Record<string, { permiss: string; content: JSX.Element }> => {
		return {
			审批: {
				permiss: 'approval',
				content: (
					<Typography.Link
						onClick={() => {
							navigate(toAdminPath(`/${baseUrl}/receipt-approval/approval`), {
								state: {
									listType,
									businessKey: record.id,
									processInstanceId: record.processInstanceId,
									processKey: 'order_delivery_info_receipt_file_approval'
								}
							})
						}}
					>
						审批
					</Typography.Link>
				)
			},
			查看: {
				permiss: 'look',
				content: (
					<Typography.Link
						onClick={() => {
							seeDetail(record)
						}}
					>
						查看
					</Typography.Link>
				)
			},
			审批进度: {
				permiss: 'progress',
				content: (
					<Typography.Link
						onClick={() => {
							setState({
								processInstanceId: record?.processInstanceId,
								progressOpen: true
							})
						}}
					>
						审批进度
					</Typography.Link>
				)
			}
		}
	})

	return (
		<>
			<TableRender
				ref={tableForm}
				query={{ properties: getSearchSchema() }}
				columns={getTableColumns(getOperate)}
				scroll={{ x: 1830, y: 500 }}
				onRequest={onRequest}
				rowKey={'id'}
			/>
			<Progress
				open={state.progressOpen}
				showProgressName
				processInstanceId={state.processInstanceId}
				onClose={() => setState({ progressOpen: false })}
			/>
		</>
	)
}

export default Index
