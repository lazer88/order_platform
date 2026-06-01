import useLocation from '@/hooks/use-location'
import { Button, ColumnsType, Dropdown, Form, Space, Table, Typography, message } from '@shared/deps/antd'
import { createContext, useCallback, useEffect, useRef, useState } from '@shared/deps/react'
import {
	ModalTypeEnum,
	lodashToFixed,
	getTabColumns,
	getTabSummary,
	getMenuBtnList,
	menuBtnType,
	menuBtnFillType,
	getAdjustRowPrice,
	visibleFieldTags,
} from './const'
import { exportFlie, getSubmitFilter, priceListFormHead } from '@shared/src/views/price-apply/config'
import { useMemoizedFn, useRequest, useSetState } from '@shared/deps/ahooks'

import OperateModal from './operate-modal'
import _, { isNumber } from '@shared/deps/lodash'
import HeadForm from '@/components/header-form'
import { Item, ModalData, TabColumnsType, excelRoundType, props } from './interface'
import { getPriceListDisable, getPriceListDisableContract, getPriceListEnable, getPriceListEnableContract } from '@/api/finance/price-apply'
// import CheckDrawer from '@/views/consult/consult-order/futures/approval'
import CheckDrawer from '@shared/src/views/consult/consult-order/futures/approval'
import { MyDrawerProps } from '@/views/consult/consult-order/futures'
import { getBtnJurisdiction } from '@/utils/common'
import ResultModal, { IProps } from '@/components/result-modal'
import TableConfig from '@/components/table-config'
import UploadApproval from './upload-approval'
import ColumnRender from './column-render'
import { FilterProps } from '@shared/src/views/price-apply/interface'
import UsedQtys from '@shared/src/views/price-apply/used-qtys'
import Style from '../style.module.scss'
import TableScroll from './table-scroll'
import { importType } from './upload-approval/upload-modal/interface'
import UploadModal from './upload-approval/upload-modal'
import Template from '@/components/template'

const TableScrollContext = createContext<Partial<any>>({})
export { TableScrollContext }

