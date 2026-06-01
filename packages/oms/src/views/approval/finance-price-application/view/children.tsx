import useLocation from '@/hooks/use-location'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { ModalTypeEnum, lodashToFixed, visibleFieldTags } from '@/views/finance/price-apply/components/const'
import modules from './index.module.scss'
import ShooseCommodity from '@/views/finance/price-apply/components/shoose-commodity'
import { useState, useEffect, useContext, useMemo } from '@shared/deps/react'
import { Form, Tabs, message } from '@shared/deps/antd'
import ModifyRecord from '@/views/finance/price-apply/components/modify-record'
import { showStringByLength } from '@/utils/common'

import {
	approvalsCheck,
	completeTask,
	getApprovalDetail,
	getApprovalPriceList,
	getContractInfo,
	getContractInfoDetails,
	getProjectInfoByParam,
	getApprovalSummary,
	queryTaskFormFieldPermission,
	getIsAdjustPrice,
	getApprovalSummaryContract,
	getApprovalPriceListContract,
	getApprovalDetailContract,
	getApprovalCenterSummaryContract,
	getApprovalCenterPriceListContract,
	getApprovalCenterDetailContract,
	getApprovalModificationHistory,
	getApprovalProjectsAssociations,
	getApprovalCenterProjectsAssociations,
	getApprovalCenterModificationHistory,
	getApprovalCenterSummary,
	getApprovalCenterPriceList,
	getApprovalCenterDetail
} from '@/api/finance/price-apply'
import DetailConf from '@/views/finance/price-apply/components/detailConf'
import ProjectInformation from '@/views/finance/price-apply/components/project-information'
import ContractInformation from '@/views/finance/price-apply/components/contract-information'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { PContextProps } from './interface'
import OperateModal from '@/views/finance/price-apply/components/operate-modal'
import { AContext } from '@/components/approval'
import _, { isNumber } from '@shared/deps/lodash'
import ConstModules from '@/views/finance/price-apply/components/const.module.scss'
import { Item, modalDataType, todoTaskType } from '@/views/finance/price-apply/components/interface'
import AdjustPriceRecord from '@/views/approval/finance-price-application/view/adjust-price-record'

const dict = await DictHandler(
	`
finance_price_application_status,finance_price_application_scene_type,commodity_product_line_value,
commodity_attribute,finance_price_application_modification_type,oppty_cross_regional_approval_result,
oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,
finance_price_application_contract_option,contract_performance_clause_settlement_method,contract_terms_type,
finance_price_application_declaration_type,finance_price_application_resource_category,finance_price_application_contract_record_operation,
oppty_participation_mode,finance_forecast_quotation_scene_type
`,
	{ structure: STRUCTURE.OBJECT_MAP }
)

