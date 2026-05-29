import { ModalTypeEnum, formInputList, getColumns } from './components/const'
import { BASE_PATH, toPath, stripPath, storageKey } from '@/const'
import { downloadFileFromStream, getBtnJurisdiction } from '@/utils/common'
import { useMemo, useRef, useState } from '@shared/deps/react'
import { useBoolean, useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import dayjs from '@shared/deps/dayjs'
import { Button, Dropdown, MenuProps, Space, Table, message, Typography } from '@shared/deps/antd'
import { useNavigate } from 'react-router-dom'
import {
	batchCreate,
	financePriceExport,
	getCancel,
	getDelete,
	getDisable,
	getEnable,
	getPage,
	getReceiverCompanyName,
	getSubmit,
	getSummary,
	abolish
} from '@/api/finance/price-apply'
import OperateModal from './components/operate-modal'
import { PlusOutlined } from '@/assets/images/icons'
import UploadModal from './components/upload-modal'
import { DataType, drawerStateType, extensionModalType, modalDataType } from './components/interface'
import ExtensionDrawer from './components/extension-drawer'
import AdvanceShipmentDrawer from './components/advance-shipment-drawer'
import { ACTION, dict } from './config'
import PriceExtesionModal from './components/price-extesion-modal'
import Progress from '@/views/approval/components/progress'
import Template from '@/components/template'
import TableRender, { TableRefProps } from '@/components/table-render'
import warningIcon from '@/assets/images/icons/warning.png'
import modules from './components/const.module.scss'
import SupplementaryContract from './components/supplementary-contract-modal'

export default () => {
	const navigate = useNavigate()
	const form = useRef<TableRefProps>(null)

	const [customePageSize, setCustomePageSize] = useLocalStorageState<number | undefined>('CustomePageSize')

	const [loading, setLoading] = useState(false)
	const [exportLoading, setExportLoading] = useState(false)
	// const [params, setParams] = useState({
	// 	page: 1,
	// 	size: customePageSize ?? 10
	// })
	const [tableData, setTableData] = useState({
		data: [],
		total: 0
	})
	// 导入
	const [showUpload, upload] = useBoolean()
	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '编辑保存失败', msg: '此价格申请单已不存在', warningMsg: '保存失败，请检查！' }
	})

	const [extensionDrawerState, setExtensionDrawerState] = useSetState<drawerStateType>({
		id: 0,
		type: '',
		open: false,
		loading: false,
		submitLoading: false
	})
	const [advanceShipmentDrawer, setAdvanceShipmentDrawer] = useSetState<drawerStateType>({
		id: 0,
		type: '',
		open: false,
		loading: false,
		submitLoading: false
	})

	const [selectedRow, setSelectedRow] = useState<{ selectedRowKey: React.Key[]; selectedRows: any }>({
		selectedRowKey: [],
		selectedRows: []
	})
	// 批量操作-延期申请
	const [extensionModal, setExtensionModal] = useSetState<extensionModalType>({
		showBtn: false,
		visible: false,
		priceIdList: []
	})
	// 审批进度
	const [progressState, setProgressState] = useSetState({
		open: false,
		processInstanceId: ''
	})
	// 补充合同
	const [supplementaryContract, setSupplementaryContract] = useSetState<{ open: boolean, id: number, record: DataType | {} }>({
		open: false,
		id: 0,
		record: {}
	})

	const rowSelection = {
		selectedRowKeys: selectedRow.selectedRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			let show = true
			let priceIdList: number[] = []
			setSelectedRow({ selectedRowKey: selectedRowKeys, selectedRows: selectedRows })
			selectedRows?.map((i: { status: number; id: number }) => {
				if (![70, 33, 68, 39].includes(i.status) || !getBtnJurisdiction(`/finance/price-apply/extension`)) {
					show = false
				}
				priceIdList.push(i.id)
			})
			setExtensionModal({ showBtn: show, priceIdList })
		}
	}
	const onClose = useMemoizedFn(() => {
		setModalData({ visible: false, loading: false, num: undefined })
	})

	const getDel = useMemoizedFn(() => {
		setModalData({ loading: true })
		getDelete(modalData.id)
			.then(res => {
				onClose()
				message.success('删除申请单成功')
				form?.current?.tableInit()
			})
			.catch(({ code, msg }) => {
				if (msg) {
					setModalData({
						visible: true,
						loading: false,
						operateType: ModalTypeEnum.OPERATE_FAIL,
						failData: {
							title: '删除失败',
							msg: code === 'G2669' ? '此价格申请单已删除' : msg,
							warningMsg: code === 'G2669' ? '不可重复删除，请检查!' : '删除失败，请检查!'
						}
					})
				} else {
					setModalData({ loading: false })
				}
			})
	})
	const getDisables = useMemoizedFn(() => {
		getDisable(modalData.id)
			.then(res => {
				onClose()
				message.success('禁用价格申请单成功')
				form?.current?.tableInit()
			})
			.catch(({ code, msg }) => {
				if (msg) {
					onClose()
					setModalData({
						visible: true,
						operateType: ModalTypeEnum.OPERATE_FAIL,
						failData: { title: '禁用失败', msg: msg, warningMsg: '禁用失败，请检查!' }
					})
				} else {
					setModalData({ loading: false })
				}
			})
	})
	const getEnables = useMemoizedFn(() => {
		getEnable(modalData.id)
			.then(res => {
				onClose()
				message.success('启用价格申请单成功')
				form?.current?.tableInit()
			})
			.catch(({ code, msg }) => {
				if (msg) {
					onClose()
					setModalData({
						visible: true,
						operateType: ModalTypeEnum.OPERATE_FAIL,
						failData: { title: '启用失败', msg: msg, warningMsg: '启用失败，请检查!' }
					})
				} else {
					setModalData({ loading: false })
				}
			})
	})
	const getCancels = useMemoizedFn(() => {
		getCancel(modalData.id)
			.then(res => {
				onClose()
				message.success('作废价格申请单成功')
				form?.current?.tableInit()
			})
			.catch(({ code, msg }) => {
				if (msg) {
					onClose()
					setModalData({
						visible: true,
						operateType: ModalTypeEnum.OPERATE_FAIL,
						failData: { title: '作废失败', msg: msg, warningMsg: '作废失败，请检查!' }
					})
				} else {
					setModalData({ loading: false })
				}
			})
	})

	const getSub = useMemoizedFn(() => {
		setModalData({ loading: true })
		getSubmit(modalData.id)
			.then(res => {
				onClose()
				message.success('提交价格申请单成功')
				form?.current?.tableInit()
			})
			.catch(({ code, msg, data }) => {
				if (msg) {
					onClose()
					setModalData({
						visible: true,
						operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
						loading: false,
						failData: {
							title: '提交价格申请',
							type: '操作',
							msg: msg,
							warningMsg: '',
							table:
								code === 'G2664'
									? data?.map((i: any, index: number) => {
										return { ...i, id: index }
									})
									: ''
						}
					})
				} else {
					setModalData({ loading: false })
				}
			})
	})

	const getRemove = useMemoizedFn(() => {
		setModalData({ loading: true })
		abolish(modalData.id)
			.then(({ data }) => {
				message.success('取消价格申请单成功')
				form?.current?.tableInit()
				onClose()
			})
			.catch(err => {
				if (err.popupType === 2) {
					setModalData({
						visible: true,
						loading: false,
						operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
						failData: {
							type: '操作',
							title: '取消价格申请',
							msg: err?.msg || err.response?.data?.msg
						}
					})
				} else {
					setModalData({ loading: false })
				}
			})
	})

	const recordBntFun = {
		[ACTION.VIEW]: (record: DataType) => {
			navigate(toPath('/finance/price-apply/look'), { state: { id: record.id, type: 'look' } })
		},
		[ACTION.APPROVE]: (record: DataType) => {
			navigate(toPath('/finance/price-apply/approve'), {
				state: { id: record.id, processInstanceId: record.processInstanceId, type: 'approve' }
			})
		},
		[ACTION.SUBMIT]: (record: DataType) => {
			setModalData({
				id: record.id,
				visible: true,
				operateType: ModalTypeEnum.CURRENT,
				failData: {
					title: '提交确认',
					descriptionTitle: '价格申请',
					msg: '提交后不可修改',
					warningMsg: '请确认，是否继续？',
					cancelButtonProps: { show: true },
					okButtonProps: { show: true, value: '提交' }
				},
				loading
			})
		},
		[ACTION.EDIT]: (record: DataType) => {
			getSummary(record?.id)
				.then(res => {
					navigate(toPath('/finance/price-apply/edit'), { state: { id: record.id, type: 'edit', newOpen: true } })
					localStorage.removeItem(storageKey('price_apply_edit_cachesData'))
				})
				.catch(({ msg, code, data }) => {
					if (msg) {
						setModalData({
							visible: true,
							operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
							failData: {
								title: '编辑价格申请',
								type: '操作',
								msg: msg,
								warningMsg: '',
								table:
									code === 'G2664'
										? data?.map((i: any, index: number) => {
											return { ...i, id: index }
										})
										: ''
							}
						})
					}
				})
		},
		[ACTION.DELETE]: (record: DataType) => {
			setModalData({ id: record.id, visible: true, operateType: ModalTypeEnum.DELETE })
		},
		[ACTION.LOOK_ESTIMATED_PRICE]: (record: DataType) => {
			navigate(toPath('/finance/price-apply/look-estimated-price'), {
				state: { id: record.naturePriceApplicationId, type: 'lookEstimatedPrice' }
			})
		},
		[ACTION.LOOK_OFFICIAL_PRICE]: (record: DataType) => {
			navigate(toPath('/finance/price-apply/official-price'), {
				state: { id: record.naturePriceApplicationId, type: 'officialPrice' }
			})
		},
		[ACTION.EXTENSION_APPROVE]: (record: DataType) => {
			setExtensionDrawerState({
				type: '',
				open: true,
				sceneType: record.sceneType,
				id: record.id,
				time: record.endTime
			})
		},
		[ACTION.ADVANCE_SHIPMENT_APPROVE]: (record: DataType) => {
			setAdvanceShipmentDrawer({
				type: record.advanceDeliveryApplicationId ? 'look' : 'add',
				open: true,
				record: record
			})
		},
		[ACTION.APPROVE_PROGRESS]: (record: DataType) => {
			record?.processInstanceId &&
				setProgressState({
					open: true,
					processInstanceId: record?.processInstanceId
				})
		},
		[ACTION.PRICE_CENCEL]: (record: DataType) => {
			setModalData({ id: record.id, visible: true, operateType: ModalTypeEnum.PRICE_CANCEL })
		},
		[ACTION.SUPPLEMENTARY_CONTRACT]: (record: DataType) => {
			setSupplementaryContract({
				open: true,
				id: record.id,
				record: record
			})
		}
	}

	const dropdownMenu = useMemo(() => {
		const dropdownMenuList: MenuProps['items'] = [
			{ key: '1', label: '已选择' },
			{ key: '2', label: '全部' }
		]
		const list = dropdownMenuList.map(i => {
			return { ...i, disabled: exportLoading }
		})
		return list
	}, [exportLoading])

	const tabColumnsResult = [
		{
			title: '价格单号',
			dataIndex: 'code'
		},
		{
			title: '价格编号',
			dataIndex: 'priceCode'
		},
		{
			title: '场景类型',
			dataIndex: 'sceneType',
			render: (text: number, record: any) => dict?.finance_price_application_scene_type[text]
		},
		{
			title: '失败原因',
			dataIndex: 'failReason'
		}
	]

	const batchDel = useMemoizedFn((val: Record<string, string>) => {
		if (val.error) {
			return
		}
		const params = {
			applicationReason: val.value,
			priceApplicationInfoList: selectedRow.selectedRows?.map((i: any) => {
				return {
					code: i.code,
					priceApplicationId: i.id,
					priceCode: i.priceCode,
					sceneType: i.sceneType
				}
			})
		}
		setModalData({ loading: true })
		batchCreate(params)
			.then(res => {
				const { successNum, failNum, failPriceApplications } = res.data
				setModalData({
					visible: true,
					operateType: ModalTypeEnum.RESULT,
					loading: false,
					failData: {
						title: '批量操作结果',
						Successes: successNum ?? 0,
						Failures: failNum ?? 0,
						tableContent:
							failNum > 0 ? (
								<Table
									columns={tabColumnsResult}
									dataSource={failPriceApplications ?? []}
									rowKey="id"
									pagination={false}
								></Table>
							) : (
								<></>
							)
					}
				})
				form?.current?.tableInit()
			})
			.catch(err => {
				if (err.response?.data?.popupType == 2 || err.popupType == 2) {
					setModalData({
						visible: true,
						loading: false,
						operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
						failData: {
							type: '操作',
							title: '提交延期申请',
							msg: err.response?.data?.msg || err?.msg
						}
					})
				}
			})
	})

	const onRequest = useMemoizedFn(values => {
		const newParams: any = values;
		['startTime', 'endTime', 'applicationTime'].map(i => {
			if (newParams[i]) {
				newParams[`${i}From`] = dayjs(newParams[i][0]).format('YYYY-MM-DD') + ' 00:00:00'
				newParams[`${i}To`] = dayjs(newParams[i][1]).format('YYYY-MM-DD') + ' 23:59:59'
				delete newParams[i]
			}
		})
		return new Promise<Partial<{}>>((resolve, reject) => {
			getPage({ ...newParams })
				.then(({ data }) => {
					if (data?.size !== customePageSize) {
						setCustomePageSize(data?.size)
					}
					setTableData({ data: data.records, total: 0 })
					resolve(data)
				})
				.catch(reject)
		})
	})

	const getExprotFile = (params: object) => {
		setExportLoading(true)
		financePriceExport(params)
			.then((res: any) => {
				const { data, headers } = res
				const name = decodeURIComponent(headers?.['content-disposition'] ?? '').replaceAll(
					'attachment; filename=',
					''
				)
				downloadFileFromStream(data, name)
			})
			.finally(() => {
				setTimeout(() => {
					setExportLoading(false)
				}, 1500)
			})
	}
	const actionsOperate = () => {
		return (
			<div className={modules.tips}>
				<Space size={16}>
					{getBtnJurisdiction('/finance/price-apply/add') ? (
						<Button
							type="primary"
							onClick={() => {
								getReceiverCompanyName().then(({ data }) => {
									if (data.id) {
										navigate(toPath('/finance/price-apply/add'), {
											state: { type: 'add', name: data.name, receiverOutletsId: data.id }
										})
										localStorage.removeItem(storageKey('price_apply_add_cachesData'))
									} else {
										message.error('不存在受理方，无法新增！')
									}
								})
							}}
						>
							<PlusOutlined />
							新增
						</Button>
					) : null}
					{getBtnJurisdiction('/finance/price-apply/add') ? (
						<Button
							onClick={() => {
								upload.setTrue()
							}}
							type="primary"
						>
							导入
						</Button>
					) : null}
					{extensionModal.showBtn && selectedRow.selectedRowKey.length > 0 && (
						<Button
							type="primary"
							onClick={() => {
								if (selectedRow.selectedRowKey.length > 20) {
									setModalData({
										visible: true,
										operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
										failData: {
											type: '操作',
											title: '批量申请延期',
											msg: '一次最多可批量操作20条',
											warningMsg: '操作失败，请检查!'
										}
									})
								} else {
									setExtensionModal({ visible: true, priceIdList: selectedRow.selectedRowKey })
								}
							}}
						>
							批量申请延期
						</Button>
					)}
					{getBtnJurisdiction(`/finance/price-apply/export`) && (
						<Dropdown
							overlayClassName={'popcascc'}
							menu={{
								items: dropdownMenu as MenuProps['items'],
								onClick: v => {
									if (v.key === '1') {
										if (selectedRow.selectedRowKey.length > 0) {
											getExprotFile({
												exportType: 1,
												priceApplicationIds: selectedRow.selectedRowKey
											})
										} else {
											message.error('请选择需导出数据')
										}
									} else if (v.key === '2') {
										const formData = form.current?.getParams()
										getExprotFile({ exportType: 2, ...formData })
									}
								}
							}}
							trigger={['hover']}
							placement="bottom"
							arrow
						>
							<Button type="primary" loading={exportLoading}>
								导出
							</Button>
						</Dropdown>
					)}
				</Space>
			</div>
		)
	}
	return (
		<div style={{ marginRight: '4px', height: '100%' }}>
			<TableRender
				ref={form}
				query={{
					properties: formInputList(dict)
				}}
				onRequest={values => onRequest(values)}
				actions={actionsOperate()}
				dependencies={
					<Space>
						<Template open={!!selectedRow.selectedRowKey?.length}>
							已选择 <Typography.Link>{selectedRow.selectedRowKey?.length} </Typography.Link>项
						</Template>
					</Space>
				}
				alert={
					<div className={modules.rowWarning}>
						<img
							src={warningIcon}
							style={{ marginRight: '5px', marginBottom: '2px' }}
							height={14}
							width={14}
						/>
						<span>
							{
								'注意：延期申请请在每月1-3号提交，遇周末或节假日可后延两天提交，超过时间提交则会顺延至下月处理，特殊情况请与总部联系。'
							}
						</span>
					</div>
				}
				columns={getColumns(recordBntFun, dict, tableData.data)}
				rowSelection={rowSelection}
				onQueryChange={() => {
					setSelectedRow({
						selectedRowKey: [],
						selectedRows: []
					})
				}}
				scroll={{ x: 3000 }}
				style={{ color: '#333'}}
			/>
			<OperateModal
				{...modalData}
				delSelect={getDel}
				submit={getSub}
				getDisable={getDisables}
				getEnable={getEnables}
				getCancel={getCancels}
				onClose={onClose}
				batchDel={batchDel}
				getRemove={getRemove}
			/>
			<UploadModal
				visible={showUpload}
				hasTip={true}
				onClose={() => upload.setFalse()}
				stepsTitle={['上传文件', '导入文件']}
				title={'导入价格申请单'}
				uploadConfig={{
					accept: '.xlsx', // 文件类型
					postName: 'file', // 属性值
					// outletsId: detail?.receiverCompanyId, // 受理方
					max: 1,
					maxFileSize: 1024 * 1024,
					uploadUrl: '/gree-crm-finance/admin-api/v1/financeCommodityPrice/importPrice'
					// productType: productType
				}}
				confirmUpload={() => {
					console.log('下载上传模版')
				}} // 上传模板
				onSuccess={(data: any, res: any) => {
					upload.setFalse()
				}} // 成功
				dict={dict}
			/>
			<ExtensionDrawer
				dict={dict}
				drawerState={extensionDrawerState}
				setDrawerState={setExtensionDrawerState}
				onClose={() => {
					setExtensionDrawerState({ type: '', open: false, loading: false, submitLoading: false })
				}}
			></ExtensionDrawer>
			<AdvanceShipmentDrawer
				drawerState={advanceShipmentDrawer}
				setDrawerState={setAdvanceShipmentDrawer}
				onClose={() => {
					setAdvanceShipmentDrawer({ type: '', open: false, loading: false, submitLoading: false })
					form?.current?.tableInit()
				}}
				onSubmit={() => {
					setAdvanceShipmentDrawer({ type: '', open: false, loading: false, submitLoading: false })
				}}
			></AdvanceShipmentDrawer>
			<PriceExtesionModal
				{...extensionModal}
				onClose={() => {
					setExtensionModal({ visible: false })
				}}
				priceList={selectedRow.selectedRows}
				dict={dict}
				num={selectedRow.selectedRowKey.length}
			/>
			<Progress
				open={progressState.open}
				processInstanceId={progressState.processInstanceId}
				onClose={() => setProgressState({ open: false })}
			/>
			<SupplementaryContract
				type='price'
				supplementaryContract={supplementaryContract}
				setSupplementaryContract={setSupplementaryContract}
				onClose={() => form?.current?.tableInit()}
			>
			</SupplementaryContract>
		</div>
	)
}
