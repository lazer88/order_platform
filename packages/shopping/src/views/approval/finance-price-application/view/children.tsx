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
	getIsAdjustPrice,
	getApprovalCenterSummary,
	getApprovalCenterPriceList,
	getApprovalCenterDetail,
} from '@/api/finance/price-apply'
import DetailConf from '@/views/finance/price-apply/components/detailConf'
import ProjectInformation from '@/views/finance/price-apply/components/project-information'
import ContractInformation from '@/views/finance/price-apply/components/contract-information'
import AdjustPriceRecord from './adjust-price-record/index'
import { todoTaskType, PContextProps, statusDataType, valInputType, querySelectType } from './interface'
import { AContext } from '@/components/approval'
import OperateModal from '@/views/finance/price-apply/components/operate-modal'
import ConstModules from '@/views/finance/price-apply/components/const.module.scss'
import { PAItem } from '@/views/finance/price-apply/components/interface'
import { getLatestRejectTaskByInstance } from '@/api/approval'
import { detailsInfo, dict } from './const'
import { isNumber } from '@shared/deps/lodash'

export default (props: Partial<PContextProps>) => {
	const { state: HistoryState } = useLocation()
	const isApprovalCenter = HistoryState?.processInstanceName && HistoryState?.businessKey
	const summaryFn = isApprovalCenter ? getApprovalCenterSummary : getApprovalSummary
	const priceListFn = isApprovalCenter ? getApprovalCenterPriceList : getApprovalPriceList
	const detailFn = isApprovalCenter ? getApprovalCenterDetail : getApprovalDetail

	const hisPriceId = HistoryState?.businessKey ?? HistoryState?.id ?? 0
	const {
		taskId,
		taskKey,
		processInstanceId,
		onAsyncInit,
		getTaskInfo,
		onCancel,
		getApprovalParams,
		toggle,
	} = useContext(AContext)
	const { onUpdateConfig } = props
	const [form] = Form.useForm()

	const [todoTask, setTodoTask] = useState<Partial<todoTaskType>>({})
	const [rowSelect, setRowSelect] = useState<PAItem[]>([])

	const [queryData, setQueryData] = useSetState<any>({
		data: {},
		projectDetailState: {}, // 项目信息
		contractDetailState: {}, // 合同信息
		contractTable: [], // 合同履约条款
		recordData: [], // 修改记录
	})

	const [statusData, setStatusData] = useSetState<statusDataType>({
		submitLoading: false,
		valInput: {
			validityDuration: 0,
			correspondingBusinessDept: 0,
			contractOption: 0,
			isCompanySpecialApproval: undefined,
		},
		modalData: {
			visible: false,
			operateType: '',
			id: 0,
			failData: { title: '', msg: '', warningMsg: '' }
		},
		querySelect: {
			showQuery: false,
			rowList: []
		},
		paramsForSubmit: {}
	})

	const itemsTabs = () => {
		const children_ShooseCommodity = useMemo(() => {
			return <ShooseCommodity
				dict={dict}
				setRowSelect={setRowSelect}
				rowSelect={rowSelect}
				detail={queryData?.data}
				status={queryData?.data?.status}
				querySelect={statusData?.querySelect}
				setQuerySelect={(val: querySelectType) => setStatusData({
					querySelect: val
				})}
				todoTask={todoTask}
				form={form}
			/>
		}, [rowSelect, statusData?.querySelect, todoTask, queryData, dict])
		const list = [
			{
				key: '1',
				label: '价格清单',
				children: (
					<div>
						{children_ShooseCommodity}
					</div>
				)
			}]
		if (queryData?.data?.nature === 1 && visibleFieldTags(todoTask, 'modificationLog')) {
			list.push({
				key: '2',
				label: '修改记录',
				children: <ModifyRecord recordData={queryData?.recordData} dict={dict} />
			})
		}
		if (queryData?.data?.projectId) {
			list.push({
				key: '5',
				label: '项目信息',
				children: <ProjectInformation
					detailState={queryData?.projectDetailState}
					dict={dict}
					fromType='price-apply-approve' />
			})
		}
		if (queryData?.data?.nature === 1 && visibleFieldTags(todoTask, 'contractOption') && queryData?.data?.contractId) {
			list.push({
				key: '6',
				label: '合同信息',
				children: (
					<ContractInformation
						detail={queryData?.data}
						detailState={queryData?.contractDetailState}
						contractTable={queryData?.contractTable}
						dict={dict}
					/>
				)
			})
		}
		if (queryData?.data?.nature === 1 && todoTask?.visibleFieldTags?.includes('adjustPriceRecord')) {
			list.push({
				key: '7',
				label: '调价记录',
				children: <AdjustPriceRecord type={1} hisPriceId={hisPriceId} />
			})
		}
		if (queryData?.data?.nature === 1 && todoTask?.visibleFieldTags?.includes('purchasePriceAdjustRecord')) {
			list.push({
				key: '8',
				label: '采购价调整记录',
				children: <AdjustPriceRecord type={2} hisPriceId={hisPriceId} />
			})
		}
		return list
	}
	const info = useMemoizedFn(async () => {
		toggle?.()
		let isNoPermission = false // 数据权限
		// 简要信息
		const queryDataObject: any = {
			data: {},
			projectDetailState: {},
			contractDetailState: {},
			todoTask: {}
		}
		hisPriceId > 0 &&
			(await summaryFn(Number(hisPriceId))
				.then(async res => {
					// 详细信息
					await detailFn(Number(hisPriceId)).then(({ data }) => {
						queryDataObject.data = {
							...data,
							...res.data,
							productLineValues: dict.commodity_product_line_value[data.productLineValue] ?? ' '
						}
					})
					if (res.data.projectId) {
						// 项目信息
						await getProjectInfoByParam({ id: res.data.projectId }).then(res_a => {
							associations(Number(hisPriceId)).then(res_b => {
								queryDataObject.projectDetailState = {
									...res_a.data,
									...res_b.data
								}
							})
						})
					}
					if (res.data.contractId) {
						// 合同信息
						await getContractInfo(res.data.contractId).then(res_c => {
							queryDataObject.contractDetailState = res_c.data
						})
						await getContractInfoDetails(res.data.contractId).then(res_d => {
							queryDataObject.contractTable = res_d.data.performanceClauseList ?? []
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
		hisPriceId > 0 &&
			(await priceListFn(Number(hisPriceId)).then(({ data }) => {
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
			}))
		// 修改记录
		hisPriceId > 0 &&
			(await getModificationHistory(Number(hisPriceId)).then(({ data }) => {
				queryDataObject.recordData = data
			}))

		setQueryData(queryDataObject)

		// 审批相关权限及数据
		if ((queryDataObject?.data?.nature === 1 && queryDataObject?.data?.status === 23) || queryDataObject?.data?.nature === 2) {
			getTaskInfo?.()
		}
		onAsyncInit?.().finally(() => {
			toggle?.()
		})
	})

	const getErr = useMemoizedFn((err: any, params?: object) => {
		setStatusData({ submitLoading: false })
		if (err.response?.data?.popupType == 2 || err.popupType == 2) {
			if (err.code === 'G2871') {
				const { type, msg, failedCommodityList = [] } = err.data ?? {}
				if (type === 1) {
					setStatusData({
						modalData: {
							visible: true,
							operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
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
						}
					})
					if (failedCommodityList?.length) {
						const commodList = failedCommodityList
							?.filter((i: { reason: string }) => i.reason === '调整单价不能小于出厂价')
							?.map((i: { priceListId: number }) => ({
								name: [i.priceListId, 'adjustPrice'],
								errors: ['不能小于出厂价']
							})) || [];
						if (commodList.length > 0) {
							form?.setFields(commodList)
						}
					}
				}
				if (type === 2) {
					setStatusData({
						paramsForSubmit: params ?? {}
					})
					setStatusData({
						modalData: {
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
						}
					})
				}
				if (type === 3) {
					setStatusData({
						modalData: {
							visible: true,
							operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
							failData: {
								type: '操作',
								title: '提交审批',
								msg: err.data?.msg || err.response?.data?.msg || err?.msg || '',
								warningMsg: '',
							}
						}
					})
				}
			} else {
				setStatusData({
					modalData: {
						visible: true,
						operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
						failData: {
							type: '操作',
							title: '提交审批',
							msg: err.data ? '以下商品无法提交，' : err.response?.data?.msg || err?.msg,
							warningMsg: '',
							table: err.data
								? err.data.map((i: any, index: number) => {
									return { ...i, id: index }
								})
								: ''
						}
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
					setStatusData({ submitLoading: false })
				}, 500);
			})
			.catch(err => {
				getErr(err)
			})
	})

	const onSubmit = useMemoizedFn(async () => {
		setStatusData({ submitLoading: true })
		getApprovalParams?.()
			.then(async value => {
				const checkList: Record<string, number | string>[] = []
				let isAdjustPrice = 0
				const { editableFieldTags } = todoTask
				const { actionType } = value ?? {}
				const { sceneType = '', contractOption = '', projectType = '', projectBusinessParameters = [], nature = '' } = queryData?.data ?? {}
				const { correspondingBusinessDept = '', validityDuration = '', isCompanySpecialApproval = '' } = statusData?.valInput ?? {}
				const { industryCategoryName = '', industrySegmentationName = '', isRenovationProject = '', strategicProjectParticipationMode = '', } = queryData?.projectDetailState ?? {}
				const isProject = [2, 5].includes(sceneType)
				const businessData: Record<string, any> = {
					// 业务科室
					correspondingBusinessDeptId: editableFieldTags?.includes('correspondingBusinessDept') ? correspondingBusinessDept : null,
					// 有效期
					validityDuration: editableFieldTags?.includes('validityDuration') ? validityDuration : null,
					// 合同类型
					contractOption: isProject && editableFieldTags?.includes('contractOption') && contractOption !== 1 ? contractOption : null,
					// 是否特批
					isCompanySpecialApproval: editableFieldTags?.includes('isCompanySpecialApproval') ? isCompanySpecialApproval : null,
					// 项目类型
					projectType: isProject ? projectType : null,
					// 项目行业分类
					industryCategory: isProject && projectBusinessParameters?.includes('industryCategoryId') ? industryCategoryName : null,
					// 项目行业细分
					industrySegmentation: isProject && projectBusinessParameters?.includes('industrySegmentationId') ? industrySegmentationName : null,
					// 战略项目总部参与方式
					strategicParticipationMode: isProject && projectBusinessParameters?.includes('strategicContractCode') ? strategicProjectParticipationMode : null,
					// 是否改造项目
					isRenovationProject: isProject && projectBusinessParameters?.includes('isRenovationProject') ? isRenovationProject : null,
					// 价格列表
					priceLists: rowSelect?.map(i => {
						checkList.push({ id: i.id, price: nature === 1 ? i.adjustPrice : i.estimatedPrice })
						let priceList: Record<string, string | number> = {}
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
						editableFieldTags?.includes('similarModel')
							? (priceList.similarModel = i.similarModel ?? '')
							: null
						editableFieldTags?.includes('similarCode')
							? (priceList.similarCode = i.similarCode ?? '')
							: null
						editableFieldTags?.includes('fixedUnitPrice')
							? (priceList.fixedUnitPrice = i.adjustPrice ?? '')
							: null;
						[5].includes(sceneType) && editableFieldTags?.includes('purchasePrice') ? priceList.purchasePrice = i.purchasePrice ?? '' : null
						return priceList
					})
				}

				// 是否调价
				await getIsAdjustPrice(checkList?.map((i) => { return { id: i.id, adjustPrice: i.price } })).then(({ data }) => {
					isAdjustPrice = data
				})
				const params = {
					...value,
					businessDataJson: JSON.stringify(businessData),
					variablesMap: {
						...(nature === 1 && editableFieldTags?.includes('adjustPrice') ? { isAdjustPrice: isAdjustPrice } : {}),
						...(isProject ?
							{
								projectType: businessData.projectType,
								industryCategory: businessData.industryCategory,
								industrySegmentation: businessData.industrySegmentation,
								strategicParticipationMode: businessData.strategicParticipationMode,
								isRenovationProject: businessData.isRenovationProject,
							} :
							{}
						),
					},
				}
				if (actionType === 1) {
					if (!validityDuration && editableFieldTags?.includes('validityDuration')) {
						message.error('请填写价格有效期')
						setStatusData({ submitLoading: false })
						return
					}
					if (
						nature === 1 &&
						!isProject &&
						!correspondingBusinessDept &&
						editableFieldTags?.includes('correspondingBusinessDept')
					) {
						message.error('请选择业务科室')
						setStatusData({ submitLoading: false })
						return
					}
					if (nature === 1 && !isNumber(isCompanySpecialApproval) && editableFieldTags?.includes('isCompanySpecialApproval')) {
						message.error('请选择是否公司特批')
						setStatusData({ submitLoading: false })
						return
					}
					await form
						?.validateFields()
						.then(val => {
							// 校验-【调整单价】|【业务科室】|【项目行业分类】提示弹窗-通过
							approvalsCheck({
								id: Number(hisPriceId || 0),
								nature: nature || 0,
								sceneType: sceneType || 0,
								actionType: actionType || 0,
								// 无权限为空
								priceList: (
									(nature === 1 && editableFieldTags?.includes('adjustPrice')) ||
									(nature === 2 && editableFieldTags?.includes('estimatedUnitPrice'))
								) ? checkList : []
							})
								.then(res => {
									onSubmitFn(params)
								})
								.catch(err => {
									getErr(err, params)
								})
						})
						.catch(() => {
							message.error('请填写价格清单')
							setStatusData({ submitLoading: false })
						})
				} else {
					// 校验-【调整单价】|【业务科室】|【项目行业分类】提示弹窗-驳回
					approvalsCheck({
						id: Number(hisPriceId || 0),
						actionType: actionType || 0,
					})
						.then(res => {
							onSubmitFn(params)
						})
						.catch(err => {
							getErr(err, params)
						})
				}
			})
			.catch(err => {
				err?.errorFields?.[0].errors && message.error(err?.errorFields?.[0].errors)
				setStatusData({ submitLoading: false })
			})
	})

	const setOnUpdateConfig = useMemoizedFn((loading: boolean, summaryData?: any) => {
		const nature = summaryData?.nature || queryData?.data?.nature
		const status = summaryData?.status || queryData?.data?.status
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
	// const totalTodotask = [
	// 	"similarCode",
	// 	"correspondingBusinessDept",
	// 	"similarModel",
	// 	"validityDuration",
	// 	"purchasePrice",
	// 	"adjustPrice",
	// 	"resourceCategory",
	// 	"contractOption",
	// 	"declarationType",
	// 	"fixedUnitPrice",
	// 	"adjustPriceRecord",
	// 	"purchasePriceAdjustRecord",
	// 	"initialPurchasePrice",
	// 	"approvedUnitPrice",
	// 	"contractUnitPrice",
	// 	"executorUnitPrice",
	// 	"factoryPrice",
	// 	"standardPrice",
	// 	"modificationLog",
	// 	"applicationUnitPrice"
	// ]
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
					// editableFieldTags: totalTodotask,
					// visibleFieldTags: totalTodotask,
				})

			})
		}
	})

	useEffect(() => {
		info()
	}, [])

	useEffect(getTodoTask, [processInstanceId])

	useEffect(() => { setOnUpdateConfig(statusData?.submitLoading) }, [statusData?.valInput, rowSelect, todoTask, processInstanceId, queryData, statusData?.submitLoading])

	useEffect(() => {
		if (processInstanceId && Object.keys(queryData?.data).length > 0) {
			const isInstance = queryData?.data?.nature === 1 ? (queryData?.data?.status === 23 ? true : false) : true
			if (isInstance) {
				getTaskInfo?.()
			}
		}
	}, [processInstanceId, queryData])

	useEffect(() => {
		if (todoTask && rowSelect.length && queryData.data) {
			const lists: any = {}
			setRowSelect(
				rowSelect?.map((i: any) => {
					const adjustPrice = todoTask?.editableFieldTags?.includes('adjustPrice')
						? i.adjustPrice
							? i.adjustPrice
							: i.applicationUnitPrice
						: i.adjustPrice
					const declarationType =
						queryData?.data?.sceneType === 5 && todoTask?.editableFieldTags?.includes('declarationType') && !i.declarationType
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
	}, [todoTask, queryData?.data])

	return (
		<div style={{ marginRight: '4px' }}>
			<div className={modules.operation} style={{ marginLeft: '16px' }}>
				<span className={modules.headName}>价格单号 : {`${queryData?.data?.code ?? ''}`}</span>
				{queryData?.data?.nature === 2 && (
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
									? showStringByLength(queryData?.data?.[item.value] ?? '', item.len ?? 12)
									: queryData?.data?.[item.value] ?? ''}
							</div>
						</div>
					)
					return !(item.name === '所属人' && queryData?.data?.nature === 1) ? info : null
				})}
			</div>
			<DetailConf
				detailState={queryData?.data}
				todoTask={todoTask}
				valInput={statusData?.valInput}
				setValInput={(val: valInputType) => setStatusData({
					valInput: val
				})}
				dict={dict}
			/>
			<div className={modules['details-content']}>
				<Tabs defaultActiveKey="1" items={itemsTabs()}></Tabs>
			</div>
			<OperateModal
				{...statusData.modalData}
				onClose={() => {
					setStatusData({
						modalData: {
							...statusData.modalData,
							visible: false,
							num: undefined,
							operateType: ''
						}
					})
				}}
				submit={() => {
					onSubmitFn(statusData?.paramsForSubmit)
				}}
			/>
		</div>
	)
}
