import { useMemoizedFn, useSetState } from 'ahooks'
import { ModalTypeEnum, lodashToFixed, visibleFieldTags } from '@/views/finance/price-apply/components/const'
import modules from './index.module.scss'
import ShooseCommodity from '@/views/finance/price-apply/components/shoose-commodity'
import { useState, useEffect, useContext } from 'react'
import { Form, Tabs, message } from 'antd'
import ModifyRecord from '@/views/finance/price-apply/components/modify-record'
import { getDictDetails, showStringByLength } from '@/utils/common'
import { useLocation, useNavigate } from 'react-router-dom'
import {
	associations,
	completeTask,
	getContractInfo,
	getContractInfoDetails,
	getApprovalDetail,
	getApprovalPriceList,
	getModificationHistory,
	getProjectInfoByParam,
	queryTaskFormFieldPermission,
	approvalsCheck,
	getApprovalSummary,
	getIsAdjustPrice
} from '@/api/finance/price-apply'
import DetailConf from '@/views/finance/price-apply/components/detailConf'
import ProjectInformation from '@/views/finance/price-apply/components/project-information'
import ContractInformation from '@/views/finance/price-apply/components/contract-information'
import AdjustPriceRecord from './adjust-price-record/index'
import { todoTaskType, PContextProps } from './interface'
import { AContext } from '@/components/approval'
import OperateModal from '@/views/finance/price-apply/components/operate-modal'
import { ObjectMapStructure } from '@/utils/dict.handler'
import ConstModules from '@/views/finance/price-apply/components/const.module.scss'
import { modalDataType, PAItem } from '@/views/finance/price-apply/components/interface'
import { getLatestRejectTaskByInstance } from '@/api/approval'

const dict = await getDictDetails(
	`
finance_price_application_status,finance_price_application_scene_type,commodity_product_line_value,
commodity_attribute,finance_price_application_modification_type,oppty_cross_regional_approval_result,
oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,
finance_price_application_contract_option,contract_performance_clause_settlement_method,contract_terms_type,
finance_price_application_declaration_type,finance_price_application_resource_category
`,
	false,
	ObjectMapStructure
)