export default (props: props) => {
	const {
		rowSelect,
		status,
		setRowSelect,
		dict,
		form,
		todoTask,
		querySelect,
		setQuerySelect,
		detail,
		updatePriceList,
		loading
	} = props
	const { state, pathname } = useLocation()
	const disableFn = state?.tabKey === 'contract' ? getPriceListDisableContract : getPriceListDisable
	const enableFn = state?.tabKey === 'contract' ? getPriceListEnableContract : getPriceListEnable

	const HistoryId = state?.businessKey ?? state?.id ?? 0
	const { menuBtnList, menuBtnFillList } = getMenuBtnList(
		detail?.sceneType,
		todoTask ?? {},
		detail?.nature ?? 0,
		state?.type ?? ''
	)

	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1200
	})
	const headFormRef = useRef<any>(null)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [modalData, setModalData] = useSetState<ModalData>({
		visible: false,
		operateType: '',
		commodityId: 0,
		loading: false,
		failData: {
			title: '编辑保存失败',
			msg: '此价格申请单已不存在',
			warningMsg: '保存失败，请检查！',
			table: undefined
		}
	})
	const grossMarginTitle: Record<string, { [key: string]: string }> = {
		totalPrice: { label: '申请', value: 'to_grossMarginPrice' },
		totalExecutorUnitPrice: { label: '执行方', value: 'to_grossMarginExecutorUnitPrice' },
		totalAdjustPrice: { label: '调整后', value: 'to_grossMarginAdjustPrice' },
		totalApproved: { label: '批复', value: 'to_grossMarginApproved' }
	}
	const [formValuesChangeAll, setFormValuesChangeAll] = useState<Record<string, Item>>({})

	const [uploadModalState, setUploadModalState] = useSetState<{ visible: boolean, type: importType }>({
		visible: false,
		type: '', // 导入类型
	})
	const getSummaryVal = async () => {
		const list = rowSelect?.map((i) => {
			if (formValuesChangeAll[i.key]) {
				if (formValuesChangeAll[i.key].purchasePrice) {
					return {
						...i,
						...formValuesChangeAll[i.key],
						estimatePurchasePrice: formValuesChangeAll[i.key].purchasePrice,
						formalPurchasePrice: formValuesChangeAll[i.key].purchasePrice
					}
				} else {
					return {
						...i,
						...formValuesChangeAll[i.key],
					}
				}
			} else {
				return i
			}
		})
		setFormValuesChangeAll({})
		setRowSelect(list)
	}
	const { runAsync } = useRequest(getSummaryVal, {
		debounceWait: 500,
		manual: true
	})

	const columnsMerge = useCallback(() => {
		const param = {
			state,
			dict,
			detail,
			todoTask,
			rowSelect,
			toNavigate,
			changeStatus,
			changeValues,
			inputOnBlur,
		}
		const columns = getTabColumns(param)?.map((item: any) => {
			const { editTable, dataIndex, ...restProps } = item
			if (editTable) {
				return {
					...restProps,
					editTable,
					dataIndex,
					onCell: (record: Partial<any>, index: number) => {
						return {
							index,
							dataIndex,
							editTable,
							record,
							state,
							dict,
							detail,
							todoTask,
						}
					}
				}
			}
			return item
		})

		return columns ?? []
	}, [detail, todoTask, dict, status])

	const [purchaseExportLoading, setPurchaseExportLoading] = useState(false)

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: Item[]) => {
			setSelectedRowKey(selectedRowKeys)
			onSelect?.(selectedRowKeys)
		}
	}
	// 审批-弹窗-调整
	const getModal = useMemoizedFn((num: number, title: string, type: string) => {
		setModalData({
			num,
			visible: true,
			operateType: ModalTypeEnum.NEW_BATCH_DEL,
			failData: {
				title
			},
			type
		})
	})
	// 批量调整
	const batchDel = useMemoizedFn((val: excelRoundType, title: string, type: string) => {
		setModalData({ loading: true })
		const rowList: Item[] = []
		const formRowList: Record<string, Item> = {}
		const errorList: Item[] = []
		rowSelect?.map((i: Item) => {
			if (selectedRowKey.includes(i.key)) {
				if (type === 'default-standard' && !i.standardPrice) {
					errorList.push({ ...i, failReason: '商品没有基准价' })
					rowList.push(i)
					formRowList[i.key] = i
				} else {
					const list = getAdjustRowPrice(i, type, val, detail?.nature, title)
					rowList.push(list)
					formRowList[i.key] = list
				}
			} else {
				rowList.push(i)
				formRowList[i.key] = i
			}
		})
		if (querySelect.showQuery) {
			setQuerySelect({
				showQuery: true,
				rowList: querySelect.rowList?.map((i: Item) => {
					if (selectedRowKey.includes(i.key)) {
						const list = getAdjustRowPrice(i, type, val, detail?.nature, title)
						return list
					} else return i
				})
			})
		}
		form?.setFieldsValue(formRowList)
		setRowSelect(_.cloneDeep(rowList))
		if (errorList.length > 0) {
			setResultData({
				...resultData,
				visible: true,
				successCount: selectedRowKey?.length - errorList.length,
				failureCount: errorList.length,
				failList: errorList
			})
		}
		setModalData({ visible: false, operateType: '', loading: false })
	})

	const changeValues = useMemoizedFn((name: string, values: string, records: any, other: Record<string, string>) => {
		setRowSelect(
			rowSelect?.map((i: any) => {
				if (i.key === records.key) {
					return {
						...i,
						...other,
						[name]: values
					}
				} else return i
			})
		)
		if (querySelect.showQuery) {
			setQuerySelect({
				showQuery: true,
				rowList: querySelect.rowList?.map((i: any) => {
					if (i.key === records.key) {
						return {
							...i,
							...other,
							[name]: values
						}
					} else return i
				})
			})
		}
	})

	const inputOnBlur = useMemoizedFn((name: string, i: any, records: any, other: Record<string, string>) => {
		form?.validateFields([[records.key, name]]).then(() => {
			if (i.target.value.length && i.target.value > 0) {
				let values = lodashToFixed(i.target.value)
				const list: any = []
				const lists: any = {}
				rowSelect?.map(i => {
					if (i.key === records.key) {
						let item = {
							...i,
							...other,
							[name]: values
						}
						lists[i.key] = item
						list.push(item)
					} else {
						lists[i.key] = i
						list.push(i)
					}
				})
				form?.setFieldsValue(lists)
				setRowSelect(list)
			}
		})
	})

	const changeStatus = useMemoizedFn((val: boolean, record: any) => {
		if (val) {
			enableFn(record.id)
				.then(() => {
					message.success('启用商品成功')
					updatePriceList?.()
				})
				.catch(err => {
					if (err.response?.data?.popupType == 2 || err.popupType == 2) {
						setModalData({
							visible: true,
							operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
							failData: {
								title: '启用商品',
								msg: err.response?.data?.msg || err?.msg
							}
						})
					}
				})
		} else {
			disableFn(record.id)
				.then(() => {
					message.success('禁用商品成功')
					updatePriceList?.()
				})
				.catch(err => {
					if (err.response?.data?.popupType == 2 || err.popupType == 2) {
						setModalData({
							visible: true,
							operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
							failData: {
								title: '禁用商品',
								msg: err.response?.data?.msg || err?.msg
							}
						})
					}
				})
		}
	})
	const toNavigate = useMemoizedFn((val: { id: number, code: string }) => {
		if (getBtnJurisdiction('/consult/erlei-order/see')) {
			setDrawerConfig({
				open: true,
				type: 1,
				state: {
					id: val.id,
					showType: 'see',
					consultType: 7,
					showApproveRecord: false,
				},
				statusActionList: ['查看']
			})
			// })
		} else {
			message.error('没有查看权限，无法查看！')
		}
	})
	const onClose = useMemoizedFn(() => {
		setModalData({ visible: false, operateType: '' })
	})
	const onSelect = useMemoizedFn((key: React.Key[]) => {
		setSelectedRowKey(key)
	})
	const [delId, setDelId] = useState<React.Key[]>([])
	const delSelect = useMemoizedFn(() => {
		const lista: any = {}
		let list = rowSelect?.filter((i: { key: string }) => {
			lista[i.key] = delId.includes(i.key)
				? { ...i, applicationUnitPrice: undefined, applicationQuantity: undefined }
				: i
			return !delId.includes(i.key)
		})
		form?.setFieldsValue(lista)
		setRowSelect(_.cloneDeep(list))
		if (querySelect.rowList.length) {
			let lists = querySelect.rowList?.filter((i: { key: string }) => !delId.includes(i.key))
			setQuerySelect({ showQuery: true, rowList: lists })
		}
		setSelectedRowKey(selectedRowKey.filter(i => !delId.includes(i)))
		setDelId([])
		onClose()
	})

	// 查询
	const submit = useMemoizedFn((e: FilterProps['params']) => {
		setSelectedRowKey([])
		getSubmitFilter({ item: rowSelect, params: e, nature: detail?.nature }).then((res) => {
			setQuerySelect({ ...res, params: e })
		})
	})

	const resetParams = useMemoizedFn(() => {
		setSelectedRowKey([])
		headFormRef.current?.current.resetFields()
		setQuerySelect({ showQuery: false, rowList: [] })
	})

	const [resultData, setResultData] = useState<Omit<IProps, 'onOk'>>({
		visible: false,
		single: true,
		tableColumns: [
			{
				title: '商品型号',
				dataIndex: 'commodityModel',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '商品编号',
				dataIndex: 'commodityCode',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '生产用编码',
				dataIndex: 'productionCode',
				render: (text: string) => (text ? text : '--')
			},
			{
				title: '失败原因',
				dataIndex: 'failReason',
				render: (text: string) => (text ? text : '--')
			}
		],
		title: '批量操作结果'
	})

	useEffect(() => { }, [rowSelect, todoTask])

	useEffect(() => {
		if (querySelect.reset) {
			resetParams()
		}
	}, [querySelect.reset])
	const getTableScroll = useMemoizedFn(() => {
		let widths = getTabColumns({
			state,
			changeValues,
			inputOnBlur,
			dict,
			detail,
			todoTask,
			rowSelect,
			getWidth: true
		})
		return { x: widths > 0 ? widths : 2050, y: 500 }
	})

	const uploadApprovalChange = (val: { id: number, purchasePrice: number }[]) => {
		const formObject: Record<number, Record<string, number>> = {}
		const idList: number[] = []
		val?.map((e) => {
			formObject[e.id] = { purchasePrice: e.purchasePrice }
			idList.push(e.id)
		})
		setRowSelect(
			rowSelect?.map((i: any) => {
				if (idList.includes(i.key)) {
					return {
						...i,
						purchasePrice: formObject[i.key].purchasePrice,
						formalPurchasePrice: formObject[i.key].purchasePrice,
					}
				} else return i
			})
		)
		form?.setFieldsValue(formObject)
	}
	return (
		<>
			<div className={Style['headForm-schema']}>
				<HeadForm
					key={detail?.status || 0}
					schema={priceListFormHead([70, 33, 68, 39].includes(detail.status ?? 0) && ['lookEstimatedPrice', 'officialPrice', 'look'].includes(state?.type) ? 2 : 0)}
					submit={(e: { [key: string]: string }) => {
						submit(e)
					}}
					reset={() => resetParams()}
					ref={headFormRef}
					hasDivider={pathname?.includes('look')}
					colon={false}
					widgets={{ UsedQtys }}
				></HeadForm>
			</div>
			{['ASapprove', 'approve', 'estimatedPrice', 'editEstimatedPrice'].includes(state?.type) && rowSelect?.length > 0 ? (
				<div className="price_dropdown_menu" style={{ display: 'flex', justifyContent: 'space-between' }}>
					<Space size={16} style={{ marginBottom: '16px' }}>
						{['approve'].includes(state?.type) &&
							detail?.nature === 1 &&
							todoTask?.editableFieldTags?.includes('adjustPrice') ? (
							<Dropdown
								arrow
								trigger={['hover']}
								placement={'bottom'}
								menu={{
									items: menuBtnList,
									onClick: v => {
										if (selectedRowKey?.length > 0) {
											getModal(
												selectedRowKey.length,
												'调价',
												Object.keys(menuBtnType)[Number(v.key) - 1]
											)
										} else {
											message.error('请选择商品数据')
										}
									}
								}}
							>
								<Button type="primary">批量调价</Button>
							</Dropdown>
						) : null}
						{(['ASapprove'].includes(state?.type) &&
							todoTask?.editableFieldTags?.includes('estimatedUnitPrice')) ||
							['estimatedPrice', 'editEstimatedPrice'].includes(state?.type) ||
							(['approve'].includes(state?.type) &&
								detail?.nature === 2 &&
								todoTask?.editableFieldTags?.includes('estimatedUnitPrice')) ? (
							<Dropdown
								arrow
								trigger={['hover']}
								placement={'bottom'}
								menu={{
									items: menuBtnList,
									onClick: v => {
										if (selectedRowKey?.length > 0) {
											getModal(
												selectedRowKey.length,
												'预估',
												Object.keys(menuBtnType)[Number(v.key) - 1]
											)
										} else {
											message.error('请选择商品数据')
										}
									}
								}}
							>
								<Button type="primary">批量预估</Button>
							</Dropdown>
						) : null}
						{['approve'].includes(state?.type) &&
							detail?.nature === 1 &&
							(todoTask?.editableFieldTags?.includes('declarationType') ||
								todoTask?.editableFieldTags?.includes('resourceCategory')) ? (
							<Dropdown
								arrow
								trigger={['hover']}
								placement={'bottom'}
								menu={{
									items: menuBtnFillList,
									onClick: v => {
										if (selectedRowKey?.length > 0) {
											getModal(
												selectedRowKey.length,
												'填写',
												Object.keys(menuBtnFillType)[Number(v.key) - 1]
											)
										} else {
											message.error('请选择商品数据')
										}
									}
								}}
							>
								<Button type="primary">批量填写</Button>
							</Dropdown>
						) : null}
						{['approve'].includes(state?.type) && detail?.sceneType === 5 && todoTask?.visibleFieldTags?.includes('purchasePrice')
							? <Button type="primary"
								loading={purchaseExportLoading}
								disabled={rowSelect.length > 0 ? false : true}
								onClick={() => {
									setPurchaseExportLoading(true)
									exportFlie(rowSelect, todoTask ?? {}, dict, detail).then(() => {
										setTimeout(() => {
											setPurchaseExportLoading(false)
										}, 1500);
									})
								}}
							>导出采购价</Button>
							: null
						}
						{
							['approve'].includes(state?.type) && detail?.sceneType === 5 && todoTask?.editableFieldTags?.includes('purchasePrice') &&
							<Button
								type="primary"
								onClick={() => {
									setUploadModalState({
										visible: true,
										type: 'approval',
									})
								}}
							>
								导入采购价
							</Button>
						}
					</Space>
					<div style={{ marginLeft: 'auto', color: '#666666' }}>
						{selectedRowKey.length > 0 && (
							<Template open={!!selectedRowKey.length}>
								已选择 <Typography.Link style={{ fontWeight: 'bold' }}>{selectedRowKey.length} </Typography.Link>项
							</Template>
						)}
					</div>
				</div>
			) : null}
			<Form
				form={form}
				onValuesChange={(changedValues, allValues) => {
					setFormValuesChangeAll({
						...formValuesChangeAll,
						...allValues
					})
					runAsync()
				}}
			>
				<TableConfig
					id='price_apply_tableConfig'
					columns={columnsMerge()}
					virtual={rowSelect.length > 20}
					dataSource={querySelect.showQuery ? querySelect.rowList : rowSelect}
					rowKey="key"
					rowSelection={
						// 调整单价 || 预估价
						(['approve'].includes(state?.type) &&
							todoTask?.taskId &&
							// 正式单-调整单价/申报类型/资源品类
							((detail?.nature === 1 &&
								(todoTask?.editableFieldTags?.includes('adjustPrice') ||
									todoTask?.editableFieldTags?.includes('declarationType') ||
									todoTask?.editableFieldTags?.includes('resourceCategory'))) ||
								// 预估单-默认
								detail?.nature === 2)) ||
							['estimatedPrice', 'editEstimatedPrice'].includes(state?.type) ||
							(['ASapprove'].includes(state?.type) &&
								todoTask?.editableFieldTags?.includes('estimatedUnitPrice'))
							? rowSelection
							: undefined
					}
					pagination={false}
					style={{ marginBottom: '10px' }}
					loading={loading}
					scroll={getTableScroll()}
					className="approve_price_calss"
					tableId={`${state?.type ?? ''}-${detail?.sceneType ?? ''}`}
					components={{
						body: {
							cell: ColumnRender
						}
					}}
					summary={(currentData, columns) => {
						const keyList: {
							align?: 'right' | undefined
							val: string
							index?: string
							title: string
							span: number
						}[] = []
						let showExecutorUnitPrice = false // 执行方单价
						columns?.map((i: any, index: number) => {
							const rowTwoSpan = [
								'totalPrice',
								'totalExecutorUnitPrice',
								'totalAdjustPrice',
								'totalApproved'
							].includes(i.dataIndex)
								? 2
								: [
									'applicationQuantity',
									'executorUnitPrice',
									'adjustPrice',
									'approvedUnitPrice'
								].includes(i.dataIndex)
									? 0
									: 1
							keyList.push({
								...i,
								val: i.total ? i.dataIndex : '',
								span: rowTwoSpan
							})
							if (i.dataIndex === 'executorUnitPrice') {
								showExecutorUnitPrice = true
							}
						})
						if (
							(['approve'].includes(state?.type) &&
								todoTask?.taskId &&
								// 正式单-调整单价/申报类型/资源品类
								((detail?.nature === 1 &&
									(todoTask?.editableFieldTags?.includes('adjustPrice') ||
										todoTask?.editableFieldTags?.includes('declarationType') ||
										todoTask?.editableFieldTags?.includes('resourceCategory'))) ||
									// 预估单-默认
									detail?.nature === 2)) ||
							['estimatedPrice', 'editEstimatedPrice'].includes(state?.type) ||
							(['ASapprove'].includes(state?.type) &&
								todoTask?.editableFieldTags?.includes('estimatedUnitPrice'))
						) {
							// 选择框位置
							keyList.splice(1, 0, { index: '1-1', val: '', title: '', span: 1 })
						}
						// 获取合计数据
						const total: Record<string, any> = getTabSummary(
							rowSelect,
							querySelect,
							detail,
							showExecutorUnitPrice,
							state,
							todoTask
						)
						// 毛利率相关-配置权限
						const objectTotal: Record<string, boolean | undefined> = {
							totalPrice:
								visibleFieldTags(todoTask, 'applicationUnitPrice') &&
								visibleFieldTags(todoTask, 'executorUnitPrice') &&
								visibleFieldTags(todoTask, 'contractUnitPrice'),
							totalExecutorUnitPrice:
								visibleFieldTags(todoTask, 'executorUnitPrice') &&
								visibleFieldTags(todoTask, 'contractUnitPrice'),
							totalAdjustPrice:
								visibleFieldTags(todoTask, 'adjustPrice') &&
								visibleFieldTags(todoTask, 'executorUnitPrice') &&
								visibleFieldTags(todoTask, 'contractUnitPrice'),
							totalApproved:
								visibleFieldTags(todoTask, 'approvedUnitPrice') &&
								visibleFieldTags(todoTask, 'executorUnitPrice') &&
								visibleFieldTags(todoTask, 'contractUnitPrice')
						}
						return (
							<Table.Summary fixed>
								<Table.Summary.Row>
									{keyList.map((is: { align?: 'right' | undefined; val: string }, indexs: number) => {
										const val =
											indexs === 0 ? (
												<div style={{ minWidth: '28px' }}>合计</div>
											) : !is.val ? (
												''
											) : isNumber(total[`to_${is.val}`]) ? (
												total[`to_${is.val}`] > 0 ? (
													lodashToFixed(total[`to_${is.val}`])
												) : (
													'--'
												)
											) : (
												total[`to_${is.val}`]
											)
										const color = [
											'adjustDifferenceApplicationUnitPrice',
											'estimatedDifferenceApplicationUnitPrice',
											'totalAdjustPriceAndPrice',
											'totalFixedUnitPriceAndPrice'
										].includes(is.val)
											? val === '--'
												? '#000000'
												: Number(val) > 0
													? '#45AF2E'
													: '#F03C3C'
											: '#000000'
										const colSpan = indexs === 0 ? 2 : indexs === 1 ? 0 : 1
										const marginRight = indexs == keyList.length - 1 ? 32 : 0
										return (
											<Table.Summary.Cell
												key={indexs}
												index={indexs}
												className={
													detail?.nature === 1 &&
														detail?.sceneType === 2 &&
														['approve'].includes(state?.type)
														? 'no_summary_bottom'
														: ''
												}
												colSpan={colSpan}
											>
												<div
													style={
														is.align && is.val
															? { textAlign: is.align, color, marginRight }
															: { color, marginRight }
													}
												>
													{val}
												</div>
											</Table.Summary.Cell>
										)
									})}
								</Table.Summary.Row>
								{detail?.nature === 1 &&
									detail?.sceneType === 2 &&
									['approve'].includes(state?.type) && (
										<Table.Summary.Row>
											{keyList.map(
												(
													is: { val: string; span: number; dataIndex?: string },
													indexs: number
												) => {
													const marginRight = indexs == keyList.length - 1 ? 8 : 0
													return (
														<Table.Summary.Cell
															key={indexs}
															index={indexs}
															colSpan={is.span}
														>
															<div style={{ textAlign: 'end', color: '#9d9d9d' }}>
																{[
																	'totalPrice',
																	'totalExecutorUnitPrice',
																	'totalAdjustPrice',
																	'totalApproved'
																].includes(is.dataIndex ?? '') &&
																	objectTotal?.[is.dataIndex ?? ''] ? (
																	<span>
																		<span>
																			{
																				grossMarginTitle[is.dataIndex ?? '']
																					?.label
																			}
																			毛利率：
																		</span>
																		<span style={{ color: '#333333', marginRight }}>
																			{total[
																				grossMarginTitle[is.dataIndex ?? '']
																					?.value
																			] !== 'false'
																				? `${total[
																				grossMarginTitle[
																					is.dataIndex ?? ''
																				]?.value
																				]
																				}%`
																				: '--'}
																		</span>
																	</span>
																) : (
																	''
																)}
															</div>
														</Table.Summary.Cell>
													)
												}
											)}
										</Table.Summary.Row>
									)}
							</Table.Summary>
						)
					}}
				/>
			</Form>
			{/* <TableScrollContext.Provider value={{ rowSelect, todoTask, state, detail, querySelect }}>
				{
					loading ? <TableScroll /> : <></>
				}
				<TableScroll />
			</TableScrollContext.Provider> */}
			<OperateModal {...modalData} delSelect={delSelect} onClose={onClose} batchDel={batchDel} />
			{/* 咨询单详情弹窗 */}
			{drawerConfig.open &&
				<CheckDrawer
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					getPageList={() => { }}
				></CheckDrawer>
			}
			<ResultModal
				{...resultData}
				onOk={() => {
					setResultData({ ...resultData, visible: false })
				}}
			/>
			<UploadModal
				visible={uploadModalState.visible}
				type={uploadModalState.type}
				importConfig={{
					priceId: HistoryId,
					change: uploadApprovalChange
				}}
				onClose={() => {
					setUploadModalState({ visible: false })
				}}
			/>

		</>
	)
}
