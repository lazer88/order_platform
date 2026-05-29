import { useMemo, useRef } from '@shared/deps/react'
import { Button, Dropdown, Typography, message } from '@shared/deps/antd'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import lodash from '@shared/deps/lodash'
import dayjs from '@shared/deps/dayjs'
import { useBoolean } from '@/hooks'
import {
	DownloadFunction,
	ProgressFunction,
	UniqueIdFunction,
	EXPORT_MAP,
	State,
	formInputList,
	getColumns,
	DataType
} from './const'
import TabRender, { TableRefProps } from '@/components/table-render'
import UploadModal from './upload-modal'
import Template from '@/components/template'
import { useLocation } from 'react-router-dom'
import { stripAdminPath } from '@/const'
import {
	downloadOrderPurchasePriceErpFilesByUniqueId,
	downloadOrderPurchasePriceErpFormsKey,
	downloadOrderSecondPendingSettlementFilesByUniqueId,
	downloadOrderSecondaryPendingSettlementFormsKey,
	downloadOrderSecondarySettlementFormsKey,
	downloadSecondarySettlementFilesByUniqueId,
	getOrderPurchasePriceErpDownloadProgress,
	getOrderSecondaryPendingSettlementDownloadProgress,
	getOrderSecondarySettlementDownloadProgress,
	downloadFailedFile,
	handleFile,
	importFile,
	pageList
} from '@/api/order-management/second-settle'
let downTimer: NodeJS.Timeout

