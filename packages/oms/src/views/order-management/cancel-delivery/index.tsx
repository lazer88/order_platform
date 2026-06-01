import TableRender, { TableRefProps } from '@/components/table-render'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { FC, useRef } from 'react'
import { getSearchSchema, getTableColumns } from './config'
import { useMemoizedFn } from 'ahooks'
import { ITableData } from './interface'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import { getDeliveryCancelList } from '@/api/order-mangement/delivery/cancel-delivery'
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

	const seeDetail = useMemoizedFn(record => {
		navigate(toAdminPath('/order-management/cancel-delivery/detail'), {
			state: { id: record.id, processInstanceId: record.processInstanceId }
		})
	})

	const getOperate = useMemoizedFn((record: any): Record<string, { permiss: string; content: JSX.Element }> => {
		return {
			审批: {
				permiss: 'approve',
				content: (
					<Typography.Link
						onClick={() => {
							navigate(toAdminPath('/order-management/cancel-delivery/approve'), {
								state: {
									businessKey: record.id,
									processInstanceId: record.processInstanceId,
									path: '/order-management/cancel-delivery',
									processKey: 'order_delivery_info_cancel_approval'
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
		navigate(toAdminPath('/order-management/delivery/look'), { state: { id: record.orderDeliveryInfoId } })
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
