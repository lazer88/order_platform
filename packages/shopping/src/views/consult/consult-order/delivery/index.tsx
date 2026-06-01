import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Button, Divider, Dropdown, Modal, PaginationProps, Popover, Table, Tooltip, message } from '@shared/deps/antd'
import { BASE_PATH, toPath, stripPath } from '@/const'
import FormRender, { FormInstance } from '@/components/form-render'
import { FC, MouseEvent, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import {
	CONSULT_APPLY_CODE_LOCAL_KEY,
	CONSULT_LIST_TYPE,
	CONSULT_LIST_TYPE_MAP,
	CONSULT_ORDER_PERMISSION,
	CREATE_CONSULT_STATUS,
	CREATE_CONSULT_SUB_TYPE,
	orderFobSearchSchema,
	orderFobTableColumns
} from './order-delivery/config'
import { useDebounceFn, useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { IDeliveryOrderSubmitFlatGoodsItem, TabState } from './order-delivery/interface'

import ReactBus from '@/utils/react-bus'
import { MenuInfo } from 'rc-menu/lib/interface'
import CheckDrawer from './order-delivery/components/check-drawer'
import { DownOutlined, ExclamationCircleFilled, QuestionCircleOutlined } from '@ant-design/icons'
import Style from './index.module.scss'
import { useBoolean } from '@/hooks'
import { TableRowSelection } from '@shared/deps/antd'
import ResultModal, { IProps } from '@/components/result-modal'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import {
	consultApplyFinishProductCodeExport,
	delConsultOrderDelivery,
	getConsultOrderFobList,
	markSecondFinished,
	orderSettleDeliveryConsult,
	submitConsultOrderClientImportDevice
} from '@/api/consult/order-fob'
import { ObjectMapStructure, getDictDetails } from '@/utils/dict.handler'
import dayjs from '@shared/deps/dayjs'
import useCategoryOptions from './order-delivery/hooks'
import { getBtnJurisdiction } from '@/utils/common'
import { IConsultFobListItem, MyDrawerProps } from '@/interface/consult-order'
import AuthWrapper from '@/components/auth-wrapper'
import Template from '@/components/template'
import { cx } from '@shared/deps'
import { omit } from '@shared/deps/lodash'
import { checkOrderSubmit } from './order-delivery/util'
import TableRender, { TableRefProps } from '@/components/table-render'
import OrderConsultApprovalDrawer from './order-delivery/components/approval-drawer'
import Approval from '@shared/src/views/consult/consult-order/futures/approval'
import { getSecondOrderApprovalDetail } from '@/api/order-management/order/approve'

const dict = await getDictDetails(
	`consult_order_delivery_status,consult_order_delivery_type,oppty_project_status,consult_product_type,oppty_participation_mode,consult_order_erlei_status,consult_sku_code_application_status`,
	false,
	ObjectMapStructure
)

interface IOrderProps {
	listType: CONSULT_LIST_TYPE
}

const initCreateTime = [
	dayjs().subtract(1, 'year').startOf('day').format('YYYY-MM-DD HH:mm:ss'),
	dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')
]

const OrderDelivery: FC<IOrderProps> = ({ listType }) => {
	const tableRef = useRef<TableRefProps>(null)
	const navigate = useNavigate()
	const { state: HistoryState } = useLocation() as { state: any }
	const [search, setSearch] = useState<any>({
		createdTime: [dayjs().subtract(30, 'day'), dayjs().endOf('day')]
	})
	const [table, setTable] = useSetState<TabState>({ loading: false, data: [], total: 0 })
	const [pagination, setPagination] = useSetState({ page: 1, size: 10 })
	const [checkState, setCheckState] = useSetState<{
		open: boolean
		data:
		| Pick<IConsultFobListItem, 'consultType' | 'id' | 'processInstanceId' | 'innerProcessInstanceId'>
		| undefined
		subType?: CREATE_CONSULT_SUB_TYPE
	}>({
		open: false,
		data: undefined
	})
	const [multiConsole, setMultiConsole] = useBoolean(false)
	const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
	const [selectedRows, setSelectedRows] = useState<IConsultFobListItem[]>([])
	const [dropdownOpen, setDropdownOpen] = useBoolean(false)
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'> | null>(null)
	const [confirmData, setConfirmData] = useSetState<ConfirmProps>({
		visible: false,
		title: '提示',
		warningMsg: undefined,
		description: undefined,
		content: undefined
	})

	const [cateOptions] = useCategoryOptions()

	const [restIdTime, setRestIdTime] = useState<Record<string, number>>({})
	const timerRef = useRef<NodeJS.Timeout>()

	const [applyLocalCode, setApplyLocalCode] = useLocalStorageState<Record<string, number | undefined>>(
		CONSULT_APPLY_CODE_LOCAL_KEY,
		{
			defaultValue: {}
		}
	)

	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		type: 2, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1200
	})

	const [applyCode, setApplyCode] = useSetState<Record<string, number | undefined>>(applyLocalCode ?? {})

	const [approvalOpen, setApprovalOpen] = useState(false)

	useEffect(() => {
		return () => {
			clearTimeout(timerRef.current)
		}
	}, [])

	useEffect(() => {
		_checkStarTimer()
		setApplyLocalCode(applyCode)
	}, [applyCode, table.data])

	useEffect(() => {
		if (HistoryState?.sysCRM) {
			setCheckState({
				open: true,
				data: { id: HistoryState?.id ?? 0, consultType: HistoryState?.consultType ?? 7 },
				subType: undefined
			})
			ReactBus.$emit('update-sub-menu', { ...HistoryState, sysCRM: false })
		}
	}, [])
	const getPage = useMemoizedFn(async (formData: any) => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			const s = formData ?? {}
			if (s?.categoryIds?.length > 0) {
				s.categoryIds = s.categoryIds?.map((i: any) => {
					return i[i.length - 1]
				})
			}
			const { createdTime, ...props } = s
			const [createdTimeStart, createdTimeEnd] = createdTime ?? []
			const s_ = {
				...props,
				createdTimeStart: createdTimeStart ? new Date(createdTimeStart) : null,
				createdTimeEnd: createdTimeEnd ? new Date(createdTimeEnd) : null
			}

			setTable({
				loading: true
			})
			try {
				CONSULT_LIST_TYPE_MAP[listType]
					.listApi({
						...pagination,
						...s_
					})
					.then(res => {
						if (res.code === '00000') {
							resolve(res.data)
						} else {
							message.error(res.msg)
							setTable({
								loading: false
							})
							reject(res.msg)
						}
						clearSelectedRowKeys()
					})
			} catch (e) {
				reject(e)
			} finally {
				setTable({
					loading: false
				})
			}
		})
	})

	const dropDownItems = useMemo(() => {
		// 创建权限和数据字典都需要有
		return Object.values(CONSULT_LIST_TYPE_MAP[listType].createListMap).filter(
			i => !!getBtnJurisdiction(i.permissionId()) && !!dict?.consult_order_delivery_type?.[i.key]
		)
	}, [dict, listType])

	const handleClickDropMenu = useMemoizedFn((props: MenuInfo) => {
		const { key } = props
		navigate(`${CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CREATE}`, {
			state: {
				consultType: key
			}
		})
	})

	const handleToggleMultiConsult = useMemoizedFn(() => {
		setMultiConsole.toggle()
	})

	const selectionConfig = useMemo<TableRowSelection<IConsultFobListItem> | undefined>(() => {
		if (multiConsole) {
			return {
				selectedRowKeys,
				hideSelectAll: true,
				getCheckboxProps(record) {
					return {
						disabled: dict?.consult_order_delivery_status?.[record?.status] !== '已完结'
					}
				},
				onSelect(record, selected, selectedRows) {
					const { opptyProjectId } = record
					if (selected) {
						if (selectedRows.some(i => i.opptyProjectId !== opptyProjectId)) {
							message.warning('批量下单仅适用于同一个项目下，同个产品类型的咨询单')
							return
						}
						// 二类订单的商品需要单独下
						let hasSecondOrder = false
						for (const row of selectedRows) {
							if (row.consultType === CREATE_CONSULT_STATUS.SECOND_ORDER) {
								hasSecondOrder = true
							}
							if (row.consultType !== CREATE_CONSULT_STATUS.SECOND_ORDER && hasSecondOrder) {
								message.warning('二类订单的商品需要单独下')
								return
							}
						}
						if (selectedRows?.length > 1 && record.replyPageListVO?.applicationModel) {
							const sameApplicationModel = selectedRows.filter(
								i =>
									i.replyPageListVO?.applicationModel === record.replyPageListVO?.applicationModel &&
									i.id !== record.id
							)
							if (sameApplicationModel?.length) {
								// 同一个产品类型
								setConfirmData({
									visible: true,
									title: '操作失败',
									onCancel: () => handleCloseConfirm(),
									description: '批量下单选择失败',
									content: `机组型号：${sameApplicationModel[0]?.replyPageListVO?.applicationModel}已选择，同个型号不能重复选择，请根据实际需要调整需要下单的机组`,
									warningMsg: '提交失败，请进行检查！',
									footer: [
										{
											key: 'submit',
											type: 'primary',
											onClick: () => handleCloseConfirm(),
											btnText: '确定'
										}
									]
								})
								return
							}
						}
					}
					setSelectedRowKeys(selectedRows.map(i => i.id))
					setSelectedRows(selectedRows)
				}
			}
		}
	}, [multiConsole, selectedRowKeys])

	const clearSelectedRowKeys = useMemoizedFn(() => {
		setSelectedRowKeys([])
		setSelectedRows([])
	})

	const handleDeleteConsult = useMemoizedFn(async (record: IConsultFobListItem) => {
		await delConsultOrderDelivery({
			consultId: record.id,
			consultType: record.consultType
		})
		message.success('删除成功')
		tableRef.current?.tableInit?.()
	})

	// 申请成品码
	const { run: handleApplyCode } = useDebounceFn(
		async (record: IConsultFobListItem) => {
			navigate('/consult/consult-sku-apply/apply', {
				state: {
					id: record.id,
					consultProjectId: record?.opptyProjectId,
					isErleiApply: true,
					consultType: record?.consultType
				}
			})
			return
			const newApplyCodeTime = {
				[record.id]: dayjs().valueOf()
			}
			setApplyCode(newApplyCodeTime)
			_checkStarTimer()
			consultApplyFinishProductCodeExport(record.id)
				.then(res => {
					try {
						const { data, headers } = res
						const blob = new Blob([data])
						const url = window.URL.createObjectURL(blob)
						const a = document.createElement('a')
						a.href = url
						a.download = `${record.projectName}_${record.code}_${dayjs(headers?.date ?? '').format(
							'YYYY-MM-DD'
						)}.xlsx`
						a.click()
						a.remove()
					} catch (err) {
						message.error(`导出发生错误、请联系管理员`)
						console.log(err)
					}
				})
				.finally(() => {
					setApplyCode({
						[record.id]: undefined
					})
				})
		},
		{
			wait: 300,
			leading: true
		}
	)

	// 每秒检查是否有需要定时器的数据
	const _checkStarTimer = useMemoizedFn(() => {
		clearTimeout(timerRef.current)
		let restIdTime: Record<string, number> = {}
		table.data.forEach(i => {
			if (applyCode?.[i.id]) {
				const restTime = dayjs().diff(applyCode?.[i.id], 's')
				console.log('restTime', restTime)
				if (restTime <= 60) {
					restIdTime[i.id] = 60 - restTime
				}
			}
		})
		setRestIdTime(restIdTime)
		if (Reflect.ownKeys(restIdTime).length > 0) {
			timerRef.current = setTimeout(() => {
				_checkStarTimer()
			}, 1000)
		} else {
			clearTimeout(timerRef.current)
		}
	})

	const handleApprove = useMemoizedFn((record: IConsultFobListItem & { isApprovalList?: boolean }) => {
		// 走内部审批
		if (record.innerProcessInstanceId && !record?.isApprovalList) {
			setCheckState({
				data: record,
				subType: undefined
			})
			setApprovalOpen(true)
		} else {
			// 走总部审批
			setDrawerConfig({
				open: true,
				type: 2,
				state: {
					id: record.id,
					processInstanceId: record?.processInstanceId,
					showType: 'approval',
					consultType: record?.consultType,
					apiFn: record?.isApprovalList ? getSecondOrderApprovalDetail : void 0
				},
				statusActionList: record?.isApprovalList ? ['查看'] : record?.statusActionList,
				footer: void 0
			})
		}
	})

	const actionMap = useMemo(() => {
		return {
			查看: {
				key: 'check',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CHECK,
				fn: (record: IConsultFobListItem) => {
					setCheckState({
						open: true,
						data: record,
						subType: undefined
					})
				}
			},
			编辑: {
				key: 'edit',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.EDIT,
				fn: (record: IConsultFobListItem) => {
					navigate(`${CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.EDIT}`, {
						state: {
							id: record.id,
							consultType: record.consultType
						}
					})
				}
			},
			修改后提交: {
				key: 'reEdit',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.EDIT_SUBMIT,
				fn: (record: IConsultFobListItem) => {
					navigate(`${CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.EDIT}`, {
						state: {
							id: record.id,
							type: 'reEdit',
							consultType: record.consultType
						}
					})
				}
			},
			删除: {
				key: 'delete',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.DELETE,
				fn: (record: IConsultFobListItem) => {
					handleDeleteConsult(record)
				}
			},
			下订单: {
				key: 'order',
				color: '#F1761C',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.ORDER,
				fn: (record: IConsultFobListItem) => {
					handleOrderSubmit([record])
				}
			},
			再次咨询: {
				key: 'reConsult',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CREATE,
				fn: (record: IConsultFobListItem) => {
					navigate(`${CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CREATE}`, {
						state: {
							id: record.id,
							type: 'reConsult',
							consultType: record.consultType
						}
					})
				}
			},
			咨询价格: {
				key: 'consultPrice',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CONSULT_PRICE_CREATE,
				fn: (record: IConsultFobListItem) => {
					const replyPageListVO = record.replyPageListVO
					navigate(CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CONSULT_PRICE_CREATE, {
						state: {
							item: {
								...omit(record.replyPageListVO, [
									'deliveryCycle',
									'description',
									'financialQuotation',
									'selectionReportFile'
								]),
								consultCode: record?.code,
								consultId: record?.id,
								model: replyPageListVO?.applicationModel,
								commodityCode: replyPageListVO?.applicationCommodityCode,
								commodityId: replyPageListVO?.applicationModelCommodityId,

								referenceModelCommodityId: replyPageListVO?.referenceModelCommodityId,
								referenceModel: replyPageListVO?.referenceModel,
								referenceModelMaterialCode: replyPageListVO?.referenceModelMaterialCode
							},
							// 项目id
							opptyProjectId: record?.opptyProjectId,
							opptyProjectCode: record?.projectCode,
							opptyProjectName: record?.projectName
						}
					})
				}
			},
			申请成品码: {
				key: 'apply',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.APPLY_CODE,
				fn: handleApplyCode
			},
			审批: {
				key: 'approval',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.APPROVAL,
				fn: handleApprove
			},
			审批单: {
				key: 'approval-list',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.APPROVAL_LIST,
				fn: (e: IConsultFobListItem) => handleApprove({ ...e, isApprovalList: true })
			},
			标记为已完结不涉及下单: {
				key: 'mark-finished',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.MARK_FINISHED,
				fn: (record: IConsultFobListItem) => {
					Modal.confirm({
						title: '请确认操作',
						icon: <ExclamationCircleFilled />,
						content: (
							<>
								<div style={{ color: '#FF5F67' }}>
									咨询单状态将更改为 已完结不涉及下单，设置后该咨询单无法进行价格申请和下单，
								</div>
								<div style={{ color: '#333' }}>你还要继续吗？</div>
							</>
						),
						onOk: () => handleMarkFinished(record),
						okText: '继续'
					})
				}
			},
			导入价格: {
				key: 'import-price',
				permissionId: CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.IMPORT_PRICE,
				fn: (record: IConsultFobListItem) => {
					setCheckState({
						open: true,
						data: record,
						subType: CREATE_CONSULT_SUB_TYPE.IMPORT_PRICE
					})
				}
			}
		}
	}, [listType])

	const handleMarkFinished = useMemoizedFn(async (record: IConsultFobListItem) => {
		await markSecondFinished({
			consultIdList: [record.id]
		})
		message.success('操作成功')
		tableRef.current?.tableInit()
	})

	// 下订单提交
	const handleOrderSubmit = useMemoizedFn(async (selectedRows: IConsultFobListItem[]) => {
		if (!selectedRows.length) {
			message.error('请选择需要下订单的咨询单')
			return
		}

		// 检查商品是否可以下单
		const res = await checkOrderSubmit({
			selectedRows,
			setResultData,
			setConfirmData,
			submitOrder
		})
		if (!res) {
			return
		}
		const isSaleCompanyOrder = selectedRows.every((i) => i.participationMode === 4)
		if (!isSaleCompanyOrder) {
			message.error('非销售公司直接操作项目下订单需要从合同下单')
			return
		}
		const { flatGoods, isSecondOrder } = res
		if (!flatGoods?.length) {
			message.error('所选咨询单不存在商品，无法下单，请重试')
			return
		}
		submitOrder(flatGoods, isSecondOrder)
	})
	const submitOrder = useMemoizedFn((flatGoods: IDeliveryOrderSubmitFlatGoodsItem[], isSecondOrder: boolean) => {
		console.log(flatGoods)

		const params = {
			commodityList: flatGoods.map(i => {
				let fileList = []
				try {
					if (i.file) {
						const list = JSON.parse(i.file)
						if (Array.isArray(list)) {
							fileList = list
						}
					}
				} catch (error) {
					console.log(error)
				}
				return {
					actualPaymentPrice: null,
					canOrderNum: 1,
					commodityCode: i.code, // 商品编码
					commodityId: i.commodityId, // 商品id
					commodityModel: i.model, // 商品名称
					commodityPrice: null,
					commodityTotalQty: i.num ?? 1, // 商品总数
					fileList: fileList.map(ii => {
						return {
							name: ii?.fileName,
							ossUrl: ii?.fileUrl,
							id: ii?.id,
							size: ii.size,
							classification: 3 // 技术文件
						}
					}),
					productLine: 1, // 商用空调
					specialInquiryNumber: i.code, // 咨询单号
					deliveryPeriod: i.deliveryPeriod, // 交货周期
					consultOrderDeliveryId: i.consultOrderDeliveryId, // 咨询单id
					isCustomize: i.productType !== 1, // 标准机：非定制 衍生机：定制 全新开发：定制
					// commodityAttribute: i.productType === 1 ? 1 : 2, // 标准机:标准 衍生机:非标 全新开发:非标
					commodityAttribute: i.commodityAttribute, // 标准机:标准 衍生机:非标 全新开发:非标
					selectionNum: i.selectionNum, // 二类选型单号
					consultType: i.consultType // 咨询单类型
				}
			}),
			orderSource: 1,
			orderType: isSecondOrder ? 4 : 2, // 非标准订单, 二类订单是4
			placeOrderType: 1, // 1-渠道下单，2-代客下单
			projectId: flatGoods[0].opptyProjectId // 项目id
		}
		orderSettleDeliveryConsult(params).then(res => {
			navigate('/order-center/order/create', {
				state: {
					key: res.data.orderSettleKey,
					placeOrderType: 1,
					orderType: isSecondOrder ? 4 : 2,
					supplierName: res.data.supplierName,
					supplier: res.data.supplier,
					opptyInfo: res.data.opptyInfo,
					channelOutletsId: res.data.channelOutletsId,
					customerName: res.data.customerName,
					consignee: res.data.consignee,
					supplierOutletsId: res.data.supplierOutletsId
				}
			})
		})
	})
	const handleBatchOrder = useMemoizedFn(() => {
		handleOrderSubmit(selectedRows)
	})

	const renderBtn = useMemo(() => {
		return (
			<div className={Style['btn-wrapper']}>
				<div>
					<Template open={getBtnJurisdiction(CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CREATE)}>
						<Dropdown
							placement="bottomLeft"
							menu={{ items: dropDownItems, onClick: handleClickDropMenu }}
							onOpenChange={open => setDropdownOpen.toggle()}
							overlayClassName={Style['dropdown-menu']}
						>
							<Button type="primary">
								新建咨询单
								<span
									className={cx([Style['arrow-icon']], {
										[Style['arrow-icon-up']]: dropdownOpen
									})}
								>
									<DownOutlined />
								</span>
							</Button>
						</Dropdown>
					</Template>

					{multiConsole && (
						<Button onClick={handleBatchOrder} type="primary" className="ml-16">
							批量下订单
						</Button>
					)}
				</div>
			</div>
		)
	}, [multiConsole, dropdownOpen])

	const handleCloseConfirm = useMemoizedFn(() => {
		setConfirmData({
			visible: false,
			content: undefined,
			description: undefined,
			warningMsg: undefined,
			footer: undefined
		})
	})

	const handleImportOk = useMemoizedFn(async (values: any) => {
		try {
			await submitConsultOrderClientImportDevice(values)
			message.success('导入成功')
			setCheckState({
				open: false,
				data: undefined,
				subType: undefined
			})
			tableRef.current?.tableInit()
		} catch (err: any) {
			if (err.response?.data?.msg && err.response?.data?.popupType === 2) {
				setConfirmData({
					title: '操作失败',
					visible: true,
					description: '提交失败',
					content: `${err.response.data.msg}`,
					warningMsg: '无法操作，请进行检查!',
					footer: [
						<Button type="primary" onClick={() => handleCloseConfirm()}>
							确定
						</Button>
					]
				})
			}
		}
	})

	return (
		<>
			<TableRender
				className={Style['table-render']}
				ref={tableRef}
				actions={renderBtn}
				dependencies={
					<AuthWrapper permissionId={CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.ORDER}>
						<div className={Style['btn-wrapper-item']}>
							<span onClick={handleToggleMultiConsult} className="mr-8">
								{multiConsole ? '取消批量下单' : '选择多个咨询单下单'}
							</span>
							<Tooltip
								arrow={{ pointAtCenter: false }}
								placement="topRight"
								title="针对同一个项目的多个货期咨询或者货期+价格咨询可批量下单，或者针对同一个项目的多个二类订单咨询也可以批量下单"
							>
								<QuestionCircleOutlined className={Style['question-icon']} />
							</Tooltip>
						</div>
					</AuthWrapper>
				}
				columns={orderFobTableColumns(actionMap, listType, dict, restIdTime)}
				rowSelection={selectionConfig}
				query={{
					properties: orderFobSearchSchema(dict, cateOptions, listType),
					initialValues: {
						createdTime: [...initCreateTime]
					}
				}}
				scroll={{ x: 800 }}
				onRequest={getPage}
			/>
			<CheckDrawer
				onClose={() =>
					setCheckState({
						open: false,
						data: undefined,
						subType: undefined
					})
				}
				onImportOk={handleImportOk}
				subType={checkState.subType}
				data={checkState.data}
				open={checkState.open}
			/>
			{!!resultData && <ResultModal visible={!!resultData} {...resultData} onOk={() => setResultData(null)} />}
			<ConfirmModal {...confirmData} onCancel={handleCloseConfirm} />
			<OrderConsultApprovalDrawer
				onClose={() => {
					setCheckState({
						data: undefined,
						subType: undefined
					})
					setApprovalOpen(false)
				}}
				open={approvalOpen}
				processInstanceId={checkState.data?.innerProcessInstanceId}
				data={checkState.data}
				businessKey={`${checkState.data?.id}`}
				onUpdated={() => tableRef.current?.tableInit()}
			/>
			<Approval
				drawerConfig={drawerConfig}
				setDrawerConfig={setDrawerConfig}
				state={{ ...drawerConfig?.state }}
				getPageList={() => tableRef.current?.tableInit()}
				showTablePrice={Boolean(drawerConfig?.state?.processInstanceId)}
			></Approval>
		</>
	)
}

export default OrderDelivery
