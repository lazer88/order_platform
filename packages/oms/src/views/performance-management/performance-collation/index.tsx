import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Button, Dropdown, message, Space, Typography } from '@shared/deps/antd'
import { downloadFileFromStream, getDictInfo } from '@/utils/common'
import { useDebounceFn, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { DataType, State, formInputList, getColumns } from './const'
import TableRender, { TableRefProps } from '@/components/table-render'
import dayjs from '@shared/deps/dayjs'
import NumberRange from '@/components/form-render/widgets/number-range'
import { pageList, downloadExport } from '@/api/performance-management/performance-collation'
import { useBoolean } from '@/hooks'
import ActionModal from './components/action-modal'
import ResultModal, { IProps } from '@/components/result-modal'
import { STRUCTURE } from '@/utils/dict.handler'
import Style from './index.module.scss'
import Template from '@/components/template'

const dict = await getDictInfo(
	'finance_price_application_scene_type,finance_price_application_status,finance_price_application_contract_option,finance_performance_consolidation_contract_download_status,finance_performance_consolidation_record_view_status',
	false,
	STRUCTURE.OBJECT_MAP
)

interface StateModal {
	open: boolean
	ids?: number | React.Key[]
	actionName?: string
}

export default function Index() {
	const tableForm = useRef<TableRefProps>(null)
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<DataType[]>([])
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
				dataIndex: 'priceCode'
			},
			{
				title: '失败原因',
				dataIndex: 'failReason'
			}
		],
		title: '批量操作结果'
	})

	const transformParams = (params: any) => {
		const { applicationTime, engineeringContractTotalCost, bidTotalPrice, ...rest } = params

		const splitRange = (value: any, fromKey: string, toKey: string, formatter?: (val: any) => any) => {
			if (!Array.isArray(value)) return {}
			const [from, to] = value
			const format = formatter || ((v: any) => v)
			return {
				...(from !== undefined && from !== null && { [fromKey]: format(from) }),
				...(to !== undefined && to !== null && { [toKey]: format(to) })
			}
		}

		return {
			...rest,
			...splitRange(applicationTime, 'applicationTimeFrom', 'applicationTimeTo'),
			...splitRange(
				engineeringContractTotalCost,
				'engineeringContractTotalCostFrom',
				'engineeringContractTotalCostTo'
			),
			...splitRange(bidTotalPrice, 'bidTotalPriceFrom', 'bidTotalPriceTo')
		}
	}

	const onRequest = useMemoizedFn(async params => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const newParams = transformParams(params)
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
			if (state.total === 0) {
				message.error('暂无可导出数据')
				return
			}
			try {
				setExportLoading.on()
				const formData = tableForm.current?.getParams()
				const newParams = transformParams(formData)
				delete newParams.page
				delete newParams.size
				const param = {
					exportType: type,
					...(type == 1 ? { priceApplicationIdList: selectedRows?.map(item => item?.priceApplicationId) } : newParams)
				}
				downloadExport(param)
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
						setSelectedRows([])
						setExportLoading.off()
					})
			} catch (err) {
				console.log(err)
				message.error(`导出发生错误、请联系管理员`)
			}
		},
		{
			trailing: true,
			wait: 800
		}
	)

	const batchSetting = (text: string) => {
		if (selectedRowKeys?.length == 0) {
			message.error('请选择数据')
		} else {
			setStateModal({
				open: true,
				ids: selectedRowKeys,
				actionName: text
			})
		}
	}

	// 操作成功统一处理
	const successFunc = (action: string, showResult: any) => {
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
	const actions = () => {
		return [
			{
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/set-lookup`,
				children: (
					<Button type="primary" onClick={() => batchSetting('批量设置')}>
						批量设置查阅情况
					</Button>
				)
			},
			{
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/remarks`,
				children: (
					<Button type="primary" onClick={() => batchSetting('批量备注')}>
						批量备注
					</Button>
				)
			},
			{
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/download-contract`,
				children: (
					<Button type="primary" onClick={() => batchSetting('批量下载合同')}>
						批量下载合同信息
					</Button>
				)
			},
			{
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/export`,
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
	const dependencies = useMemo(() => {
		return (
			<Space>
				<Template open={!!selectedRowKeys?.length}>
					已选择 <Typography.Link>{selectedRowKeys?.length} </Typography.Link>项
				</Template>
			</Space>
		)
	}, [selectedRowKeys])
	return (
		<>
			<div style={{ height: '100%' }} className={Style.tableContainer}>
				<TableRender
					tableId="apply"
					ref={tableForm}
					query={{ properties: formInputList(dict), widgets: { NumberRange } }}
					actions={actions()}
					rowSelection={{
						columnWidth: 40,
						selectedRowKeys,
						type: 'checkbox',
						onChange: (selectedRowKeys: React.Key[], selectedRows) => {
							setSelectedRowKeys(selectedRowKeys)
							setSelectedRows(selectedRows)
						}
					}}
					rowClassName={record => {
						const downloadStatus = +record.contractDownloadStatus
						const viewStatus = +record.viewStatus
						// 灰色：已下载
						if (downloadStatus === 234) {
							return 'row-gray'
						}
						// 白色：未下载 且 已查阅
						if (downloadStatus === 235 && viewStatus === 236) {
							return 'row-white'
						}
						// 绿色：未下载 且 未查阅
						if (downloadStatus === 235 && viewStatus === 237) {
							return 'row-green'
						}
						return ''
					}}
					dependencies={dependencies}
					scroll={{ x: 2600 }}
					columns={getColumns(dict, tableForm)}
					rowKey={record => record.id}
					onRequest={onRequest}
				/>
			</div>

			{stateModal.open && (
				<ActionModal
					{...stateModal}
					dict={dict}
					onSuccess={(str: string, obj: object) => successFunc(str, obj)}
					onClose={() => setStateModal({ open: false })}
				/>
			)}
			{resultData.visible && (
				<ResultModal
					width={800}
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
