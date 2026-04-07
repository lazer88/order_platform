import { useEffect, useRef, useState } from '@shared/deps/react'
import { Tabs, message } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { downloadFileFromStream } from '@/utils/common'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { CateNode, State, formInputList, getColumns } from './const'
import TableRender, { TableRefProps } from '@/components/table-render'
import dayjs from '@shared/deps/dayjs'
import {
	monthPlanExport,
	// monthPlanExport,
	pageList
	// downloadOrderDeliveryInfoSalesReportFormsKey,
	// getOrderDownloadProgress,
	// downloadOrderDeliveryInfoSalesReportFilesByUniqueId
} from '@/api/report-center/monthly-report'
import useCategoryOptions from '@/views/consult/consult-order/futures/hooks'
import { pageListForSecondClassOrder, secondOrderReportExport } from '@/api/report-center/consult'
import { listByProcessKey } from '@/api/report-center/price-apply-reports'
import { isNumber } from '@shared/deps/lodash'

export default function Index() {
	const tableForm = useRef<TableRefProps>(null)
	const [cateOptions] = useCategoryOptions()
	const [columns, setColumns] = useState<any>()
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})
	const onRequest = useMemoizedFn(async params => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const { applicationTime, categoryIds, ...rest } = params
			const [applicationTimeFrom, applicationTimeTo] = applicationTime ?? []

			const newParams = {
				...rest,
				categoryIds: categoryIds?.map((i: any) => {
					return i[i.length - 1]
				}),
				...(applicationTimeFrom
					? {
							applicationTimeFrom: new Date(
								dayjs(applicationTimeFrom).format('YYYY-MM-DD') + ' 00:00:00'
							).getTime()
					  }
					: {}),
				...(applicationTimeTo
					? {
							applicationTimeTo: new Date(
								dayjs(applicationTimeTo).format('YYYY-MM-DD') + ' 23:59:59'
							).getTime()
					  }
					: {})
			}
			setState({ loading: true })
			pageListForSecondClassOrder(newParams)
				.then(({ data }) => {
					const getData = data?.records?.map(
						(item: {
							progressInfoList?: Array<{ progressId: number; time: number }>
							progressAssigneeList?: Array<{ progressId: number; assigneeName: string }>
						}) => {
							const progressIdList =
								item.progressInfoList?.reduce((acc, curr) => {
									acc[`price_approval_${curr.progressId}`] = curr.time
									return acc
								}, {} as Record<string, number>) ?? {}
							const progressIdList2 =
								item.progressAssigneeList?.reduce((acc, curr) => {
									acc[`erlei_approval_${curr.progressId}`] = curr.assigneeName
									return acc
								}, {} as Record<string, string>) ?? {}
							return {
								...item,
								...progressIdList2,
								...progressIdList
							}
						}
					)
					setState({ total: data.total })

					resolve({ ...data, records: getData })
				})
				.catch(reject)
				.finally(() => {
					setState({ loading: false })
				})
		})
	})

	const onExport = () => {
		return new Promise<void>((resolve, reject) => {
			if (state.total) {
				setState({ loading: true })
				const formData = tableForm.current?.getParams()
				const { categoryIds, applicationTime, page, size, ...rest } = formData
				const [applicationTimeFrom, applicationTimeTo] = applicationTime ?? []
				const newParams = {
					...rest,
					categoryIds: categoryIds?.map((i: any) => {
						return i[i.length - 1]
					}),
					...(applicationTimeFrom
						? {
								applicationTimeFrom: new Date(
									dayjs(applicationTimeFrom).format('YYYY-MM-DD') + ' 00:00:00'
								).getTime()
						  }
						: {}),
					...(applicationTimeTo
						? {
								applicationTimeTo: new Date(
									dayjs(applicationTimeTo).format('YYYY-MM-DD') + ' 23:59:59'
								).getTime()
						  }
						: {})
				}
				secondOrderReportExport(newParams)
					.then(res => {
						const { data, headers } = res
						const name = decodeURIComponent(
							headers?.['content-disposition']?.split("filename*=UTF-8''")?.[1] ?? ''
						)
						downloadFileFromStream(data, name)
						setTimeout(() => {
							setState({ loading: false })
						}, 1500)
					})
					.catch(() => {
						setState({ loading: false })
						reject()
					})
			} else {
				message.error('暂无可导出数据')
				reject()
			}
		})
	}
	useEffect(() => {
		const list = getColumns()
		let key = list?.findIndex(v => v.title === '执行单位')
		listByProcessKey('consult_order_erlei_submit').then(res => {
			const TableColumns = res.data?.map((i: { progressName: string; id: number }) => {
				return {
					dataIndex: 'price_approval_' + i.id,
					title: i.progressName + '(小时)',
					width: i.progressName?.length * 15 + 92,
					align: 'right',
					render: (text: number) => (isNumber(text) ? text : '--')
				}
			})
			const ApplrovalTableColumns = res.data
				?.filter((v: { progressName: string }) =>
					['厂家技术工程师审核', '末端暖通工程师确认'].includes(v.progressName)
				)
				?.map((i: { progressName: string; id: number }) => {
					return {
						dataIndex: 'erlei_approval_' + i.id,
						title: i.progressName + '审批人',
						width: i.progressName?.length * 15 + 92,
						render: (text: number) => (text ? text : '--')
					}
				})
			let newList = [...list.slice(0, key), ...ApplrovalTableColumns, ...list.slice(key)]
			setColumns(newList.concat(TableColumns))
		})
	}, [])

	return (
		<>
			<TableRender
				tableId="secondConsult"
				ref={tableForm}
				query={{ properties: formInputList(cateOptions) }}
				actions={[
					{
						src: `/report-center/second-consult-report/export`,
						type: 'primary',
						loading: state.loading,
						onClick: () => onExport(),
						text: '导出'
					}
				]}
				scroll={{ x: 1600 }}
				columns={columns}
				rowKey={record => JSON.stringify(record)}
				onRequest={onRequest}
			/>
		</>
	)
}