export default (props: Partial<PContextProps>) => {
	const {
		taskId,
		taskKey,
		taskName,
		processInstanceId,
		toggle,
		onAsyncInit,
		onCancel,
		onSetApprovalState,
		onParamsHandler
	} = useContext(AContext)
	const { onUpdateConfig } = props
	const { state: HistoryState, pathname } = useLocation()

	const HisPriceId = HistoryState?.businessKey ?? HistoryState?.id ?? 0
	const isContract = HistoryState?.tabKey === 'contract'
	const isApprovalCenterAndContract = HistoryState?.processInstanceName && HistoryState?.processInstanceName?.includes('合同生成价')
	// 合同生成价使用不同接口	区分审批中心和价格申请-合同生成价
	const { summaryFn, priceListFn, detailFn, historyFn, associationsFn } = useMemo(() => {
		if (HistoryState?.businessKey) {
			// 审批中心-合同生成价
			if (isApprovalCenterAndContract) {
				return {
					summaryFn: getApprovalCenterSummaryContract,
					priceListFn: getApprovalCenterPriceListContract,
					detailFn: getApprovalCenterDetailContract,
					historyFn: getApprovalCenterModificationHistory,
					associationsFn: getApprovalCenterProjectsAssociations,
				}
			}
			// 审批中心-普通价格申请
			return {
				summaryFn: getApprovalCenterSummary,
				priceListFn: getApprovalCenterPriceList,
				detailFn: getApprovalCenterDetail,
				historyFn: getApprovalCenterModificationHistory,
				associationsFn: getApprovalCenterProjectsAssociations,
			}
		} else {
			// 非审批中心-普通价格申请-合同tab
			if (isContract) {
				return {
					summaryFn: getApprovalSummaryContract,
					priceListFn: getApprovalPriceListContract,
					detailFn: getApprovalDetailContract,
					historyFn: getApprovalModificationHistory,
					associationsFn: getApprovalProjectsAssociations,
				}
			}
			// 非审批中心-普通价格申请-默认
			return {
				summaryFn: getApprovalSummary,
				priceListFn: getApprovalPriceList,
				detailFn: getApprovalDetail,
				historyFn: getApprovalModificationHistory,
				associationsFn: getApprovalProjectsAssociations,
			}
		}

	}, [isApprovalCenterAndContract, isContract])

	const [status, setStatus] = useState(0)
	const [form] = Form.useForm()

	const [changeRow, setChangeRow] = useSetState({ list: false, todoTask: false, detail: false, project: false })

	const [valInput, setValInput] = useState({
		validityDuration: 0,
		correspondingBusinessDept: 0,
		contractOption: 0,
		isCompanySpecialApproval: undefined
	})

	const [todoTask, setTodoTask] = useSetState<todoTaskType>({
		processInstanceId,
		taskId,
		taskName,
		taskKey
	})
	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '', msg: '', warningMsg: '', table: undefined }
	})
	const [detailState, setDetailState] = useSetState<any>({})
	// 项目信息
	const [projectDetailState, setProjectDetailState] = useState<Record<string, string>>({})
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
	const [productType, setProductType] = useState(1)
	// 选择商品
	const [rowSelect, setRowSelect] = useState<Item[]>([])
	const [chooseVisible, setChooseVisible] = useState<boolean>(false)
	const [recordData, setRecordData] = useState([])
	const [querySelect, setQuerySelect] = useState<{ showQuery: boolean; rowList: Item[] }>({
		showQuery: false,
		rowList: []
	})
	/** 审批确认弹窗二次提交时，用最新状态重新组装 businessData */
	const [pendingApprovalValue, setPendingApprovalValue] = useState<Record<string, any> | null>(null)

	const [submitLoading, setSubmitLoading] = useState<boolean>(false)

	const itemsTabs = useMemoizedFn(() => {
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
							// setChooseVisible={setChooseVisible}
							detail={detailState}
							status={status}
							querySelect={querySelect}
							setQuerySelect={setQuerySelect}
							todoTask={todoTask}
							form={form}
						/>
					</div>
				)
			}
			// {
			//     key: '3',
			//     label: '详细信息',
			//     children: <DetailConf detailState={detailState} dict={dict} />
			// },
		]
		// {
		// 	key: '2',
		// 	label: '修改记录',
		// 	children: <ModifyRecord recordData={recordData} dict={dict} />
		// }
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
	})
	const info = useMemoizedFn(async () => {
		toggle?.()
		// todoTask 由 getTodoTask 维护，不在此处重置，避免与权限接口竞态导致提交按钮一直 loading
		setChangeRow({ list: false, detail: false, project: false })
		setProjectDetailState({})
		// 简要信息
		let isNoPermission = false // 数据权限
		HisPriceId > 0 &&
			(await summaryFn(Number(HisPriceId))
				.then(async res => {
					// 详细信息
					await detailFn(Number(HisPriceId)).then(({ data }) => {
						setDetailState({
							...data,
							...res.data,
							productLineValues: dict.commodity_product_line_value?.[data.productLineValue] ?? ' '
						})
						setStatus(res.data.status)
						setTimeout(() => {
							setChangeRow({ detail: true })
						}, 200)
					})
					if (res.data.projectId) {
						// 项目信息
						try {
							const { data: projectData } = await getProjectInfoByParam({ id: res.data.projectId })
							const { data: associationsData } = await associationsFn(Number(HisPriceId))
							setProjectDetailState({
								...projectData,
								...associationsData
							})
						} catch {
							// 项目信息加载失败时不阻塞提交
						}
						setTimeout(() => {
							setChangeRow({ project: true })
						}, 200)
					} else {
						setChangeRow({ project: true })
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
			toggle?.()
			return
		}
		// 价格清单
		HisPriceId > 0 &&
			(await priceListFn(Number(HisPriceId)).then(({ data }) => {
				const lists: any = {}
				setRowSelect(
					data?.map((i: any) => {
						lists[i.id] = {
							adjustPrice: i.adjustPrice,
							estimatedPrice: i.estimatedUnitPrice ?? '',
							declarationType: i.declarationType?.toString(),
							resourceCategory: i.resourceCategory?.toString(),
							similarCode: i.similarCode,
							similarModel: i.similarModel,
							purchasePrice: i.formalPurchasePrice || ''
						}
						return {
							...i,
							adjustPrice: i.adjustPrice,
							totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
							totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
							key: i.id,
							orderInfoId: i.orderId ?? null,
							orderInfoCode: i.orderCode ?? null,
							policyPriceId: i.commodityPriceId ?? '',
							policyPriceName: i.commodityPriceName ?? '',
							availablePolicyNum: i.availablePolicyCount ? Number(i.availablePolicyCount) : '',
							numConfig: i.limited ?? '',
							estimatedPrice: i.estimatedUnitPrice,
							declarationType: i.declarationType?.toString(),
							resourceCategory: i.resourceCategory?.toString(),
							fixedUnitPrice: i.fixedUnitPrice,
							purchasePrice: i.formalPurchasePrice || ''
						}
					})
				)
				form?.setFieldsValue(lists)
				setTimeout(() => {
					setChangeRow({ list: true })
				}, 200)
			}))
		// 修改记录
		HisPriceId > 0 &&
			(await historyFn(Number(HisPriceId)).then(({ data }) => {
				setRecordData(data)
			}))
		// 审批相关权限及数据
		onAsyncInit?.().finally(() => {
			toggle?.()
		})
	})

	const getErr = useMemoizedFn(async (err: any, params?: any, approvalValue?: Record<string, any>) => {
		setSubmitLoading(false)
		if (err.response?.data?.popupType == 2 || err.popupType == 2) {
			if (err.code === 'G2871') {
				const { type, msg, failedCommodityList = [] } = err.data ?? {}
				if (type === 1) {
					setModalData({
						visible: true,
						operateType:
							failedCommodityList?.length > 0
								? ModalTypeEnum.OPERATE_FAIL
								: ModalTypeEnum.OPERATE_FAIL_TABLE,
						failData: {
							type: '操作',
							title: '提交审批',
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
						const commodList =
							failedCommodityList
								?.filter((i: { reason: string }) => i.reason === '调整单价不能小于出厂价')
								?.map((i: { priceListId: number }) => ({
									name: [i.priceListId, 'adjustPrice'],
									errors: ['不能小于出厂价']
								})) || []
						if (commodList.length > 0) {
							form?.setFields(commodList)
						}
					}
				}
				if (type === 2) {
					setPendingApprovalValue(approvalValue ?? null)
					setModalData({
						visible: true,
						operateType: ModalTypeEnum.CURRENT,
						failData: {
							title: '审批确认',
							descriptionTitle: '提交审批',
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
				if (type === 3) {
					setModalData({
						visible: true,
						operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
						failData: {
							title: '提交审批',
							msg: err.data?.msg || err.response?.data?.msg || err?.msg || ''
						}
					})
				}
			} else {
				setModalData({
					visible: true,
					operateType: err.data ? ModalTypeEnum.OPERATE_FAIL : ModalTypeEnum.OPERATE_FAIL_TABLE,
					failData: {
						title: err.data ? '操作失败' : '提交审批',
						type: '提交审批',
						msg: err.data ? '以下商品无法提交，' : err.response?.data?.msg || err?.msg,
						warningMsg: '',
						table: err.data
							? err.data.map((i: any, index: number) => {
								return { ...i, id: index }
							})
							: undefined
					}
				})
			}
		}
	})

	const onSubmitFn = useMemoizedFn((params: object) => {
		completeTask(params)
			.then(() => {
				message.success('提交成功')
				onCancel?.()
				setTimeout(() => {
					setSubmitLoading(false)
				}, 500)
			})
			.catch(err => {
				getErr(err, params)
			})
	})

	const buildSubmitParams = useMemoizedFn(async (value: Record<string, any>) => {
		const checkList: Record<string, number | string>[] = []
		let isAdjustPrice = 0
		const { editableFieldTags } = todoTask
		const { contractOption = '', nature = '' } = detailState ?? {}
		const sceneType = detailState?.sceneType
		const projectBusinessParameters = detailState?.projectBusinessParameters ?? []
		const resolvedProjectType = projectDetailState?.projectType ?? detailState?.projectType
		const { correspondingBusinessDept = '', validityDuration = '', isCompanySpecialApproval = '' } = valInput ?? {}
		const { industryCategoryName = '', industrySegmentationName = '', isRenovationProject = '', strategicProjectParticipationMode = '', } = projectDetailState ?? {}
		const isProject = [2, 5].includes(Number(sceneType ?? 0))
		const businessData: Record<string, any> = {
			correspondingBusinessDeptId: editableFieldTags?.includes('correspondingBusinessDept') ? correspondingBusinessDept : null,
			validityDuration: editableFieldTags?.includes('validityDuration') ? validityDuration : null,
			contractOption: isProject && editableFieldTags?.includes('contractOption') && contractOption !== 1 ? contractOption : null,
			isCompanySpecialApproval: editableFieldTags?.includes('isCompanySpecialApproval') ? isCompanySpecialApproval : null,
			projectType: isProject ? resolvedProjectType : null,
			industryCategory: isProject && projectBusinessParameters?.includes('industryCategoryId') ? industryCategoryName : null,
			industrySegmentation: isProject && projectBusinessParameters?.includes('industrySegmentationId') ? industrySegmentationName : null,
			strategicParticipationMode: isProject && projectBusinessParameters?.includes('strategicContractCode') ? strategicProjectParticipationMode : null,
			isRenovationProject: isProject && projectBusinessParameters?.includes('isRenovationProject') ? isRenovationProject : null,
			priceLists: rowSelect?.map(i => {
				const priceList: Record<string, string | number> = {}
				checkList.push({ id: i.id, price: detailState?.nature === 1 ? i.adjustPrice : i.estimatedPrice })
				priceList.id = i.id
				nature === 1 && editableFieldTags?.includes('adjustPrice')
					? (priceList.adjustPrice = i.adjustPrice)
					: null
				nature === 2 && editableFieldTags?.includes('estimatedUnitPrice')
					? (priceList.estimatedUnitPrice = i.estimatedPrice)
					: null
				editableFieldTags?.includes('declarationType')
					? (priceList.declarationType = i.declarationType ?? '')
					: null
				editableFieldTags?.includes('resourceCategory')
					? (priceList.resourceCategory = i.resourceCategory ?? '')
					: null
				editableFieldTags?.includes('similarModel') ? (priceList.similarModel = i.similarModel ?? '') : null
				editableFieldTags?.includes('similarCode') ? (priceList.similarCode = i.similarCode ?? '') : null
				editableFieldTags?.includes('fixedUnitPrice')
					? (priceList.fixedUnitPrice = i.adjustPrice ?? '')
					: null
				;[5].includes(Number(detailState?.sceneType ?? 0)) && editableFieldTags?.includes('purchasePrice')
					? (priceList.purchasePrice = i.purchasePrice ?? '')
					: null
				return priceList
			})
		}

		await getIsAdjustPrice(
			checkList?.map(i => {
				return { id: i.id, adjustPrice: i.price }
			})
		).then(({ data }) => {
			isAdjustPrice = data
		})

		const params = {
			...value,
			businessDataJson: JSON.stringify(businessData),
			variablesMap: {
				...(nature === 1 && editableFieldTags?.includes('adjustPrice')
					? { isAdjustPrice: isAdjustPrice }
					: {}),
				...(isProject
					? {
						projectType: businessData.projectType,
						industryCategory: businessData.industryCategory,
						industrySegmentation: businessData.industrySegmentation,
						strategicParticipationMode: businessData.strategicParticipationMode,
						isRenovationProject: businessData.isRenovationProject,
					}
					: {})
			}
		}

		return {
			params,
			checkList,
			actionType: value?.actionType,
			nature,
			sceneType,
			validityDuration,
			correspondingBusinessDept,
			isCompanySpecialApproval,
			isProject
		}
	})

	const externalSubmit = useMemoizedFn(async () => {
		setSubmitLoading(true)
		onSetApprovalState?.({ submit: true })
		onParamsHandler?.()
			.then(async value => {
				const {
					params,
					checkList,
					actionType,
					nature,
					sceneType,
					validityDuration,
					correspondingBusinessDept,
					isCompanySpecialApproval,
					isProject
				} = await buildSubmitParams(value)
				const { editableFieldTags } = todoTask

				if (actionType === 1) {
					if (!validityDuration && editableFieldTags?.includes('validityDuration')) {
						message.error('请填写价格有效期')
						setSubmitLoading(false)
						return
					}
					if (nature === 1 && !isProject && !correspondingBusinessDept && editableFieldTags?.includes('correspondingBusinessDept')) {
						message.error('请选择业务科室')
						setSubmitLoading(false)
						return
					}
					if (nature === 1 && !isNumber(isCompanySpecialApproval) && editableFieldTags?.includes('isCompanySpecialApproval')) {
						message.error('请选择是否公司特批')
						setSubmitLoading(false)
						return
					}
					form?.validateFields()
						.then(async (val) => {
							// 校验-【调整单价】|【业务科室】|【项目行业分类】提示弹窗
							await approvalsCheck({
								id: Number(HisPriceId),
								nature: nature,
								sceneType: sceneType,
								actionType: actionType,
								// 无权限为空
								priceList: (
									(nature === 1 && editableFieldTags?.includes('adjustPrice')) ||
									(nature === 2 && editableFieldTags?.includes('estimatedUnitPrice'))
								) ? checkList : []
							}).then(() => onSubmitFn(params)
							).catch((err) => getErr(err, params, value))
						})
						.catch((err) => {
							message.error('请填写价格清单')
							setSubmitLoading(false)
						})
				} else {
					approvalsCheck({
						id: Number(HisPriceId),
						actionType: value.actionType
					}).then(() => onSubmitFn(params)
					).catch((err) => getErr(err, params, value))
				}
			}).catch((err) => {
				err?.errorFields?.[0].errors && message.error(err?.errorFields?.[0].errors)
				setSubmitLoading(false)
			})
	})

	const isSubmitDataReady = useMemo(() => {
		if (!taskKey) return true
		if (Number(HisPriceId) > 0) {
			if (!detailState?.id || !changeRow.detail || !changeRow.list) return false
			if (processInstanceId && !changeRow.todoTask) return false
			const needsProjectData =
				[2, 5].includes(Number(detailState?.sceneType ?? 0)) && Boolean(detailState?.projectId)
			if (needsProjectData && !changeRow.project) return false
		}
		return true
	}, [
		taskKey,
		processInstanceId,
		HisPriceId,
		detailState?.id,
		detailState?.sceneType,
		detailState?.projectId,
		changeRow.detail,
		changeRow.list,
		changeRow.todoTask,
		changeRow.project
	])

	const setOnUpdateConfig = useMemoizedFn((loading?: boolean) => {
		const params = taskKey
			? {
				okButtonProps: {
					onClick: externalSubmit,
					loading: loading || !isSubmitDataReady,
				},
				cancelButtonProps: {
					value: undefined
				}
			}
			: {
				okButtonProps: {
					onClick: externalSubmit,
					show: false
				},
				cancelButtonProps: {
					value: '关闭'
				}
			}
		onUpdateConfig?.(params)
	})

	const getTodoTask = useMemoizedFn(() => {
		if (processInstanceId) {
			queryTaskFormFieldPermission({
				processInstanceId,
				taskKey
			})
				.then(({ data }) => {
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
				.catch(() => {
					// 权限接口失败时仍标记就绪，避免提交按钮一直 loading
					setChangeRow({ todoTask: true })
				})
		}
	})

	useEffect(() => {
		if (HisPriceId > 0) {
			info()
		}
	}, [HisPriceId])

	useEffect(() => {
		getTodoTask()
	}, [processInstanceId, taskKey])

	useEffect(() => {
		setOnUpdateConfig(submitLoading)
	}, [valInput, rowSelect, todoTask, submitLoading, detailState, projectDetailState, isSubmitDataReady])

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
						detailState.sceneType === 5 &&
							todoTask?.editableFieldTags?.includes('declarationType') &&
							!i.declarationType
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
		<div>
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
				todoTask={todoTask}
				setValInput={setValInput}
				valInput={valInput}
				detailState={detailState}
				dict={dict}
			/>
			{/* <Button onClick={() => {
				form?.setFields([{ name: [5531, 'adjustPrice'], errors: ['sdhagshgd'] }])
			}}>校验</Button> */}
			<div className={modules['details-content']}>
				<Tabs defaultActiveKey="1" items={itemsTabs()}></Tabs>
			</div>
			<OperateModal
				{...modalData}
				onClose={() => {
					setModalData({ visible: false, operateType: '' })
					setPendingApprovalValue(null)
				}}
				submit={async () => {
					if (!pendingApprovalValue) {
						return
					}
					setSubmitLoading(true)
					try {
						const { params } = await buildSubmitParams(pendingApprovalValue)
						onSubmitFn(params)
					} catch {
						setSubmitLoading(false)
					}
				}}
			/>
		</div>
	)
}
