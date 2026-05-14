import { useEffect, useRef, useState } from '@shared/deps/react'
import { Button, Dropdown, Tabs, message } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { downloadFileFromStream, getDictInfo } from '@/utils/common'
import { useDebounceFn, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { CateNode, State, formInputList, getColumns } from './const'
import TableRender, { TableRefProps } from '@/components/table-render'
import dayjs from '@shared/deps/dayjs'
import NumberRange from '@/components/form-render/widgets/number-range'
import { getCategoryTreeWithinUserProductLinePermissions } from '@/api/finance/price-apply'
import {
	pageList,
	downloadOrderDeliveryInfoSalesReportFormsKey,
	getOrderDownloadProgress,
	downloadOrderDeliveryInfoSalesReportFilesByUniqueId
} from '@/api/report-center/sales-report'
import { useBoolean } from '@/hooks'
import ActionModal from './components/action-modal'
import ResultModal, { IProps } from '@/components/result-modal'

let downTimer: NodeJS.Timeout

const dict = await getDictInfo(
	'commodity_month_plan_model_status,order_delivery_status,commodity_price_type,',
	false,
	void 0,
	false
)

interface StateModal {
	open: boolean
	ids?: number | React.Key[]
	actionName?: string
}

export default function Index() {
	const tableForm = useRef<TableRefProps>(null)
	const [cateOptions, setCateOptions] = useState<CateNode[]>([])
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})
	const [selectedRowKeys, setSelectedRowKeys] = useSetState<React.Key[]>([])
	const [exportLoading, setExportLoading] = useBoolean(false)
	const [stateModal, setStateModal] = useSetState<StateModal>({ open: false })
	const [resultData, setResultData] = useState<Omit<IProps, 'onOk'>>({
		visible: false,
		single: true,
		tableColumns: [
			{
				title: '序号',
				dataIndex: 'id',
				width: 80,
				fixed: 'left',
				render: (value: string, record: any, index: number) => <>{index + 1}</>
			},
			{
				title: '价格编号',
				dataIndex: 'code'
			},
			{
				title: '失败原因',
				dataIndex: 'reason'
			}
		],
		title: '批量操作结果'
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
			const { categoryList, erpTime, ...rest } = params
			const [timeStart, timeEnd] = erpTime ?? []
			const newParams = {
				...rest,
				categoryList: categoryList?.map((i: any) => {
					return i[i.length - 1]
				}),
				...(timeStart
					? { erpOrderCreatedTimeListStart: dayjs(timeStart).format('YYYY-MM-DD') + ' 00:00:00' }
					: {}),
				...(timeEnd ? { erpOrderCreatedTimeListEnd: dayjs(timeEnd).format('YYYY-MM-DD') + ' 23:59:59' } : {})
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
	const { run: onExport } = useDebounceFn(
		type => {
			// if (state.total) {
			try {
				setExportLoading.on()
				const formData = tableForm.current?.getParams()
				const { applicationTime, updateTime, page, size, ...rest } = formData || {}
				const [timeStart, timeEnd] = applicationTime ?? []
				const params = {
					...rest
					// applicationTimeStart: timeStart ? +new Date(timeStart + ' 00:00:00') : null,
					// applicationTimeEnd: timeEnd ? +new Date(timeEnd + '  23:59:59') : null,
					// updateTimeStart: updateTime?.[0] ? +new Date(updateTime[0] + ' 00:00:00') : null,
					// updateTimeEnd: updateTime?.[1]?+new Date(updateTime[1] + ' 23:59:59') : null,
				}
				const param = {
					exportType: type,
					...(type == 1
						? {
								ids: selectedRowKeys
						  }
						: {
								pageQuery: params
						  })
				}
				downloadOrderDeliveryInfoSalesReportFormsKey(param)
					.then(res => {
						downloadFileFromStream(
							res.data,
							`业绩整理-导出-${type == 1 ? '已选择' : '全部'}-${dayjs().format('YYYY-MM-DD-HHmm')}.xlsx`
						)
						setTimeout(() => {
							setExportLoading.off()
						}, 1500)
					})
					.finally(() => {
						setSelectedRowKeys([])
						setExportLoading.off()
					})
			} catch (err) {
				console.log(err)
				message.error(`导出发生错误、请联系管理员`)
			}
			// else {
			// 	message.error('暂无可导出数据')
			// 	reject()
			// }
		},
		{
			trailing: true,
			wait: 800
		}
	)
	// const onExport = () => {
	// 	return new Promise<void>((resolve, reject) => {
	// 		if (state.total) {
	// 			setState({ loading: true })
	// 			const formData = tableForm.current?.getParams()
	// 			const { categoryList, erpTime, page, size, ...rest } = formData
	// 			const [timeStart, timeEnd] = erpTime ?? []
	// 			const newParams = {
	// 				...rest,
	// 				categoryList: categoryList?.map((i: any) => {
	// 					return i[i.length - 1]
	// 				}),
	// 				...(timeStart
	// 					? { erpOrderCreatedTimeListStart: dayjs(timeStart).format('YYYY-MM-DD') + ' 00:00:00' }
	// 					: {}),
	// 				...(timeEnd
	// 					? { erpOrderCreatedTimeListEnd: dayjs(timeEnd).format('YYYY-MM-DD') + ' 23:59:59' }
	// 					: {})
	// 			}
	// 			downloadOrderDeliveryInfoSalesReportFormsKey(newParams)
	// 				.then(res => {
	// 					const { data: key } = res
	// 					getDownloadProgress(key, resolve)
	// 				})
	// 				.catch(() => {
	// 					setState({ loading: false })
	// 					reject()
	// 				})
	// 		} else {
	// 			message.error('暂无可导出数据')
	// 			reject()
	// 		}
	// 	})
	// }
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
	const batchSetting = (text: string) => {
		// if (selectedRowKeys?.length == 0) {
		// 	message.error('请选择数据')
		// } else {
			setStateModal({
				open: true,
				ids: selectedRowKeys,
				actionName: text
			})
		// }

		// setStateModal({
		// 				open: true,
		// 				id: 1,
		// 				actionName: '删除',
		// 				commodityId: 2
		// 			})
	}

	const items = () => [
		{
			label: '已选择',
			key: 'item-1',
			onClick: () =>
				selectedRowKeys?.length == 0 ? message.error('请选择需导出数据') : !exportLoading && onExport(1)
		},
		{
			label: '全部',
			key: 'item-2',
			onClick: () => {
				state.total == 0 ? message.error('没有可导出数据') : !exportLoading && onExport(2)
			}
		}
	]
	// 操作成功统一处理
	const successFunc = (action: string, showResult: any) => {
		// setInventoryState({ visible: false })
		setStateModal({ open: false })
		if (showResult) {
			setResultData({
				...resultData,
				visible: true,
				...showResult
			})
		} else {
			// message.success(`${action}成功`)
			tableForm.current?.tableInit()
		}
	}
	const actions = () => {
		return [
			{
				type: 'html',
				src: `${location.pathname.replaceAll('/admin', '')}/set-lookup`,
				children: (
					<Button type="primary" onClick={() => batchSetting('批量设置')}>
						批量设置查阅情况
					</Button>
				)
			},
			{
				type: 'html',
				src: `${location.pathname.replaceAll('/admin', '')}/remarks`,
				children: (
					<Button type="primary" onClick={() => batchSetting('批量备注')}>
						批量备注
					</Button>
				)
			},
			{
				type: 'html',
				src: `${location.pathname.replaceAll('/admin', '')}/download-contract`,
				children: (
					<Button type="primary" onClick={() => batchSetting('批量下载合同')}>
						批量下载合同信息
					</Button>
				)
			},
			{
				type: 'html',
				src: `${location.pathname.replaceAll('/admin', '')}/export`,
				children: (
					<Dropdown menu={{ items: items() }}>
						<Button type="primary" loading={exportLoading ?? false}>
							导出
						</Button>
					</Dropdown>
				)
			}
		]
	}
	return (
		<>
			<TableRender
				tableId="apply"
				ref={tableForm}
				query={{ properties: formInputList(dict, cateOptions), widgets: { NumberRange } }}
				actions={actions()}
				rowSelection={{
					columnWidth: 40,
					selectedRowKeys,
					type: 'checkbox',
					onChange: (selectedRowKeys: React.Key[]) => {
						setSelectedRowKeys(selectedRowKeys)
					}
				}}
				scroll={{ x: 2400 }}
				columns={getColumns(dict)}
				rowKey={record => JSON.stringify(record)}
				onRequest={onRequest}
			/>

			{stateModal.open && (
				<ActionModal
					{...stateModal}
					onSuccess={(str: string, obj: object) => successFunc(str, obj)}
					onClose={() => setStateModal({ open: false })}
				/>
			)}
			{resultData.visible && (
				<ResultModal
					{...resultData}
					onOk={() => {
						tableForm.current?.tableInit()
						setResultData({ ...resultData, visible: false })
					}}
				/>
			)}
		</>
	)
}
