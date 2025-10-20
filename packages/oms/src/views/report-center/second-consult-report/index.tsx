import { useEffect, useRef, useState } from '@shared/deps/react'
import { Tabs, message } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { downloadFileFromStream, getDictInfo } from '@/utils'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { CateNode, State, formInputList, getColumns } from './const'
import TableRender, { TableRefProps } from '@/components/table-render'
import dayjs from '@shared/deps/dayjs'
import {
	monthPlanExport,
	// monthPlanExport,
	pageList,
	// downloadOrderDeliveryInfoSalesReportFormsKey,
	// getOrderDownloadProgress,
	// downloadOrderDeliveryInfoSalesReportFilesByUniqueId
} from '@/api/report-center/monthly-report'
import useCategoryOptions from '@/views/consult/consult-order/futures/hooks'

const dict = await getDictInfo(
	'order_month_plan_status,order_delivery_status,commodity_price_type,',
	false,
	void 0,
	false
)

export default function Index() {
	const tableForm = useRef<TableRefProps>(null)
	const [cateOptions] = useCategoryOptions()

	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})
	const onRequest = useMemoizedFn(async params => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const { categoryList, createdTime, planMonth, ...rest } = params
			const [timeStart, timeEnd] = createdTime ?? []
			const [monthStart, monthEnd] = planMonth ?? []
			console.log(planMonth);

			const newParams = {
				...rest,
				categoryList: categoryList?.map((i: any) => {
					return i[i.length - 1]
				}),
				...(timeStart
					? { createdTimeFrom: new Date(dayjs(timeStart).format('YYYY-MM-DD') + ' 00:00:00').getTime() }
					: {}),
				...(timeEnd ? { createdTimeTo: new Date(dayjs(timeEnd).format('YYYY-MM-DD') + ' 23:59:59').getTime() } : {}),
				...(monthStart
					? { planMonthFrom: dayjs(monthStart).startOf('month').valueOf() }
					: {}),
				...(monthEnd ? { planMonthTo: dayjs(monthEnd).endOf('month').valueOf() } : {})
			}
			setState({ loading: true })
			pageList(newParams)
				.then(({ data }) => {
					setState({ total: data.total })

					resolve(data)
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
				const { categoryList, createdTime, page, size, planMonth, ...rest } = formData
				const [timeStart, timeEnd] = createdTime ?? []
				const [monthStart, monthEnd] = planMonth ?? []
				const newParams = {
					...rest,
					...(timeStart
						? { createdTimeFrom: new Date(dayjs(timeStart).format('YYYY-MM-DD') + ' 00:00:00').getTime() }
						: {}),
					...(timeEnd ? { createdTimeTo: new Date(dayjs(timeEnd).format('YYYY-MM-DD') + ' 23:59:59').getTime() } : {}),
					...(monthStart
						? { planMonthFrom: dayjs(monthStart).startOf('month').valueOf() }
						: {}),
					...(monthEnd ? { planMonthTo: dayjs(monthEnd).endOf('month').valueOf() } : {})
				}
				monthPlanExport(newParams)
					.then(res => {
						const { data, headers } = res
						const name = decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll(
							'attachment; filename=',
							''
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

	return (
		<>
			<TableRender
				tableId="secondConsult"
				ref={tableForm}
				query={{ properties: formInputList(dict, cateOptions) }}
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
				columns={getColumns(dict)}
				rowKey={record => JSON.stringify(record)}
				onRequest={onRequest}
			/>
		</>
	)
}