export default function Index() {
	const { pathname } = useLocation()
	const form = useRef<TableRefProps>(null)
	const [showModal, onShowModal] = useBoolean(false)
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})
	const [load, setLoad] = useSetState<{ loading: boolean; erpLoading: boolean }>({
		loading: false,
		erpLoading: false
	})
	const currentPath = useMemo(() => stripAdminPath(pathname), [pathname])

	const onRequest = useMemoizedFn(params => {
		return new Promise<{ records: Partial<DataType>[]; total: number }>((resolve, reject) => {
			const { settleTime, ...rest } = params
			const [timeStart, timeEnd] = settleTime ?? []
			const newParams = {
				...rest,
				startTime: timeStart ? new Date(dayjs(timeStart).format('YYYY-MM-DD') + ' 00:00:00').valueOf() : null,
				endTime: timeEnd ? new Date(dayjs(timeEnd).format('YYYY-MM-DD') + ' 23:59:59').valueOf() : null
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
	const dependencies = useMemo(() => {
		return (
			<Template open={!!state.selectedRowKeys?.length}>
				已选择 <Typography.Link>{state.selectedRowKeys?.length} </Typography.Link>项
			</Template>
		)
	}, [state.selectedRowKeys])

	const downloadFormsKeyPromise: Record<string, DownloadFunction<object>> = {
		1: downloadOrderSecondaryPendingSettlementFormsKey,
		2: downloadOrderSecondarySettlementFormsKey,
		3: downloadOrderSecondarySettlementFormsKey,
		11: downloadOrderPurchasePriceErpFormsKey,
		12: downloadOrderPurchasePriceErpFormsKey
	}
	const getDownloadProgressPromise: Record<string, ProgressFunction<object>> = {
		1: getOrderSecondaryPendingSettlementDownloadProgress,
		2: getOrderSecondarySettlementDownloadProgress,
		3: getOrderSecondarySettlementDownloadProgress,
		11: getOrderPurchasePriceErpDownloadProgress,
		12: getOrderPurchasePriceErpDownloadProgress
	}
	const downloadByUniqueIdPromise: Record<string, UniqueIdFunction<object>> = {
		1: downloadOrderSecondPendingSettlementFilesByUniqueId,
		2: downloadSecondarySettlementFilesByUniqueId,
		3: downloadSecondarySettlementFilesByUniqueId,
		11: downloadOrderPurchasePriceErpFilesByUniqueId,
		12: downloadOrderPurchasePriceErpFilesByUniqueId
	}
	const updateLoadingState = (exportType: number, isLoading: boolean) => {
		if (exportType < 4) {
			setLoad({ loading: isLoading })
		} else {
			setLoad({ erpLoading: isLoading })
		}
	}
	const onExport = (exportType: number, deliveryDetailIdList?: React.Key[]) => {
		return new Promise<void>((resolve, reject) => {
			if (state.total) {
				const formData = form.current?.getParams()
				const { settleTime, page, size, ...rest } = formData
				const [timeStart, timeEnd] = settleTime ?? []
				const newFormData = {
					...rest,
					startTime: timeStart
						? new Date(dayjs(timeStart).format('YYYY-MM-DD') + ' 00:00:00').valueOf()
						: null,
					endTime: timeEnd ? new Date(dayjs(timeEnd).format('YYYY-MM-DD') + ' 23:59:59').valueOf() : null
				}
				const paramsObj: { [key: number]: Object } = {
					1: { shouldExportPendingSettlementDetails: true },
					2: { deliveryDetailIdList },
					3: newFormData,
					11: { deliveryDetailIdList },
					12: newFormData
				}
				const newParams = paramsObj[exportType]
				console.log(newParams, downloadFormsKeyPromise[exportType ?? ''], 'newParams')
				updateLoadingState(exportType, true)
				downloadFormsKeyPromise[exportType ?? '']?.(paramsObj[exportType])
					.then(res => {
						const { data: key } = res
						getDownloadProgress(exportType, key, paramsObj[exportType], resolve)
					})
					.catch(() => {
						updateLoadingState(exportType, false)
						reject()
					})
			} else {
				message.error('暂无可导出数据')
				reject()
			}
		})
	}

	const getDownloadProgress = useMemoizedFn(async (exportType: number, key: string, params: Object, resolve) => {
		downTimer = setTimeout(async () => {
			try {
				let { data } = await getDownloadProgressPromise[exportType ?? '']?.(params)
				if (data.percentage == 100) {
					resolve()
					clearTimeout(downTimer)
					//根据uniqueIds唯一标识下载文件
					data.uniqueIds?.map(async (ids: string) => {
						try {
							let res = await downloadByUniqueIdPromise[exportType ?? '']?.({ key: ids, ...params })
							const { data, headers } = res
							const blob = new Blob([data])
							const url = window.URL.createObjectURL(blob)
							const a = document.createElement('a')
							a.href = url
							a.download = `二类结算管理-${EXPORT_MAP[exportType]}-${dayjs(headers?.date ?? '').format(
								'YYYY-MM-DD-HHmm'
							)}.xlsx`
							a.click()
							a.remove()
							updateLoadingState(exportType, false)
						} catch (error) {
							message.error(`导出发生错误、请联系管理员`)
							updateLoadingState(exportType, false)
						}
					})
				} else {
					getDownloadProgress(exportType, key, params, resolve)
				}
			} catch (error) {
				updateLoadingState(exportType, false)
			}
		}, 1000)
	})

	const actions = useMemo(() => {
		return [
			{
				type: 'html',
				src: currentPath + '/export',
				children: (
					<Dropdown
						disabled={state.loading || load.loading}
						menu={{
							items: [
								{
									label: '待结算明细',
									key: 1,
									onClick: ({ key }) => onExport(+key)
								},
								{
									label: '已选择',
									disabled: (state.selectedRowKeys?.length ?? 0) === 0,
									key: 2,
									onClick: ({ key }) => onExport(+key, state.selectedRowKeys)
								},
								{
									label: '全部',
									key: 3,
									onClick: ({ key }) => onExport(+key)
								}
							]
						}}
					>
						<Button type="primary" loading={state.loading || load.loading}>
							导出
						</Button>
					</Dropdown>
				)
			},
			{
				type: 'html',
				src: currentPath + '/export-erp',
				children: (
					<Dropdown
						disabled={state.loading || load.erpLoading}
						menu={{
							items: [
								{
									label: '已选择',
									disabled: (state.selectedRowKeys?.length ?? 0) === 0,
									key: 11,
									onClick: ({ key }) => onExport(+key, state.selectedRowKeys)
								},
								{
									label: '全部',
									key: 12,
									onClick: ({ key }) => onExport(+key)
								}
							],
							style: { width: 'fit-content' }
						}}
					>
						<Button type="primary" loading={state.loading || load.erpLoading}>
							导出ERP维护采购价信息
						</Button>
					</Dropdown>
				)
			},
			{
				src: currentPath + '/import-settled',
				type: 'primary',
				loading: state.loading,
				onClick: () => onShowModal.on(),
				children: '导入已结算数据'
			}
		]
	}, [state.selectedRowKeys, state.loading, load.loading, load.erpLoading])

	const onRowSelect = (selectedRowKeys: React.Key[]) => {
		setState({ selectedRowKeys })
	}
	return (
		<>
			<TabRender
				tableId="second-settle"
				ref={form}
				query={{ properties: formInputList() }}
				actions={actions}
				dependencies={dependencies}
				rowKey={'id'}
				scroll={{ x: 1600 }}
				rowSelection={{ type: 'checkbox', selectedRowKeys: state.selectedRowKeys, onChange: onRowSelect }}
				columns={getColumns()}
				onRequest={onRequest}
				onQueryChange={() => {
					setState({ selectedRowKeys: [] })
				}}
			/>
			{showModal && (
				<UploadModal
					visible={showModal}
					title={'导入已结算数据'}
					hasTip={true}
					textData={{
						labelText: '已结算数据',
						stepsTitle: ['上传文件', '导入文件', '执行导入']
					}}
					template={{
						url: 'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2025-03-20/161a70f812874d57824688012b55ce9c.二类结算管理-已结算数据-导入模板.xlsx',
						name: '二类结算管理-已结算数据-导入模板'
					}}
					uploadConfig={{
						accept: '.xlsx',
						postName: 'file',
						max: 1,
						importFile: importFile
					}}
					handleFile={handleFile}
					downloadFailedFile={downloadFailedFile}
					onClose={() => onShowModal.off()}
				/>
			)}
		</>
	)
}
