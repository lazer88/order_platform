import { useEffect, useRef, useState } from '@shared/deps/react'
import { Tabs, message } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { downloadFileFromStream, getDictInfo } from '@/utils'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { CateNode, State, formInputList, getColumns } from './const'
import TableRender, { TableRefProps } from '@/components/table-render'
import dayjs from '@shared/deps/dayjs'
import { getCategoryTreeWithinUserProductLinePermissions } from '@/api/finance/price-apply'
import {
	monthPlanExport,
	// monthPlanExport,
	pageList,
	// downloadOrderDeliveryInfoSalesReportFormsKey,
	// getOrderDownloadProgress,
	// downloadOrderDeliveryInfoSalesReportFilesByUniqueId
} from '@/api/report-center/monthly-report'

let downTimer: NodeJS.Timeout

const dict = await getDictInfo(
	'order_month_plan_status,order_delivery_status,commodity_price_type,',
	false,
	void 0,
	false
)

export default function Index() {
	const tableForm = useRef<TableRefProps>(null)
	const [cateOptions, setCateOptions] = useState<CateNode[]>([])
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})

	useEffect(() => {
		getCategoryTrees()
	}, [])
	const getCategoryTrees = async () => {
		const res = await getCategoryTreeWithinUserProductLinePermissions()
		let tempData = res.data
		setCateOptions(tempData)
	}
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
	// const getDownloadProgress = useMemoizedFn(async (key: string, resolve) => {
	// 	downTimer = setTimeout(async () => {
	// 		try {
	// 			let { data } = await getOrderDownloadProgress()
	// 			if (data.percentage == 100) {
	// 				resolve()
	// 				setState({ loading: false })
	// 				clearTimeout(downTimer)
	// 				//根据uniqueIds唯一标识下载文件
	// 				data.uniqueIds?.map(async (ids: string) => {
	// 					try {
	// 						let res = await downloadOrderDeliveryInfoSalesReportFilesByUniqueId({ key: ids })
	// 						const { data, headers } = res
	// 						const blob = new Blob([data])
	// 						const url = window.URL.createObjectURL(blob)
	// 						const a = document.createElement('a')
	// 						a.href = url
	// 						a.download = `销售报表-导出-${dayjs(headers?.date ?? '').format('YYYY-MM-DD-HHmm')}.xlsx`
	// 						a.click()
	// 						a.remove()
	// 					} catch (error) {
	// 						message.error(`导出发生错误、请联系管理员`)
	// 					}
	// 				})
	// 			} else {
	// 				getDownloadProgress(key, resolve)
	// 			}
	// 		} catch (error) {
	// 			setState({ loading: false })
	// 		}
	// 	}, 1000)
	// })
	return (
		<>
			<TableRender
				tableId="apply"
				ref={tableForm}
				query={{ properties: formInputList(dict, cateOptions) }}
				actions={[
					{
						src: `/report-center/monthly-report/export`,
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
