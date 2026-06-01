import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Button, Descriptions, Dropdown, message, Tabs } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { downloadFileFromStream, getBtnJurisdiction, getDictInfo } from '@/utils/common'
import { useDebounceFn, useMemoizedFn, useMount, useSetState } from '@shared/deps/ahooks'

import dayjs from '@shared/deps/dayjs'
import lodash from '@shared/deps/lodash'
import { useBoolean } from '@/hooks'
import Drawer from '@/components/drawer'
import TitleBar from '@/components/title-bar'
import {
	DataType,
	chooseSchema,
	formInputList,
	getColumns,
	getExportName,
	getMonthlyTabs,
	getStatusColor,
	schema
} from './const'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import ApproveTable from './components/approve-table'
import ChooseCommodity from './components/choose-commodity'
import { getCommodityList } from '@/api/finance/price-list'
import {
	pageList,
	comMonthlyDeltail,
	comMonthlyAdd,
	comMonthlyMoveOut,
	comMonthlyDeleted,
	exportMonthPlanModelChannel,
	batchMoveOut
} from '@/api/commodity-management/monthly-plan-commodity'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'

import MonthlyImport from './components/monthly-import'
import ResultModal from '@/components/result-modal'

const dict = await getDictInfo(
	'commodity_month_plan_model_status,commodity_month_plan_model_type,commodity_month_plan_model_approve_status,commodity_month_plan_model_log_action',
	false,
	void 0,
	false
)
export default function Index() {
	const { state } = useLocation()
	const [commodityActivePane, setCommodityActivePane] = useState('')
	const [showColumn, onShowColumn] = useBoolean(false)
	const [showTable, onShowTable] = useBoolean()
	const [showModal, onShowModal] = useBoolean()
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	const [drawerData, setDrawerData] = useState<any | null>(null)
	const formRef = useRef<FormInstance>(null)
	const tableForm = useRef<TableRefProps>(null)
	const [exportLoading, setExportLoading] = useSetState<Record<string, boolean>>({
		export: false,
		decrease: false
	})
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<DataType[]>([])
	const [importModal, setImportModal] = useSetState<{ showImportModal: boolean; type: 'decrease' | 'increase' | '' }>(
		{
			showImportModal: false,
			type: ''
		}
	)
	const [result, setResult] = useState<any>({ visible: false })
	const monthlyTabs = getMonthlyTabs(dict?.commodity_month_plan_model_type)

	const actionConf = (listType: string, activePane: string) => {
		return {
			view: {
				title: '查看',
				per: `/commodity-management/monthly-plan-commodity/${listType}/detail`,
				func: (id: number) => getDetail(id, activePane)
			},

			increase: {
				title: '添加',
				per: `/commodity-management/monthly-plan-commodity/${listType}/increase`,
				func: (id: number) => showConfirmModal(id, 'increase', activePane)
			},
			decrease: {
				title: '移出',
				per: `/commodity-management/monthly-plan-commodity/${listType}/decrease`,
				func: (id: number) => showConfirmModal(id, 'decrease', activePane)
			},
			delete: {
				title: '删除',
				per: `/commodity-management/monthly-plan-commodity/${listType}/delete`,
				func: (id: number) => showConfirmModal(id, 'delete', activePane)
			}
		}
	}
	const showConfirmModal = (id: React.Key, type: string, activePane: string) => {
		const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
			increase: {
				title: '添加确认',
				onCancel: () => onShowModal.off(),
				description: '添加月计划机型',
				content: <>添加后，即成为月计划机型</>,
				warningMsg: <>请确认，是否继续添加？</>,
				footer: [
					{
						key: 'back',
						onClick: () => onShowModal.off(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						showLoading: true,
						onClick: () => handleItem(id, 1, activePane),
						btnText: '添加'
					}
				]
			},
			decrease: {
				title: '移出确认',
				onCancel: () => onShowModal.off(),
				description: '移出月计划机型',
				content: <>移出后，即不是月计划机型</>,
				warningMsg: '请确认，是否继续移出？',
				footer: [
					{
						key: 'back',
						ghost: true,
						type: 'primary',
						onClick: () => onShowModal.off(),
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleItem(id, 2, activePane),
						btnText: '移出'
					}
				]
			},
			delete: {
				title: '删除确认',
				onCancel: () => onShowModal.off(),
				description: '商品删除',
				content: <>删除后，数据不可恢复。</>,
				warningMsg: '请确认，是否继续删除',
				footer: [
					{
						key: 'back',
						ghost: true,
						type: 'primary',
						onClick: () => onShowModal.off(),
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleItem(id, 3, activePane),
						btnText: '删除'
					}
				]
			}
		}
		setModalData(modalOption[type])
		onShowModal.on()
	}
	const handleItem = (id: React.Key, type: number, activePane: string) => {
		return new Promise<void>((resolve, reject) => {
		const typeConf: { [key: number]: { func: Function; successTxt: string; title: string } } = {
			1: {
				title: '添加',
				successTxt: '添加为月计划机型',
				func: comMonthlyAdd
			},
			2: {
				title: '移出',
				successTxt: '移出月计划机型',
				func: comMonthlyMoveOut
			},
			3: {
				title: '删除',
				successTxt: '删除',
				func: comMonthlyDeleted
			}
		}
		typeConf[type]
			.func({ id, type: activePane })
			.then((res: any) => {
				onShowModal.off()
				if (res.code == '00000') {
					message.success(`商品${typeConf[type].successTxt}成功`)
					onShowModal.off()
					tableForm.current?.tableInit()
					resolve()
				}
			})
			.catch((err: any) => {
				//  err.popupType 200  err.response.data.popupType 400
				// 400：没有商品授权 商品已不在月计划机型列表 此商品已被删除
				const popupType = err?.response?.data ? err.response.data.popupType : err.popupType
				const code = err?.response?.data ? err.response.data.code : err.code
				const msg = err?.response?.data ? err.response.data.msg : err.msg
				if (popupType == 2) {
					const msgObj: { [key: string]: { description: string; warninText: string } } = {
						G2873: {
							description: '商品已不在月计划机型列表',
							warninText: `${typeConf[type].title}失败`
						},
						G2874: {
							description: '没有商品权限',
							warninText: `${typeConf[type].title}失败`
						},
						G2875: {
							description: '商品已添加为月计划机型',
							warninText: `不可重复${typeConf[type].title}`
						},
						G2876: {
							description: '商品已不是月计划机型',
							warninText: `不可重复${typeConf[type].title}`
						},
						G2877: {
							description: msg,
							warninText: `${typeConf[type].title}失败`
						},
						G2878: {
							description: '此商品已删除',
							warninText: `不可重复${typeConf[type].title}`
						}
					}
					setModalData({
						title: `${typeConf[type].title}失败`,
						onCancel: () => onShowModal.off(),
						description: msgObj[code].description,
						warningMsg: `${msgObj[code].warninText}，请检查！`,
						footer: [
							{
								key: 'submit',
								type: 'primary',
								onClick: () => onShowModal.off(),
								btnText: '确定'
							}
						]
					})
					onShowModal.on()
				}
				reject(err)
			})
		})
	}
	const getDetail = (id: number, activePane: string) => {
		comMonthlyDeltail({ id, type: activePane })
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setDrawerData(data)
				}
			})
			.finally(() => {})
	}
	const onRequest = useMemoizedFn((key, values) => {
		setCommodityActivePane(key)
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const newParams = lodash.cloneDeep(values)
			if (newParams.createdTime) {
				newParams.updatedTimeFrom = dayjs(newParams.createdTime[0]).format('YYYY-MM-DD') + ' 00:00:00'
				newParams.updatedTimeTo = dayjs(newParams.createdTime[1]).format('YYYY-MM-DD') + ' 23:59:59'
				delete newParams.createdTime
			}
			if (newParams?.categoryIdList && newParams?.categoryIdList.length > 0) {
				newParams.categoryIdList = newParams.categoryIdList?.map((i: any) => {
					return i[i.length - 1]
				})
			}
			pageList({ ...newParams, type: key })
				.then(res => {
					resolve(res.data)
					// 展示对应审批状态及节点名称，不同状态文本颜色不同；若所有数据【审批状态】均没有值，则不展示此列
					let show = res.data?.records?.some((i: any) => i.approveStatus)
					show ? onShowColumn.on() : onShowColumn.off()
				})
				.catch(reject)
		})
	})
	const Content = () => {
		const obj = [
			{ label: '类目', value: drawerData?.categoryNamePath },
			{ label: '型号', value: drawerData?.model },
			{ label: '编码', value: drawerData?.code },
			{
				label: '状态',
				value: ''
			}
		]
		return (
			<Descriptions style={{ width: '80%', margin: 'auto' }}>
				{obj.map((i: any) => {
					return (
						<Descriptions.Item key={i.label} label={i.label} span={i.label == '类目' ? 4 : 2}>
							{i.label == '状态' ? (
								<span style={{ color: getStatusColor(+drawerData?.status), fontWeight: 'bold' }}>
									{drawerData?.status
										? dict?.commodity_month_plan_model_status?.find(
												(i: any) => i.value == drawerData?.status + ''
										  )?.label
										: ''}
								</span>
							) : (
								<span>{i.value}</span>
							)}
						</Descriptions.Item>
					)
				})}
			</Descriptions>
		)
	}
	const creatClose = (update?: boolean) => {
		update ? tableForm.current?.tableInit() : ''
		onShowTable.off()
	}
	const { run: onExport } = useDebounceFn(
		(activePane, exportType) => {
			try {
				setExportLoading({ export: true })
				const { getParams } = tableForm.current ?? {}
				const { createdTime, categoryIdList, page, size, ...rest } = getParams?.() || {}
				const [timeStart, timeEnd] = createdTime ?? []
				const params = {
					...rest,
					updatedTimeFrom: timeStart ? dayjs(timeStart).format('YYYY-MM-DD') + ' 00:00:00' : void 0,
					updatedTimeTo: timeEnd ? dayjs(timeEnd).format('YYYY-MM-DD') + ' 23:59:59' : void 0,
					categoryIdList: categoryIdList?.map((i: any) => i[i.length - 1])
				}
				const param = {
					type: activePane,
					exportType,
					...(exportType == 1 ? { idList: selectedRowKeys } : params)
				}
				exportMonthPlanModelChannel(param)
					.then(res => {
						downloadFileFromStream(
							res.data,
							`月计划机型-${getExportName(monthlyTabs, activePane)}-导出-${
								exportType == 1 ? '已选择' : '全部'
							}-${dayjs().format('YYYY-MM-DD-HHmm')}.xlsx`
						)
						setTimeout(() => {
							setExportLoading({ export: false })
						}, 1500)
					})
					.finally(() => {
						setExportLoading({ export: false })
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
	const batchDecrease = () => {
		setModalData({
			title: '移出确认',
			onCancel: () => onShowModal.off(),
			description: `批量移出${selectedRowKeys?.length}条月计划机型`,
			warningMsg: '请确认，是否继续移出？',
			footer: [
				{
					key: 'back',
					ghost: true,
					type: 'primary',
					onClick: () => onShowModal.off(),
					btnText: '取消'
				},
				{
					key: 'submit',
					ghost: true,
					danger: true,
					type: 'primary',
					onClick: () => handelDecrease(),
					btnText: '移出'
				}
			]
		})
		onShowModal.on()
	}
	const handelDecrease = () => {
		onShowModal.off()
		const params = {
			type: commodityActivePane,
			monthPlanModelList: selectedRows?.map(i => ({
				id: i.id,
				model: i.model,
				code: i.code,
				categoryNamePath: i.categoryNamePath
			}))
		}
		setExportLoading({ decrease: true })
		batchMoveOut(params)
			.then(({ data }) => {
				if (data.failNum > 0) {
					setResult({
						visible: true,
						failList: data.failCommodityList,
						failureCount: data.failNum,
						successCount: data.successNum,
						onOk: () => {
							setResult({ visible: false })
							tableForm.current?.tableInit()
						}
					})
				} else {
					message.success('移出月计划机型成功')
					tableForm.current?.tableInit()
				}
			})
			.finally(() => {
				setExportLoading({ decrease: false })
			})
	}
	const actions = (key: string, activePane: string) => {
		return [
			{
				src: `${stripAdminPath(location.pathname)}/${key}/create`,
				type: 'primary',
				onClick: () => onShowTable.on(),
				icon: <PlusOutlined />,
				children: '新增'
			},
			{
				src: `${stripAdminPath(location.pathname)}/${key}/import-increase`,
				type: 'primary',
				onClick: () => setImportModal({ showImportModal: true, type: 'increase' }),
				children: '导入添加'
			},
			{
				src: `${stripAdminPath(location.pathname)}/${key}/import-decrease`,
				type: 'primary',
				onClick: () => setImportModal({ showImportModal: true, type: 'decrease' }),
				children: '导入移出'
			},
			{
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/${key}/export`,
				children: (
					<Dropdown
						menu={{
							items: [
								{
									label: '已选择',
									key: '1',
									onClick: () =>
										selectedRowKeys.length == 0
											? message.error('请选择需导出数据')
											: !exportLoading.export && onExport(activePane, 1)
								},
								{
									label: '全部',
									key: '2',
									onClick: () => {
										;(tableForm.current?.total ?? 0) == 0
											? message.error('没有可导出数据')
											: !exportLoading.export && onExport(activePane, 2)
									}
								}
							]
						}}
					>
						<Button type="primary" loading={exportLoading.export ?? false}>
							导出
						</Button>
					</Dropdown>
				)
			},
			{
				src: `${stripAdminPath(location.pathname)}/${key}/batch-decrease`,
				type: 'primary',
				loading: exportLoading.decrease,
				onClick: () =>
					selectedRowKeys.length == 0
						? message.error('请选择批量移出数据')
						: !exportLoading.decrease && batchDecrease(),
				children: '批量移出'
			}
		]
	}
	const tabs: Partial<TabsProps> = useMemo(() => {
		const getBtnJurisdictionTabs = monthlyTabs.filter(o =>
			getBtnJurisdiction(`/commodity-management/monthly-plan-commodity/${o.key}`)
		)
		return {
			items: getBtnJurisdictionTabs.map(item => {
				return {
					...item,
					ref: tableForm,
					query: {
						properties: formInputList(dict)
					},
					actions: actions(item.key, item.activePane),
					columns: getColumns(dict, actionConf(item.key, item.activePane), showColumn),
					onRequest: values => onRequest(item.activePane, values),
					rowSelection:
						getBtnJurisdiction(`${stripAdminPath(location.pathname)}/${item.key}/export`) ||
						getBtnJurisdiction(`${stripAdminPath(location.pathname)}/${item.key}/batch-decrease`)
							? {
									type: 'checkbox',
									selectedRowKeys,
									onChange: (selectedRowKeys: React.Key[], selectedRows: DataType[]) => {
										setSelectedRowKeys(selectedRowKeys)
										setSelectedRows(selectedRows)
									}
							  }
							: undefined,
					onQueryChange: () => {
						setSelectedRowKeys([])
						setSelectedRows([])
					}
				}
			})
		}
	}, [location.pathname, state, selectedRowKeys, exportLoading])
	return (
		<>
			<TableRender tabs={tabs} />
			{showTable && (
				<ChooseCommodity
					title="新增月计划机型"
					type="checkbox"
					activePane={commodityActivePane}
					visible={showTable}
					headerSchema={chooseSchema()}
					getData={getCommodityList}
					onClose={creatClose}
				/>
			)}
			{showModal && <CompConfirmModal visible={showModal} {...modalData} />}
			{drawerData && (
				<Drawer
					width={670}
					title="查看"
					open={!!drawerData}
					closable={true}
					okButtonProps={{ show: false }}
					closeButtonProps={{ type: 'primary', value: '关闭', onClick: () => setDrawerData(null) }}
					onClose={() => {
						setDrawerData(null)
					}}
				>
					<FormRender
						ref={formRef}
						colon={false}
						schema={schema(dict, drawerData?.logVOList)}
						widgets={{ TitleBar, Content, ApproveTable }}
					/>
				</Drawer>
			)}
			{importModal.showImportModal && (
				<MonthlyImport
					{...importModal}
					handleClose={() => tableForm.current?.tableInit()}
					onClose={() => setImportModal({ showImportModal: false, type: '' })}
				></MonthlyImport>
			)}
			{result.visible && (
				<ResultModal
					title={'批量操作结果'}
					{...result}
					tableColumns={[
						{
							title: '序号',
							dataIndex: 'index',
							render: (_: any, record: any, index: number) => index + 1
						},
						{ title: '类目', dataIndex: 'categoryNamePath' },
						{ title: '商品型号', dataIndex: 'model' },
						{ title: '商品编码', dataIndex: 'code' },
						{ title: '失败原因', dataIndex: 'failReason' }
					]}
				/>
			)}
		</>
	)
}
