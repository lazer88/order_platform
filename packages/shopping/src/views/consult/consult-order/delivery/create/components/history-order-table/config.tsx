import { TableColumnProps, Typography } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { IOrderHistoryConsultListItem } from '../../../order-delivery/interface'

export const historyOrderTableColumns: (
	dict: any,
	onOpenCheckDrawer: Function
) => TableColumnProps<IOrderHistoryConsultListItem>[] = (dict, onOpenCheckDrawer) => {
	return [
		{
			title: '序号',
			render: (_, record, index) => index + 1
		},
		{
			title: '咨询子单号',
			dataIndex: 'itemCode',
			render: (v, record) => {
				return (
					<Typography.Link
						onClick={() =>
							onOpenCheckDrawer({
								id: record.id,
								consultType: record.consultType
							})
						}
					>
						{v}
					</Typography.Link>
				)
			}
		},
		{
			title: '咨询单号',
			dataIndex: 'code',
			render: (v, record) => {
				return v || '--'
				// return (
				// 	<Typography.Link
				// 		onClick={() =>
				// 			onOpenCheckDrawer({
				// 				id: record.id,
				// 				consultType: record.consultType
				// 			})
				// 		}
				// 	>
				// 		{v}
				// 	</Typography.Link>
				// )
			}
		},
		{
			title: '咨询类型',
			dataIndex: 'consultType',
			render: v => {
				return dict?.consult_order_delivery_type?.[v] ?? '--'
			}
		},
		{
			title: '产品系列',
			dataIndex: 'categoryName'
		},
		{
			title: '创建时间',
			sorter: (a: any, b: any) => a.createdTime - b.createdTime,
			dataIndex: 'createdTime',
			render: v => {
				return dayjs(v).format('YYYY-MM-DD HH:mm:ss')
			}
		}
	]
}

export const historyOrderColumns: (props: {
	dict?: any
	removeItem?: (record: IOrderHistoryConsultListItem) => void
	isCheck?: boolean
	onOpenCheckDrawer?: Function
}) => TableColumnProps<IOrderHistoryConsultListItem>[] = ({ dict, removeItem, isCheck, onOpenCheckDrawer }) => {
	if (isCheck) {
		return [
			{
				title: '序号',
				render: (_, record, index) => index + 1
			},
			{
				title: '咨询子单号',
				dataIndex: 'itemCode',
				render: (v, record) => {
					return (
						<Typography.Link
							onClick={() =>
								onOpenCheckDrawer?.({
									id: record.id,
									consultType: record.consultType
								})
							}
						>
							{v}
						</Typography.Link>
					)
				}
			},
			{
				title: '咨询单号',
				dataIndex: 'code',
				render: (v, record) => (
					v || '--'
					// <Typography.Link
					// 	onClick={() =>
					// 		onOpenCheckDrawer?.({
					// 			id: record.id,
					// 			consultType: record.consultType
					// 		})
					// 	}
					// >
					// 	{v}
					// </Typography.Link>
				)
			},
			{
				title: '产品系列',
				dataIndex: 'categoryName'
			},
			{
				title: '创建时间',
				dataIndex: 'createdTime',
				sorter: (a: any, b: any) => a.createdTime - b.createdTime,
				render: v => {
					return v ? dayjs(v).format('YYYY-MM-DD HH:mm:ss') : '--'
				}
			}
		]
	}
	return [
		{
			title: '序号',
			render: (_, record, index) => index + 1
		},
		{
			title: '操作',
			render: (_, record) => {
				return (
					<Typography.Link type="danger" onClick={() => removeItem?.(record)}>
						删除
					</Typography.Link>
				)
			}
		},
		{
			title: '咨询子单号',
			dataIndex: 'itemCode',
			render: (v, record) => (
				<Typography.Link
					onClick={() =>
						onOpenCheckDrawer?.({
							id: record.id,
							consultType: record.consultType
						})
					}
				>
					{v}
				</Typography.Link>
			)
		},
		{
			title: '咨询单号',
			dataIndex: 'code',
			render: (v, record) => (
				v || '--'
				// <Typography.Link
				// 	onClick={() =>
				// 		onOpenCheckDrawer?.({
				// 			id: record.id,
				// 			consultType: record.consultType
				// 		})
				// 	}
				// >
				// 	{v}
				// </Typography.Link>
			)
		},
		{
			title: '咨询单类型',
			dataIndex: 'consultType',
			render: v => {
				return dict?.consult_order_delivery_type?.[v] ?? '--'
			}
		},
		{
			title: '产品系列',
			dataIndex: 'categoryName'
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			sorter: (a: any, b: any) => a.createdTime - b.createdTime,
			render: v => {
				return v ? dayjs(v).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
	]
}
