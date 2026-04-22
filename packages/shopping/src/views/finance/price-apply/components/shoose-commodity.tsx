import { Button, Divider, Dropdown, Form, FormInstance, Space, Table, message } from '@shared/deps/antd'
import { useCallback, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import {
	ModalTypeEnum,
	lodashToFixed,
	getMenuBtnList,
	menuBtnType,
	getAdjustRowPrice,
	menuBtnFillType,
	getTabColumns,
	getSummary,
} from './const'
import { exportFlie, getSubmitFilter, priceListFormHead, tabColumnsResultToShoose } from '@shared/src/views/price-apply/config'
import { useBoolean, useMemoizedFn, useRequest, useSetState } from '@shared/deps/ahooks'
import { useLocation } from 'react-router-dom'
import OperateModal from './operate-modal'
import _, { isNumber } from '@shared/deps/lodash'
import HeadForm from '@/components/header-form'
import { excelRoundType, ModalData, PAItem } from './interface'
import CheckDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/check-drawer'
import { IConsultFobListItem } from '@/interface/consult-order'
import { todoTaskType } from '@/views/approval/finance-price-application/view/interface'
import PriceUploadModal from './price-upload-modal'
import TableConfig from '@/components/table-config'
import ColumnRender from './column-render'
import UploadApproval from './upload-approval'
import UsedQtys from '../../../../../../../shared/src/views/price-apply/used-qtys'
import { FilterProps } from '@shared/src/views/price-apply/interface'

type props = {
	dict?: any
	setChooseVisible?: Function
	productType?: string
	rowSelect: PAItem[]
	setRowSelect: Function
	status?: number
	form?: FormInstance
	querySelect: { showQuery: boolean; rowList: PAItem[]; reset?: boolean; params?: Record<string, string> }
	setQuerySelect: Function
	sceneType?: number // 新增/编辑/导入 时传入
	setSelectModal?: Function
	setOrderCommodityModal?: Function
	detail?: any
	todoTask?: todoTaskType
	outletsList?: number[]
	projectDetailState?: any
	updateTableRow?: string // 更新
	cachesData?: any
}

export default (props: props) => {
	const {
		setChooseVisible,
		rowSelect,
		status,
		setRowSelect,
		dict,
		form,
		productType,
		querySelect,
		setQuerySelect,
		sceneType,
		setSelectModal,
		setOrderCommodityModal,
		detail,
		todoTask,
		outletsList,
		projectDetailState,
		updateTableRow,
		cachesData
	} = props
	const { state , pathname} = useLocation()
	const HistoryId = state?.businessKey ?? state?.id ?? 0
	const headFormRef = useRef<any>(null)
	const [loading, setLoading] = useState(false)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [modalData, setModalData] = useSetState<ModalData>({
		visible: false,
		operateType: '',
		commodityId: 0,
		loading: false,
		type: '',
		failData: {
			title: '编辑保存失败',
			msg: '此价格申请单已不存在',
			warningMsg: '保存失败，请检查！'
		}
	})
	const [formValuesChangeAll, setFormValuesChangeAll] = useState<Record<string, PAItem>>({})
	const [checkState, setCheckState] = useSetState<{
		open: boolean
		data: Pick<IConsultFobListItem, 'id' | 'consultType'> | undefined
	}>({
		open: false,
		data: undefined
	})
	const { menuBtnList, menuBtnFillList } = getMenuBtnList(detail?.sceneType, todoTask ?? {}, detail?.nature ?? 0)

	const [showUpload, upload] = useBoolean()

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: PAItem[]) => {
			setSelectedRowKey(selectedRowKeys)
		}
	}
	// 批量调整
	const batchDel = useMemoizedFn((val: excelRoundType, title: string, type: string) => {
		setModalData({ loading: true })
		const rowList: PAItem[] = []
		const formRowList: Record<string, PAItem> = {}
		const errorList: PAItem[] = []
		rowSelect?.map((i: PAItem) => {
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
			submit(querySelect.params ?? {}, rowList)
		}
		form?.setFieldsValue(formRowList)
		setRowSelect(_.cloneDeep(rowList))
		if (errorList.length > 0) {
			setModalData({
				visible: true,
				operateType: ModalTypeEnum.RESULT,
				loading: false,
				failData: {
					title: '批量操作结果',
					Successes: selectedRowKey?.length - errorList.length,
					Failures: errorList.length ?? 0,
					tableContent:
						errorList.length > 0 ? (
							<Table
								columns={tabColumnsResultToShoose}
								dataSource={errorList}
								rowKey="id"
								pagination={false}
							></Table>
						) : (
							<></>
						)
				}
			})
		} else {
			setModalData({ visible: false, operateType: '', loading: false })
		}
	})

	// 同步数据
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

	// 弹窗组件
	const onClose = useMemoizedFn(() => {
		setModalData({ visible: false, operateType: '', num: undefined, loading: false })
	})
	// 操作列Id
	const [operateRowId, setOperateRowId] = useState<React.Key[]>([])
	// 删除
	const delSelect = useMemoizedFn(async () => {
		setModalData({ loading: true })
		let list = rowSelect?.filter((i: { key: string }) => !operateRowId.includes(i.key))
		form?.resetFields(operateRowId)
		setRowSelect(_.cloneDeep(list))
		if (querySelect.rowList.length) {
			let lists = querySelect.rowList?.filter((i: { key: string }) => !operateRowId.includes(i.key))
			setQuerySelect({ showQuery: true, rowList: lists })
		}
		setSelectedRowKey(selectedRowKey.filter(i => !operateRowId.includes(i)))
		setOperateRowId([])
		onClose()
	})
	// 取消使用政策
	const getRemove = useMemoizedFn(() => {
		setRowSelect(
			rowSelect?.map((i: PAItem) => {
				if (operateRowId.includes(i.key)) {
					return {
						...i,
						availablePolicyNum: undefined,
						numConfig: 0,
						policyNum: 0,
						policyPrice: 0,
						policyPriceId: 0,
						policyPriceName: '',
						type: 0
					}
				} else return i
			})
		)
		setOperateRowId([])
		onClose()
	})

	//  打开批量删除弹窗
	const openBatch = useMemoizedFn(() => {
		setOperateRowId(selectedRowKey)
		setModalData({
			visible: true,
			num: selectedRowKey.length,
			operateType: ModalTypeEnum.CURRENT,
			failData: {
				title: '批量-删除确认',
				descriptionTitle: '删除商品',
				msg: '删除后，数据不可恢复',
				warningMsg: '请确认，是否继续',
				cancelButtonProps: {
					show: true
				},
				delButtonProps: {
					show: true,
					value: '批量删除'
				}
			}
		})
		// setModalData({ num: selectedRowKey.length, visible: true, operateType: ModalTypeEnum.BATCH_DEL })
	})

	// 查询
	const submit = useMemoizedFn((e: FilterProps['params'], item?: PAItem[]) => {
		setSelectedRowKey([])
		getSubmitFilter({ item: item ?? rowSelect, params: e, nature: detail?.nature }).then((res) => {
			setQuerySelect({ ...res, params: e })
		})
	})
	// 重置
	const resetParams = useMemoizedFn(() => {
		setSelectedRowKey([])
		setQuerySelect({ showQuery: false, rowList: [], params: {} })
		headFormRef.current?.current.resetFields()
	})
	// 审批-弹窗-调整
	const getModal = useMemoizedFn((num: number, title: string, type: string) => {
		setModalData({
			num,
			visible: true,
			loading: false,
			operateType: ModalTypeEnum.NEW_BATCH_DEL,
			failData: {
				title
			},
			type
		})
	})

	const [purchaseExportLoading, setPurchaseExportLoading] = useState(false)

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

	const columnsMerge = useCallback(() => {
		const param = {
			rowSelect,
			sceneType: sceneType ?? detail.sceneType,
			status,
			detail,
			dict,
			state,
			todoTask,
			outletsList,
			projectDetailState,
			setOperateRowId,
			setModalData,
			setCheckState,
			setSelectModal,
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
							detail: { ...detail, projectDetailState, cachesData },
							dict,
							status,
							sceneType,
						}
					}
				}
			}
			return item
		})

		return columns ?? []
	}, [sceneType, detail, todoTask, dict, status, projectDetailState, cachesData])

	useEffect(() => {
		if (querySelect.reset) {
			resetParams()
		}
		if (sceneType) {
			setSelectedRowKey([])
		}
	}, [querySelect.reset, sceneType])

	return (
		<>
			<HeadForm
				key={detail?.status || 0}
				schema={priceListFormHead([70, 33, 68, 39].includes(detail.status ?? 0) && ['lookEstimatedPrice', 'officialPrice', 'look'].includes(state?.type) ? 2 : 0)}
				submit={(e: { [key: string]: string }) => {
					submit(e)
				}}
				reset={() => resetParams()}
				ref={headFormRef}
				colon={false}
				hasDivider={false}
				widgets={{ UsedQtys }}
			></HeadForm>
			{['add', 'edit', 'import'].includes(state?.type) ? (
				<>
					<div style={{ width: '100%', paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}></div>
					<div style={{ display: 'flex' }}>
						{['add', 'import'].includes(state?.type) ||
							(state?.type === 'edit' && !(detail?.nature === 1 && detail?.naturePriceApplicationId > 0)) ? (
							<Button
								style={{ marginBottom: '16px' }}
								onClick={() => {
									if (!projectDetailState?.projectSetId && [2, 5].includes(sceneType ?? 0)) {
										message.error('请先选择关联项目')
									} else {
										setChooseVisible && setChooseVisible(true)
									}
								}}
								type="primary"
							>
								选择商品
							</Button>
						) : null}
						{(['add', 'import'].includes(state?.type) ||
							(state?.type === 'edit' &&
								!(detail?.nature === 1 && detail?.naturePriceApplicationId > 0))) &&
							[2, 3].includes(sceneType ?? 0) ? (
							<Button
								style={{ marginBottom: '16px', marginLeft: '16px' }}
								onClick={() => {
									if (!projectDetailState?.projectSetId && [2].includes(sceneType ?? 0)) {
										message.error('请先选择关联项目')
									} else {
										setOrderCommodityModal &&
											setOrderCommodityModal({
												visible: true,
												id: [2].includes(sceneType ?? 0)
													? projectDetailState?.projectSetId
													: false
											})
									}
								}}
								type="primary"
							>
								选择订单商品
							</Button>
						) : null}
						{state?.type === 'edit' &&
							detail?.status === 23 &&
							!(detail?.nature === 1 && detail?.naturePriceApplicationId > 0) ? (
							<Button
								style={{ marginBottom: '16px', marginLeft: '16px' }}
								onClick={() => {
									upload.setTrue()
								}}
								ghost
								type="primary"
							>
								导入价格清单
							</Button>
						) : null}
						{selectedRowKey.length > 0 && [2, 3].includes(sceneType ?? 0) && (
							<Button
								type="primary"
								style={{ marginBottom: '16px', marginLeft: '16px' }}
								onClick={() => {
									const keyList: string[] = []
									const idList: { [key: string]: number | string }[] = []
									rowSelect?.map(i => {
										if (selectedRowKey.includes(i.key)) {
											keyList.push(i.key)
											idList.push({
												commodityId: i.commodityId,
												productionCodeId: i.productionCodeId,
												key: i.key
											})
										}
									})
									setSelectModal &&
										setSelectModal({
											type: 3,
											visible: true,
											keyList: keyList,
											commodityKeyList: idList
											// keyList: record.key,
										})
								}}
							>
								批量使用政策
							</Button>
						)}
						{selectedRowKey.length > 0 && [2, 3].includes(sceneType ?? 0) && (
							<Button
								type="primary"
								style={{ marginBottom: '16px', marginLeft: '16px' }}
								onClick={() => {
									const keyList: string[] = []
									const idList: { [key: string]: number | string }[] = []
									rowSelect?.map(i => {
										if (selectedRowKey.includes(i.key)) {
											keyList.push(i.key)
											idList.push({
												commodityId: i.commodityId,
												productionCodeId: i.productionCodeId,
												isCustomization: (i.orderId || i.orderInfoId || i.orderCode || i.isCustomizable || i.customization) ? 1 : 0,
												key: i.key
											})
										}
									})
									setSelectModal?.({
										type: 'forecast',
										visible: true,
										keyList: keyList,
										commodityKeyList: idList
									})
								}}
							>
								关联预报单
							</Button>
						)}
						{selectedRowKey.length > 0 &&
							['add', 'edit', 'import'].includes(state?.type) &&
							!(status === 23 && detail?.naturePriceApplicationId) && (
								<Button
									style={{
										borderColor: '#ff4d4f',
										color: '#ff4d4f',
										marginBottom: '16px',
										marginLeft: '16px'
									}}
									onClick={openBatch}
								>
									批量删除
								</Button>
							)}
					</div>
					{rowSelect.length && ['add', 'edit', 'import'].includes(state?.type) ? (
						<div
							style={{
								marginBottom: '16px',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'space-between'
							}}
						>
							<div style={{ color: '#9D9D9D' }}>
								产品线:{' '}
								<span style={{ color: '#333333' }}>
									{dict.commodity_product_line_value[productType ?? '']}
								</span>
							</div>
							<div style={{ marginLeft: 'auto', color: '#666666' }}>
								已选择<span style={{ color: '#503FA6', padding: '0 4px'}}>{selectedRowKey.length}</span>项
							</div>
						</div>
					) : null}
				</>
			) : null}
			{state?.type == 'approve' ? (
				<div
					className="price_dropdown_menu"
					style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}
				>
					<Space size={16}>
						{detail?.nature === 1 && todoTask?.editableFieldTags?.includes('adjustPrice') ? (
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
						{detail?.nature === 2 && todoTask?.editableFieldTags?.includes('estimatedUnitPrice') ? (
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
						{detail?.nature === 1 &&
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
						) : (
							<></>
						)}
						{detail?.sceneType === 5 && todoTask?.visibleFieldTags?.includes('purchasePrice')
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
						<UploadApproval
							importConfig={{
								type: 'approval',
								show: ['approve'].includes(state?.type) && detail?.sceneType === 5 && todoTask?.editableFieldTags?.includes('purchasePrice'),
								btnName: '导入采购价',
								modalTitle: '导入采购价',
								fileTitle: '采购价数据',
								priceId: HistoryId,
								change: uploadApprovalChange
							}}
						></UploadApproval>
					</Space>
					<div style={{ marginLeft: 'auto', color: '#666666' }}>
						{
							selectedRowKey.length > 0 && <>
								已选择<span style={{ color: '#503FA6' }}>{selectedRowKey.length}</span>项
							</>
						}
					</div>
				</div>
			) : null}
			{pathname?.includes('look') && <Divider style={{ marginTop: '0'}}></Divider>}
			{/* <Button onClick={() => {
				console.log(form?.getFieldsValue());
				form?.validateFields()
				// console.log("** ~~ formconsloe:", rowSelect)
			}}>formconsloe</Button> */}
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
					rowKey={'key'}
					loading={loading}
					columns={columnsMerge()}
					virtual={rowSelect.length > 20}
					tableId={`${state?.type ?? ''}-${sceneType || detail?.sceneType || ''}`}
					dataSource={querySelect.showQuery ? querySelect.rowList : rowSelect}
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
							['add', 'edit', 'import'].includes(state?.type)
							? rowSelection
							: undefined
					}
					pagination={false}
					style={{ marginBottom: '10px' }}
					scroll={{ y: window.innerHeight - 350 }}
					components={{
						body: {
							cell: ColumnRender
						}
					}}
					summary={(currentData, columns) => {
						return getSummary({ columns, state, todoTask, detail, currentData })
					}}
				></TableConfig>
			</Form >
			<OperateModal
				{...modalData}
				delSelect={delSelect}
				getRemove={getRemove}
				onClose={onClose}
				batchDel={batchDel}
			/>
			{/* 咨询单详情弹窗 */}
			<CheckDrawer
				onClose={() =>
					setCheckState({
						open: false,
						data: undefined
					})
				}
				data={checkState.data}
				open={checkState.open}
			></CheckDrawer>
			<PriceUploadModal
				visible={showUpload}
				hasTip={true}
				onClose={() => upload.setFalse()}
				stepsTitle={['上传文件', '导入文件']}
				title={'导入价格申请单'}
				uploadConfig={{
					accept: '.xlsx', // 文件类型
					postName: 'file', // 属性值
					max: 1,
					maxFileSize: 1024 * 1024,
					sceneType: sceneType ?? detail?.sceneType,
					detail: detail,
					productLineValue: Number(productType),
					uploadUrl: '/gree-crm-finance/admin-api/v1/financeCommodityPrice/importPrice'
				}}
				confirmUpload={() => {
					console.log('下载上传模版')
				}} // 上传模板
				onSuccess={(data: any) => {
					let timeKey = new Date().getTime()
					const list: any = {}
					const lists = data?.map((i: any, index: number) => {
						return {
							...i,
							totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
							key: `${i.productionCodeId ? i.productionCodeId : i.commodityId}-${timeKey}-${index}`,
							orderInfoCode: i.orderInfoCode ?? null,
							priceType: 'add'
						}
					})

					lists?.map((i: any, index: number) => {
						list[`${i.productionCodeId ? i.productionCodeId : i.commodityId}-${timeKey}-${index}`] = i
					})
					setRowSelect(lists)
					form?.setFieldsValue(list)
					upload.setFalse()
				}} // 成功
				dict={dict}
			/>
		</>
	)
}
