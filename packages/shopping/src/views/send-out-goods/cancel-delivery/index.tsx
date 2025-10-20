import TableRender, { TableRefProps } from '@/components/table-render'
import { FC, useRef } from 'react'
import { getSearchSchema, getTableColumns } from './config'
import { useMemoizedFn } from 'ahooks'
import { ITableData } from './interface'
import { getDeliveryCancelList } from '@/api/send-out-goods/send-order/cancel-delivery'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import { Typography } from 'antd'
import { useNavigate } from 'react-router-dom'

const Index: FC = () => {
	const tableForm = useRef<TableRefProps>(null)

	const navigate: any = useNavigate()

	const onRequest = useMemoizedFn(async (formData: any) => {
		const { createdTime } = formData
		const params = {
			...formData,
			createdTimeStart: createdTime ? createdTime[0] : null,
			createdTimeEnd: createdTime ? createdTime[1] : null
		}
		return new Promise<{ records: Partial<IDeliveryCancelApplyListItem>[]; total: number }>((resolve, reject) => {
			getDeliveryCancelList(params).then(res => {
				if (res.code == '00000') {
					resolve({ records: res.data?.records || [], total: res.data?.total || 0 })
				}
			})
		})
	})

	const seeDetail = useMemoizedFn((record) => {
		navigate('/send-out-goods/cancel-delivery/detail', { state: { id: record.id, processInstanceId: record.processInstanceId } })
	})

	const getOperate = useMemoizedFn((record: any): Record<string, { permiss: string; content: JSX.Element }> => {
		return {
			审批: {
				permiss: 'approve',
				content: (
					<Typography.Link
						onClick={() => {
							navigate('/send-out-goods/cancel-delivery/approve', {
								state: {
									businessKey: record.id,
									processInstanceId: record.processInstanceId,
									path: '/send-out-goods/cancel-delivery',
									processKey: 'order_delivery_cancel_apply'
								}
							})
						}}
					>
						审批
					</Typography.Link>
				)
			},
			查看: {
				permiss: 'detail',
				content: (
					<Typography.Link
						onClick={() => {
							seeDetail(record)
						}}
					>
						查看
					</Typography.Link>
				)
			}
		}
	})

	const seeDeliveryDetail = useMemoizedFn((record: IDeliveryCancelApplyListItem) => {
		navigate('/send-out-goods/send-order/detail', { state: { id: record.orderDeliveryInfoId } })
	})

	return (
		<TableRender
			ref={tableForm}
			query={{ properties: getSearchSchema() }}
			columns={getTableColumns(getOperate, seeDeliveryDetail, seeDetail)}
			scroll={{ x: 1830, y: 500 }}
			onRequest={onRequest}
			rowKey={'id'}
		/>
	)
}

export default Index