export default (props: Partial<PContextProps>) => {
	const { state: HistoryState } = useLocation()
	const HisPriceId = HistoryState?.businessKey ?? HistoryState?.id ?? 0
	const {
		taskId,
		taskKey,
		processInstanceId,
		onAsyncInit,
		getTaskInfo,
		onCancel,
		getApprovalParams,
	} = useContext(AContext)
	const { onUpdateConfig } = props
	const [status, setStatus] = useState(0)
	const [form] = Form.useForm()

	const [changeRow, setChangeRow] = useSetState({ list: false, todoTask: false, detail: false })

	const navigate = useNavigate()

	const [valInput, setValInput] = useState({
		validityDuration: 0,
		correspondingBusinessDept: 0,
		contractOption: 0
	})

	const [todoTask, setTodoTask] = useSetState<Partial<todoTaskType>>({})
	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '', msg: '', warningMsg: '' }
	})
	const [detailState, setDetailState] = useSetState<any>({})
	// 项目信息
	const [projectDetailState, setProjectDetailState] = useState({})
	// 合同信息
	const [contractDetailState, setContractDetailState] = useState({})
	// 合同履约条款
	const [contractTable, setContractTable] = useState<any>([])
	// 简要信息
	const detailsInfo = [
		{ name: '创建人', value: 'createdByName', type: 1, len: 5 },
		{ name: '申请方', value: 'applicantName', type: 2, len: 12 },
		{ name: '受理方', value: 'receiverCompanyName', type: 2, len: 12 },
		{ name: '所属人', value: 'ownerName', type: 1, len: 5 },
		{ name: '创建时间', value: 'createdTime', type: 4 },
		{ name: '申请时间', value: 'applicationTime', type: 4 },
		{ name: '产品线', value: 'productLineValues', type: 3 }
	]
	// 产品线
	const [productType, setProductType] = useState('')
	// 选择商品
	const [rowSelect, setRowSelect] = useState<PAItem[]>([])
	const [chooseVisible, setChooseVisible] = useState<boolean>(false)
	const [submitLoading, setSubmitLoading] = useState<boolean>(false)
	const [recordData, setRecordData] = useState([])
	const [querySelect, setQuerySelect] = useState<{ showQuery: boolean; rowList: PAItem[] }>({
		showQuery: false,
		rowList: []
	})
	const [paramsForSubmit, setParamsForSubmit] = useState({})
	const itemsTabs = () => {
		const list = [
			{
				key: '1',
				label: '价格清单',
				children: (
					<div>
						<ShooseCommodity
							dict={dict}
							setRowSelect={setRowSelect}
							rowSelect={rowSelect}
							productType={productType}
							setChooseVisible={setChooseVisible}
							detail={detailState}
							status={status}
							querySelect={querySelect}
							setQuerySelect={setQuerySelect}
							todoTask={todoTask}
							form={form}
						/>
					</div>
				)
			}]
		// {
		//     key: '3',
		//     label: '详细信息',
		//     children: <DetailConf detailState={detailState} dict={dict} />
		// },
		if (detailState.nature === 1 && visibleFieldTags(todoTask, 'modificationLog')) {
			list.push({
				key: '2',
				label: '修改记录',
				children: <ModifyRecord recordData={recordData} dict={dict} />
			})
		}
		if (detailState.projectId) {
			list.push({
				key: '5',
				label: '项目信息',
				children: <ProjectInformation detailState={projectDetailState} dict={dict} />
			})
		}
		if (detailState.nature === 1 && visibleFieldTags(todoTask, 'contractOption') && detailState.contractId) {
			list.push({
				key: '6',
				label: '合同信息',
				children: (
					<ContractInformation
						detail={detailState}
						detailState={contractDetailState}
						contractTable={contractTable}
						dict={dict}
					/>
				)
			})
		}
		if (detailState.nature === 1 && todoTask?.visibleFieldTags?.includes('adjustPriceRecord')) {
			list.push({
				key: '7',
				label: '调价记录',
				children: <AdjustPriceRecord type={1} HisPriceId={HisPriceId} />
			})
		}
		if (detailState.nature === 1 && todoTask?.visibleFieldTags?.includes('purchasePriceAdjustRecord')) {
			list.push({
				key: '8',
				label: '采购价调整记录',
				children: <AdjustPriceRecord type={2} HisPriceId={HisPriceId} />
			})
		}
		return list
	}
	const info = useMemoizedFn(async () => {
		let summaryData: any = {}
		let isNoPermission = false // 数据权限
		// 简要信息
		HisPriceId > 0 &&
			(await getApprovalSummary(Number(HisPriceId))
				.then(async res => {
					summaryData = res.data
					// 详细信息
					await getApprovalDetail(Number(HisPriceId)).then(({ data }) => {
						setDetailState({
							...data,
							...res.data,
							productLineValues: dict.commodity_product_line_value[data.productLineValue] ?? ' '
						})
						setTimeout(() => {
							setChangeRow({ detail: true })
						}, 200)
						setStatus(res.data.status)
					})
					if (res.data.projectId) {
						// 项目信息
						await getProjectInfoByParam({ id: res.data.projectId }).then(ress => {
							associations(Number(HisPriceId)).then(res_a => {
								setProjectDetailState({
									...ress.data,
									...res_a.data
								})
							})
						})
					}
					if (res.data.contractId) {
						// 合同信息
						await getContractInfo(res.data.contractId).then(ress => {
							setContractDetailState(ress.data)
						})
						await getContractInfoDetails(res.data.contractId).then(ress => {
							setContractTable(ress.data.performanceClauseList ?? [])
						})
					}
				})
				.catch(err => {
					if (err?.response?.data?.msg === '无此数据权限') {
						isNoPermission = true
					}
				}))
		if (isNoPermission) {
			return
		}
		// 价格清单
		HisPriceId > 0 &&
			(await getApprovalPriceList(Number(HisPriceId)).then(({ data }) => {
				const lists: any = {}
				const list: any = []
				data?.map((i: any) => {
					lists[i.id] = {
						adjustPrice: i.adjustPrice,
						estimatedPrice: i.estimatedUnitPrice ?? '',
						declarationType: i.declarationType?.toString(),
						resourceCategory: i.resourceCategory?.toString(),
						similarCode: i.similarCode,
						similarModel: i.similarModel,
						purchasePrice: i.formalPurchasePrice || '',
					}
					list.push({
						...i,
						adjustPrice: i.adjustPrice,
						estimatedPrice: i.estimatedUnitPrice,
						totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
						totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
						key: i.id,
						orderInfoId: i.orderId ?? null,
						orderInfoCode: i.orderCode ?? null,
						policyPriceId: i.commodityPriceId ?? '',
						policyPriceName: i.commodityPriceName ?? '',
						availablePolicyNum: i.availablePolicyCount ? Number(i.availablePolicyCount) : '',
						numConfig: i.limited ?? '',
						declarationType: i.declarationType?.toString(),
						resourceCategory: i.resourceCategory?.toString(),
						fixedUnitPrice: i.fixedUnitPrice,
						purchasePrice: i.formalPurchasePrice || '',
						priceType: 'get'
					})
				})
				setRowSelect(list)
				form?.setFieldsValue(lists)
				setTimeout(() => {
					setChangeRow({ list: true })
				}, 200)
			}))
		// 修改记录
		HisPriceId > 0 &&
			(await getModificationHistory(Number(HisPriceId)).then(({ data }) => {
				setRecordData(data)
			}))
		// 审批相关权限及数据
		onAsyncInit?.()
	})
	useEffect(() => {
		info()
	}, [])
	const getErr = useMemoizedFn((err: any, params?: any) => {
		if (err.response?.data?.popupType == 2 || err.popupType == 2) {
			if (err.code === 'G2871') {
				const { type, msg, failedCommodityList = [] } = err.data ?? {}
				if (type === 1) {
					setModalData({
						visible: true,
						operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
						failData: {
							type: '操作',
							title: '审批价格申请',
							msg: msg,
							warningMsg: '',
							table:
								failedCommodityList?.length > 0
									? failedCommodityList?.map((i: any, index: number) => {
										return { ...i, id: index }
									})
									: ''
						}
					})
					if (failedCommodityList?.length) {
						const commodList = failedCommodityList?.map((i: any) => {
							if (i.reason === '调整单价不能小于出厂价') {
								return { name: [i.priceListId, 'adjustPrice'], errors: ['不能小于出厂价'] }
							}
						})
						form?.setFields(commodList)
					}
				}
				if (type === 2) {
					setParamsForSubmit(params)
					setModalData({
						visible: true,
						operateType: ModalTypeEnum.CURRENT,
						failData: {
							title: '审批确认',
							descriptionTitle: '审批价格申请',
							msg: msg,
							warningMsg: '请确认，是否继续',
							cancelButtonProps: {
								show: true
							},
							okButtonProps: {
								show: true,
								value: '继续提交'
							}
						}
					})
				}
			} else {
				setModalData({
					visible: true,
					operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
					failData: {
						type: '操作',
						title: '审批价格申请',
						msg: err.data ? '以下商品无法提交，' : err.response?.data?.msg || err?.msg,
						warningMsg: '',
						table: err.data
							? err.data.map((i: any, index: number) => {
								return { ...i, id: index }
							})
							: ''
					}
				})
			}
		}
		setSubmitLoading(false)
	})
	const onSubmitFn = useMemoizedFn((params: object) => {
		completeTask(params)
			.then(() => {
				message.success('提交成功')
				onCancel?.()
				setTimeout(() => {
					setSubmitLoading(false)
				}, 500);
			})
			.catch(err => {
				getErr(err)
			})
	})

	const onSubmit = useMemoizedFn(async () => {
		setSubmitLoading(true)
		getApprovalParams?.()
			.then(async value => {
				const { actionType } = value ?? {}
				const businessData: any = {}
				const checkList: Record<string, number | string>[] = []
				let isAdjustPrice = 0
				todoTask?.editableFieldTags?.includes('correspondingBusinessDept') ? (businessData.correspondingBusinessDeptId = valInput.correspondingBusinessDept) : null;
				todoTask?.editableFieldTags?.includes('validityDuration') ? (businessData.validityDuration = valInput.validityDuration) : null;
				[2, 5].includes(detailState?.sceneType) && todoTask?.editableFieldTags?.includes('contractOption') && detailState.contractOption !== 1 ? (businessData.contractOption = valInput.contractOption) : null;
				businessData.priceLists = rowSelect?.map(i => {
					checkList.push({ id: i.id, price: detailState?.nature === 1 ? i.adjustPrice : i.estimatedPrice })
					let priceList: Record<string, string | number> = {}
					priceList.id = i.id
					detailState?.nature === 1 && todoTask?.editableFieldTags?.includes('adjustPrice')
						? (priceList.adjustPrice = i.adjustPrice)
						: null
					detailState?.nature === 2 && todoTask?.editableFieldTags?.includes('estimatedUnitPrice')
						? (priceList.estimatedUnitPrice = i.estimatedPrice)
						: null
					todoTask?.editableFieldTags?.includes('declarationType')
						? (priceList.declarationType = i.declarationType ?? '')
						: null
					todoTask?.editableFieldTags?.includes('resourceCategory')
						? (priceList.resourceCategory = i.resourceCategory ?? '')
						: null
					todoTask?.editableFieldTags?.includes('similarModel')
						? (priceList.similarModel = i.similarModel ?? '')
						: null
					todoTask?.editableFieldTags?.includes('similarCode')
						? (priceList.similarCode = i.similarCode ?? '')
						: null
					todoTask?.editableFieldTags?.includes('fixedUnitPrice')
						? (priceList.fixedUnitPrice = i.adjustPrice ?? '')
						: null;
					[5].includes(detailState?.sceneType) && todoTask?.editableFieldTags?.includes('purchasePrice') ? priceList.purchasePrice = i.purchasePrice ?? '' : null
					return priceList
				})
				// 是否调价
				await getIsAdjustPrice(checkList?.map((i) => { return { id: i.id, adjustPrice: i.price } })).then(({ data }) => {
					isAdjustPrice = data
				})
				const params = {
					...value,
					businessDataJson: JSON.stringify(businessData),
					variablesMap: detailState?.nature === 1 && todoTask?.editableFieldTags?.includes('adjustPrice')
						? { isAdjustPrice: isAdjustPrice }
						: null
				}
				if (actionType === 1) {
					if (!valInput.validityDuration && todoTask?.editableFieldTags?.includes('validityDuration')) {
						message.error('请填写价格有效期')
						setSubmitLoading(false)
						return
					}
					if (
						detailState?.nature === 1 &&
						![2, 5].includes(detailState?.sceneType) &&
						!valInput.correspondingBusinessDept &&
						todoTask?.editableFieldTags?.includes('correspondingBusinessDept')
					) {
						message.error('请选择业务科室')
						setSubmitLoading(false)
						return
					}
					await form
						?.validateFields()
						.then(val => {
							if (
								(detailState?.sceneType === 5 &&
									detailState?.nature === 1 &&
									todoTask?.editableFieldTags?.includes('adjustPrice')) ||
								(detailState?.sceneType === 5 &&
									detailState?.nature === 2 &&
									todoTask?.editableFieldTags?.includes('estimatedUnitPrice')) ||
								(detailState?.nature === 1 && todoTask?.editableFieldTags?.includes('adjustPrice'))
							) {
								approvalsCheck({
									id: Number(HisPriceId),
									nature: detailState?.nature,
									sceneType: detailState?.sceneType,
									priceList: checkList
								})
									.then(res => {
										onSubmitFn(params)
									})
									.catch(err => {
										getErr(err, params)
									})
							} else {
								onSubmitFn(params)
							}
						})
						.catch(() => {
							message.error('请填写价格清单')
							setSubmitLoading(false)
						})
				} else {
					onSubmitFn(params)
				}
			})
			.catch(err => {
				err?.errorFields?.[0].errors && message.error(err?.errorFields?.[0].errors)
				setSubmitLoading(false)
			})
	})

	const setOnUpdateConfig = useMemoizedFn((loading: boolean, summaryData?: any) => {
		const nature = summaryData?.nature || detailState.nature
		const status = summaryData?.status || detailState.status
		const showTaskInfo = nature === 1 ? (status === 23 ? true : false) : true
		let see = nature === 1 && status === 23
		const params = taskKey
			? {
				okButtonProps: {
					onClick: onSubmit,
					loading: loading
				},
				cancelButtonProps: {
					value: undefined
				},
				showTaskInfo: showTaskInfo,
				getTaskListPage: see ? getLatestRejectTaskByInstance : void 0
			}
			: {
				okButtonProps: {
					onClick: onSubmit,
					show: false
				},
				cancelButtonProps: {
					value: '关闭'
				},
				showTaskInfo: showTaskInfo,
				getTaskListPage: see ? getLatestRejectTaskByInstance : void 0
			}
		onUpdateConfig?.(params)
	})

	const getTodoTask = useMemoizedFn(() => {
		if (processInstanceId) {
			queryTaskFormFieldPermission({
				processInstanceId,
				taskKey
			}).then(({ data }) => {
				const { invisibleFieldTags, uneditableFieldTags, visibleFieldTags, editableFieldTags } = data
				setTodoTask({
					taskId,
					taskKey,
					invisibleFieldTags,
					uneditableFieldTags,
					visibleFieldTags,
					editableFieldTags
				})
				setTimeout(() => {
					setChangeRow({ todoTask: true })
				}, 200)
			})
		}
	})

	useEffect(getTodoTask, [processInstanceId])

	useEffect(() => { setOnUpdateConfig(submitLoading) }, [valInput, rowSelect, todoTask, submitLoading])

	useEffect(() => {
		if (processInstanceId && Object.keys(detailState).length > 0) {
			const isInstance = detailState.nature === 1 ? (detailState.status === 23 ? true : false) : true
			if (isInstance) {
				getTaskInfo?.()
			}
		}
	}, [processInstanceId, detailState])

	useEffect(() => {
		if (changeRow.todoTask && changeRow.list && changeRow.detail) {
			const lists: any = {}
			setRowSelect(
				rowSelect?.map((i: any) => {
					const adjustPrice = todoTask?.editableFieldTags?.includes('adjustPrice')
						? i.adjustPrice
							? i.adjustPrice
							: i.applicationUnitPrice
						: i.adjustPrice
					const declarationType =
						detailState.sceneType === 5 && todoTask?.editableFieldTags?.includes('declarationType') && !i.declarationType
							? '1'
							: i.declarationType
					lists[i.id] = {
						...i,
						adjustPrice,
						declarationType
					}
					return {
						...i,
						adjustPrice,
						declarationType
					}
				})
			)
			form?.setFieldsValue(lists)
		}
	}, [changeRow])

	return (
		<div style={{ marginRight: '4px' }}>
			<div className={modules.operation} style={{ marginLeft: '16px' }}>
				<span className={modules.headName}>价格单号 : {`${detailState.code ?? ''}`}</span>
				{detailState?.nature === 2 && (
					<span style={{ marginLeft: '6px' }} className={ConstModules.estimatedTip}>
						预估
					</span>
				)}
			</div>
			<div className={modules.info}>
				{detailsInfo.map((item, index) => {
					const info = (
						<div className={modules.layout} key={index}>
							<span className={modules['info-name']}>{item.name}</span>
							<div style={{ maxWidth: '350px' }} className={modules.value}>
								{item.len
									? showStringByLength(detailState[item.value], item.len ?? 12)
									: detailState[item.value] ?? ''}
							</div>
						</div>
					)
					return !(item.name === '所属人' && detailState?.nature === 1) ? info : null
				})}
			</div>
			<DetailConf
				detailState={detailState}
				todoTask={todoTask}
				valInput={valInput}
				setValInput={setValInput}
				dict={dict}
			/>
			<div className={modules['details-content']}>
				<Tabs defaultActiveKey="1" items={itemsTabs()}></Tabs>
			</div>
			<OperateModal
				{...modalData}
				onClose={() => {
					setModalData({ visible: false, operateType: '' })
				}}
				submit={() => {
					onSubmitFn(paramsForSubmit)
				}}
			/>
		</div>
	)
}
