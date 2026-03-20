import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { CN_RULES_BOOLEAN } from '@/const'
import { Button, Form, Input, Select, Space, Table, Tabs, Typography, message } from '@shared/deps/antd'
import { ModalTypeEnum, getOptionsValue, getOrderStatusColor, lodashToFixed } from '../components/const'
import modules from './index.module.scss'
import { useLocation, useNavigate } from 'react-router-dom'
import { useLocalStorageState, useMemoizedFn, useSetState, } from '@shared/deps/ahooks'
import ShooseCommodity from '../components/shoose-commodity'
import ShooseCommodityModal from '../components/shoose-commodity-modal'
import ScrollBar from 'react-custom-scrollbars'
import {
	associations,
	checkPriceCodeForEdit,
	getContractInfo,
	getContractInfoByProjectId,
	getContractInfoDetails,
	getCreate,
	getDetail,
	getModificationHistory,
	getPriceList,
	getProjectInfoByParam,
	getSubordinateOutletsList,
	getSummary,
	getSuperiorChannelOutletsRootOrgInfo,
	getUpdate,
	listCommodityPriceForPriceApplication
} from '@/api/finance/price-apply'
import { deepCopy, showStringByLength } from '@/utils/common'
import OperateModal from '../components/operate-modal'
import SelectModal from '../components/select-modal'
import SelectForecastModal from '../components/select-forecast'
import OrderCommodity from '../components/order-commodity'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import ProjectInformation from '../components/project-information'
import ContractInformation from '../components/contract-information'
import ModifyRecord from '../components/modify-record'
import { RangePickerProps } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import {
	conditionDataSourceType,
	conditionType,
	modalType,
	orderCommodityModalType,
	PAItem,
	querySelectType,
	selectModalType,
	statusDataType
} from '../components/interface'
import { ExclamationCircleFilled } from '@ant-design/icons'
import reactBus from '@/utils/react-bus'
import My_address from '../components/my_address'
import {
	detailsInfo,
	dict,
	getFileData,
	getTakeDeliveryAddressList,
	getTitleBar,
	RegExpRules,
	SiteInput
} from './const'

export default () => {
	const { state } = useLocation()
	const [form] = Form.useForm()
	const formRef = useRef<FormInstance>(null)
	const [paymentForm] = Form.useForm()
	const { user } = useSelector((store: StoreState) => store.counter)
	const navigate = useNavigate()
	const [customePageSize, setCustomePageSize] = useLocalStorageState<number | undefined>('CustomePageSize')

	const [requestData, setRequestData] = useSetState<any>({
		recordData: [],
		summary: {},
		projectDetailState: {},
		contractOptionList: [],
		contractDetailState: {},
		contractTable: [],
		outletsList: []
	})

	const [statusData, setStatusData] = useSetState<statusDataType>({
		supplier: 0, // 顶级组织ID
		productType: '', // 产品线
		sceneType: 0, // 场景类型
		querySelect: {
			// 表格查询
			showQuery: false,
			rowList: [],
			params: {}
		},
		chosenData: {
			label: '',
			value: 0,
			correspondingBusinessDeptName: '',
			correspondingBusinessDept: 0
		}
	})

	// 付款条件
	const [condition, setCondition] = useSetState<conditionType>({
		conditionDataSource: [], // data
		termOptions: [], // 条款
		termSelect: {}, // 已选择条款
		setTlementOptions: [] // 结算方式
	})

	// 价格清单
	const [rowSelect, setRowSelect] = useState<PAItem[]>([])

	// 缓存
	const [cachesData, setCachesData] = useSetState<any>({})

	const [modalStatus, setModalStatus] = useSetState<modalType>({
		chooseVisible: false,
		loading: false,
		selectModal: {
			type: 1, // 1-选择项目 2-选择政策 3-批量使用政策
			visible: false,
			id: 0,
			key: '',
			productionCodeId: 0,
			keyList: []
		},
		orderCommodityModal: {
			id: 0,
			visible: false,
			loading: false
		},
		operateModal: {
			visible: false,
			operateType: '',
			id: 0,
			failData: { title: '', msg: '', warningMsg: '' }
		},
		selectForecastModal: {
			id: 0,
			visible: false,
			commodityKeyList: []
		}
	})

	const modalAdd = useMemoizedFn(async (val: any) => {
		if (val?.type === 1) {
			if (val?.id) {
				formRef?.current?.setValues({
					projectId: val?.id,
					contractId: undefined
				})
				setCachesData({
					projectId_c: val?.id,
					projectName_c: val?.name,
					contractId_c: undefined
				})
				const requestDataObject = {
					contractOptionList: [],
					projectDetailState: {},
					outletsList: {}
				}
				await getContractInfoByProjectId(val?.id).then(res => {
					requestDataObject.contractOptionList = res?.data?.map((i: { contractName: string; id: string }) => {
						return { label: i.contractName, value: i.id }
					})
				})
				await getProjectInfoByParam({ id: val?.id }).then(res => {
					setStatusData({
						chosenData: {
							label: val.name,
							value: val.id,
							correspondingBusinessDeptName: res.data.correspondingBusinessDeptName,
							correspondingBusinessDept: res.data.correspondingBusinessDept
						}
					})
					formRef.current?.setValues({
						customerName: res.data.customerName ?? '--',
						correspondingBusinessDeptName: res.data.correspondingBusinessDeptName
					})
					requestDataObject.projectDetailState = { ...res.data, projectSetId: val.id }
				})
				await getSubordinateOutletsList({
					outletsId: user.outletsId ?? 0,
					saleSystemOrgId: user.currentOrgId ?? 0
				}).then(res => {
					let list: Record<string, object> = {}
					res.data?.map((i: { id: number }) => {
						list[i.id] = i
					})
					requestDataObject.outletsList = list
				})
				setRequestData({
					...requestData,
					...requestDataObject
				})
			}
			form?.resetFields()
			setRowSelect([])
		} else {
			const list: PAItem[] = []
			const formList: Record<string, PAItem[]> = {}
			const policyList: Record<string, PAItem[]> = {}
			delete val.id
			val.priceCommodityVOList?.map((i: PAItem) => {
				policyList[i.productionCodeId ? i.productionCodeId : i.commodityId ?? 0] = {
					...val,
					...i,
					applicationUnitPrice: i.policyPrice ?? ''
				}
			})
			rowSelect?.map((i: PAItem) => {
				if (
					(i.key === modalStatus.selectModal.key && val.type === 2) ||
					(val.type === 3 && modalStatus.selectModal.keyList?.includes(i.key))
				) {
					let record =
						val.type === 2
							? {
								...i,
								...val,
								applicationUnitPrice: val.policyPrice
									? lodashToFixed(Number(val.policyPrice))
									: i.applicationUnitPrice
							}
							: {
								...i,
								...policyList[i.productionCodeId ? i.productionCodeId : i.commodityId ?? 0]
							}
					list.push(record)
					formList[i.key] = record
				} else {
					list.push(i)
				}
			})
			setRowSelect(list)
		}
		selectModalClose()
	})

	const disabledDate: RangePickerProps['disabledDate'] = useMemoizedFn(current => {
		return current && current < dayjs().subtract(1, 'days').endOf('day')
	})

	const getTitleEdit = useMemoizedFn((props: any) => {
		return (
			<div className={modules['info']} style={{ marginTop: '8px', marginLeft: '16px' }}>
				{detailsInfo.map((item, index) => {
					const val = requestData?.summary?.[item.value] ?? ''
					return (
						<div className={modules['layout']} key={index}>
							<span className={modules['info-name']}>{item.name}</span>
							<div style={{ maxWidth: '350px' }} className={modules['value']}>
								{[1, 2].includes(item.type) ? showStringByLength(val, item.type == 1 ? 5 : 12) : val}
							</div>
						</div>
					)
				})}
			</div>
		)
	})

	const blank = () => <></>

	const chooseInput = useMemoizedFn(() => {
		const { label } = statusData?.chosenData
		if (state?.type === 'edit') {
			return <Input disabled value={label} />
		}
		return (
			<div className="project_choose_input" style={{ justifyContent: 'space-between' }}>
				<div style={{ justifyContent: 'space-between', flexGrow: 1, display: 'flex' }}>
					{label ? (
						<div>{showStringByLength(label, 12)}</div>
					) : (
						<span style={{ color: '#b9b9b9' }}>请选择项目</span>
					)}
					{state?.type === 'edit' ? null : (
						<Typography.Link
							onClick={() =>
								setModalStatus({
									selectModal: {
										...modalStatus.selectModal,
										type: 1,
										visible: true
									}
								})
							}
						>
							选择
						</Typography.Link>
					)}
				</div>
			</div>
		)
	})

	const paymentTable = useMemoizedFn(() => {
		return (
			<div>
				<Button
					style={{ height: '32px', width: '60px' }}
					size="small"
					type="primary"
					onClick={() => {
						// 添加
						const key: string = `${new Date().getTime()}`
						const list: conditionDataSourceType = {
							id: key,
							termType: undefined,
							ratio: undefined,
							settlementMethod: undefined
						}
						const concatList = condition.conditionDataSource.concat(list)
						setCondition({ conditionDataSource: concatList })
						setCachesData({
							paymentTerms_c: Object.values(concatList)
						})
					}}
				>
					添加
				</Button>
			</div>
		)
	})

	const formList: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 150,
		displayType: 'row',
		properties: {
			title_edit: {
				type: 'string',
				cellSpan: 3,
				hidden: state?.type !== 'edit',
				widget: 'getTitleEdit'
			},
			title_one: {
				type: 'string',
				cellSpan: 3,
				hidden: !['add', 'import'].includes(state?.type),
				className: 'mr_bot_10',
				props: {
					label: '基础信息'
				},
				widget: 'getTitleBar'
			},
			createdByName: {
				type: 'string',
				title: '创建人',
				widget: 'SiteInput',
				hidden: !['add', 'import'].includes(state?.type),
				className: 'tit_class_9D',
				readOnlyWidget: 'SiteInput'
			},
			applicantName: {
				type: 'string',
				title: '申请方',
				widget: 'SiteInput',
				hidden: !['add', 'import'].includes(state?.type),
				className: 'tit_class_9D',
				readOnlyWidget: 'SiteInput'
			},
			receiverCompanyName: {
				type: 'string',
				title: '受理方',
				widget: 'SiteInput',
				hidden: !['add', 'import'].includes(state?.type),
				className: 'tit_class_9D',
				readOnlyWidget: 'SiteInput'
			},
			title_two: {
				type: 'string',
				cellSpan: 3,
				widget: 'getTitleBar',
				className: ['add', 'import'].includes(state?.type) ? 'mr_bot10_top64' : '',
				props: {
					label: '申请信息'
				}
			},
			priceCode: {
				type: 'string',
				title: '价格编号',
				placeholder: '请输入价格编号',
				// disabled: state?.type === 'edit',
				rules: [{ required: true, message: '请输入价格编号' }, ...CN_RULES_BOOLEAN],
				props: {
					maxLength: 20
				}
			},
			estimateDeliveryTime: {
				title: '预计提货时间',
				type: 'string',
				widget: 'datePicker',
				// labelCol: 1.5,
				required: true,
				props: {
					disabledDate: disabledDate
				}
			},
			correspondingBusinessDeptName: {
				title: '业务科室',
				type: 'string',
				widget: 'input',
				disabled: true
			},
			sceneType: {
				type: 'string',
				title: '场景类型',
				widget: 'select',
				cellSpan: 1,
				placeholder: '请选择场景类型',
				disabled: state?.type === 'edit',
				rules: [
					{
						required: true,
						message: '请选择场景类型'
					}
				],
				props: {
					options:
						dict.map?.finance_price_application_scene_type?.flatMap((i: { label: string; value: string }) =>
							i.label === '合同生成价' ? [] : [{ ...i, value: Number(i.value) }]
						) ?? []
					// options: [
					// 	{ label: '备货价', value: 1 },
					// 	{ label: '项目价', value: 2 },
					// 	{ label: '指定价', value: 3 },
					// 	{ label: '二类商品', value: 5 }
					// ]
				}
			},
			blank: {
				type: 'string',
				title: '',
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				cellSpan: 2,
				widget: 'blank'
			},
			projectId: {
				type: 'string',
				title: '关联项目',
				widget: 'chooseInput',
				cellSpan: 1,
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				rules: [
					{
						required: true,
						message: '请选择项目'
					}
				]
			},
			contractOption: {
				type: 'string',
				title: '合同信息',
				widget: 'radio',
				cellSpan: 1,
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				rules: [
					{
						required: true,
						message: '请选择合同信息'
					}
				],
				props: {
					options: dict.map.finance_price_application_contract_option ?? []
				}
			},
			contractId: {
				type: 'string',
				title: '关联合同',
				widget: 'select',
				cellSpan: 1,
				// hidden: '{{![2, 5].includes(formData.sceneType)}}',
				hidden: '{{!([2, 5].includes(formData.sceneType) && formData.contractOption == 1)}}',
				rules: [
					{
						required: true,
						message: '请选择合同'
					}
				],
				props: {
					options: requestData?.contractOptionList ?? []
				}
			},
			contractFile: {
				title: '上传合同',
				widget: 'fileSelect',
				rules: [
					{
						required: true,
						message: '请上传合同文件'
					}
				],
				hidden: '{{!([2, 5].includes(formData.sceneType) && formData.contractOption == 2)}}',
				props: {
					// accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					// maxSize: 10,
					maxNum: 1,
					assistant: true,
				}
			},
			explainFile: {
				title: '上传说明',
				widget: 'fileSelect',
				rules: [
					{
						required: true,
						message: '请上传说明文件'
					}
				],
				hidden: '{{!([2, 5].includes(formData.sceneType) && formData.contractOption == 3)}}',
				props: {
					// accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					// maxSize: 10,
					maxNum: 1,
					assistant: true
				}
			},
			specialApproval: {
				type: 'string',
				title: '申请特批',
				hidden: ['add', 'import'].includes(state?.type) || requestData?.summary?.status !== 23,
				widget: 'select',
				placeholder: '请选择',
				rules: [
					{
						required: true,
						message: '请选择申请特批'
					}
				],
				props: {
					options: [
						{ label: '是', value: 1 },
						{ label: '否', value: 0 }
					]
				}
			},
			fileVO: {
				title: '特批说明',
				widget: 'fileSelect',
				rules: [
					{
						required: true,
						message: '请上传特批说明'
					}
				],
				hidden: '{{formData.specialApproval !== 1}}',
				props: {
					// accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					// maxSize: 10,
					maxNum: 1,
					assistant: true,
				}
			},
			takeDeliveryAddress: {
				type: 'array',
				title: '收货地址',
				widget: 'My_address',
				cellSpan: 3,
				// width: '33.33%',
				hidden: '{{formData.sceneType !== 5}}',
				props: {
					placeholder: '请选择收货地址',
					style: { width: 'calc(33.33% - 111px)' }
				},
				rules: [
					{ required: true, message: '请填写收货地址' },
					{
						validator: (_: any, value: string) => (value && value.length < 4 ? false : true),
						message: '请选择完整地址'
					}
				]
			},
			applicationReason: {
				type: 'string',
				title: '申请原因',
				widget: 'textArea',
				placeholder:
					'请输入申请原因，包含但不限于项目基本信息、关系运作情况、竞争品牌相关信息、优惠原因（800字符内）',
				// width: '100%',
				cellSpan: 3,
				rules: [{ required: true, message: '请输入申请原因' }, ...CN_RULES_BOOLEAN],
				props: {
					maxLength: 800
				}
			},
			file: {
				title: '附件',
				widget: 'fileSelect',
				props: {
					assistant: true,
					// accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					multiple: true,
					// maxSize: 10,
					// maxCount: 10,
				}
			},
			title_thr: {
				type: 'string',
				cellSpan: 3,
				widget: 'getTitleBar',
				className: 'mr_bot10_top64',
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				props: {
					label: '项目信息'
				}
			},
			customerName: {
				type: 'string',
				title: '客户名称',
				placeholder: '请输入客户名称',
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				widget: 'input',
				readOnly: true
			},
			isStrategicHeadquartersCustomer: {
				type: 'number',
				title: '总部签订战略客户',
				widget: 'select',
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				placeholder: '请选择',
				rules: [
					{
						required: true,
						message: '请选择总部签订战略客户'
					}
				],
				props: {
					options: [
						{ value: 1, label: '是' },
						{ value: 0, label: '否' }
					]
				}
			},
			blanks_B: {
				type: 'string',
				title: '',
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				widget: 'blank'
			},
			engineeringContractTotalCost: {
				type: 'string',
				title: '工程合同总造价(元)',
				widget: 'input',
				placeholder: '请输入',
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				rules: RegExpRules('工程合同总造价')
			},
			bidTotalPrice: {
				type: 'string',
				title: '投标总价(元)',
				widget: 'input',
				placeholder: '请输入',
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				rules: RegExpRules('投标总价')
			},
			installationFee: {
				type: 'string',
				title: '安装费(元)',
				widget: 'input',
				placeholder: '请输入',
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				rules: RegExpRules('安装费')
			},
			contractOptions_d: {
				title: '付款条件',
				type: 'string',
				hidden: '{{![2, 5].includes(formData.sceneType)}}',
				widget: 'paymentTable'
			}
		}
	}

	const itemsTabs = useMemoizedFn(() => {
		const children_ShooseCommodity = useMemo(() => {
			return (
				<ShooseCommodity
					setRowSelect={setRowSelect}
					rowSelect={rowSelect}
					productType={statusData?.productType}
					setChooseVisible={(val: boolean) => setModalStatus({ chooseVisible: val })}
					dict={dict}
					form={form}
					status={requestData?.summary?.status}
					querySelect={statusData?.querySelect}
					setQuerySelect={(val: querySelectType) => setStatusData({ querySelect: val })}
					sceneType={statusData?.sceneType}
					setSelectModal={(val: selectModalType) => {
						if (val.type === 'forecast') {
							setModalStatus({ selectForecastModal: val as any })

						} else {
							setModalStatus({ selectModal: val })
						}
					}}
					setOrderCommodityModal={(val: orderCommodityModalType) =>
						setModalStatus({ orderCommodityModal: val })
					}
					cachesData={cachesData}
					detail={requestData?.summary}
					outletsList={requestData?.outletsList}
					projectDetailState={requestData?.projectDetailState}
				/>
			)
		}, [rowSelect, statusData, cachesData])
		const children_ShooseCommodityModal = useMemo(() => {
			return (
				<ShooseCommodityModal
					setRowSelect={setRowSelect}
					rowSelect={rowSelect}
					productType={statusData?.productType}
					setQuerySelect={(val: querySelectType) => setStatusData({ querySelect: val })}
					setProductType={(val: string) => setStatusData({ productType: val })}
					chooseVisible={modalStatus.chooseVisible}
					setChooseVisible={(val: boolean) => setModalStatus({ chooseVisible: val })}
					summary={requestData?.summary}
					supplier={statusData?.supplier}
					form={form}
					dict={dict}
					sceneType={statusData?.sceneType}
					cachesData={cachesData}
					projectDetailState={requestData?.projectDetailState}
					customePageSize={customePageSize}
					setCustomePageSize={setCustomePageSize}
				/>
			)
		}, [modalStatus.chooseVisible, statusData])

		const list_A = {
			key: '1',
			label: '价格清单',
			children: (
				<div className={modules['content']}>
					{children_ShooseCommodity}
					{children_ShooseCommodityModal}
				</div>
			)
		}
		const list_B = {
			key: '2',
			label: '修改记录',
			children: <ModifyRecord recordData={requestData?.recordData} dict={dict} />
		}
		const list_C = {
			key: '3',
			label: '项目信息',
			children: <ProjectInformation
				detailState={requestData?.projectDetailState}
				dict={dict}
				fromType='price-apply-add' />
		}
		const list_D = {
			key: '4',
			label: '合同信息',
			children: (
				<ContractInformation
					detailState={requestData?.contractDetailState}
					contractTable={requestData?.contractTable}
					dict={dict}
				/>
			)
		}
		const val = formRef.current?.getValues()
		const list: any = [list_A]
		if (state?.type == 'edit' && requestData?.summary?.status == 23) {
			list.push(list_B)
		}
		if (val?.sceneType == 2 || val?.sceneType == 5) {
			if (val.projectId) {
				list.push(list_C)
			}
			if (val.contractOption == 1) {
				list.push(list_D)
			}
		}
		return list
	})

	const selectModalClose = useMemoizedFn(() => {
		setModalStatus({
			selectModal: {
				...modalStatus.selectModal,
				type: 0,
				visible: false
			}
		})
	})

	const operateModalClose = useMemoizedFn(() => {
		setModalStatus({
			operateModal: {
				...modalStatus.operateModal,
				num: undefined,
				operateType: '',
				visible: false
			}
		})
	})

	// 项目-付款条件
	const getPaymentTerm = useMemoizedFn((paymentTermVOList: any) => {
		const aa: any = []
		const bb: any = {}
		const cc: Record<string, string> = {}
		paymentTermVOList?.length &&
			paymentTermVOList?.map((i: any, index: number) => {
				bb[index] = {
					...i,
					termType: i.termType ? i.termType.toString() : undefined,
					settlementMethod: i.settlementMethod ? i.settlementMethod.toString() : undefined
				}
				cc[index] = i.termType ? i.termType.toString() : '0'
				aa.push({ ...i, id: index })
			})
		const conditionList = {
			termOptions: dict.map.contract_terms_type?.map((i: any) => {
				return { ...i, disabled: Object.values(cc).includes(i.value) }
			}),
			termSelect: cc,
			setTlementOptions: dict.map.contract_performance_clause_settlement_method ?? [],
			conditionDataSource: aa
		}
		setCondition(conditionList)
	})

	// 合同信息
	const getContractData = useMemoizedFn(async (contractId: number) => {
		const requestDataObject = {
			contractDetailState: {},
			contractTable: {}
		}
		await getContractInfo(contractId).then(res => {
			requestDataObject.contractDetailState = res.data
		})
		await getContractInfoDetails(contractId).then(res => {
			requestDataObject.contractTable = res.data.performanceClauseList ?? []
		})
		return { requestDataObject }
	})

	const setPriceList = useMemoizedFn(async (setData: any, setPrice?: Record<string, { [key: string]: number }>) => {
		const list: any = {}
		const lists = deepCopy(
			await setData?.map((i: any) => {
				const item = {
					...i,
					totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
					totalApproved: lodashToFixed(Number(i.approvedUnitPrice) * Number(i.approvedQuantity)),
					key: `${i.id}-${i.productionCodeId || i.commodityId}`,
					// orderInfoId: i.orderId ?? null,
					orderInfoCode: i.orderCode ?? null,
					policyPriceId: i.commodityPriceId ?? '',
					policyPriceName: i.commodityPriceName ?? '',
					availablePolicyNum: i.availablePolicyCount ? Number(i.availablePolicyCount) : '',
					numConfig: i.limited ? 0 : 1,
					estimatedPrice: i.estimatedUnitPrice,
					priceType: setPrice ? 'setPrice' : 'get',
					purchasePrice: setPrice
						? setPrice?.[i.productionCodeId ? i.productionCodeId : i.commodityId]?.purchasePrice
						: i.purchasePrice,
					factoryPrice: setPrice
						? setPrice?.[i.productionCodeId ? i.productionCodeId : i.commodityId]?.factoryPrice
						: i.factoryPrice,
					forecastCode: i.forecastQuotationPriceListId ? `${i.forecastQuotationPriceCode}_${i.forecastQuotationPriceListId}_${i.forecastQuotationSceneType}_${i.availableForecastQuotationCount}_${i.forecastQuotationApprovedUnitPrice}` : undefined
				}
				list[`${i.id}-${i.productionCodeId || i.commodityId}`] = item
				return item
			})
		)
		form.setFieldsValue(list)
		setRowSelect(lists)
	})

	const getListCommodityPriceForPriceApplication = useMemoizedFn(
		async (receiverChannelOutletsId: number, list: any, regionCode: number) => {
			const setPrice: Record<string, { factoryPrice: number; purchasePrice: number }> = {}
			await listCommodityPriceForPriceApplication({
				channelOutletsId: receiverChannelOutletsId,
				commodityKeyList: list?.map((i: { commodityId: number; productionCodeId: number }) => {
					return { commodityId: i.commodityId, productionCodeId: i.productionCodeId }
				}),
				regionCode
			}).then(async res => {
				await res.data?.map((i: any) => {
					setPrice[i.productionCodeId ? i.productionCodeId : i.commodityId] = {
						factoryPrice: i.factoryPrice,
						purchasePrice: i.purchasePrice
					}
				})
				await setPriceList(list, setPrice)
			})
		}
	)

	// 项目信息
	const getProjectData = useMemoizedFn(async (projectId: number, paymentTerms_c?: conditionDataSourceType[]) => {
		const requestDataObject = {
			projectDetailState: {},
			contractOptionList: []
		}
		const statusDataObject = {
			chosenData: {}
		}
		const projectInfoObject = {
			projectInfo: {},
			associations: { paymentTermVOList: [] }
		}
		await getProjectInfoByParam({ id: projectId }).then(res => {
			projectInfoObject.projectInfo = res.data
			requestDataObject.projectDetailState = { ...res.data, projectSetId: projectId }
		})
		// 项目合同选项
		await getContractInfoByProjectId(projectId).then(res => {
			requestDataObject.contractOptionList = res.data?.map((i: { contractName: string; id: number }) => {
				return { label: i.contractName, value: i.id }
			})
		})

		if (state?.id) {
			await associations(state?.id).then(res => {
				projectInfoObject.associations = {
					...res.data,
					isStrategicHeadquartersCustomer: res.data.isStrategicHeadquartersCustomer ? 1 : 0
				}
				getPaymentTerm(
					!paymentTerms_c ? projectInfoObject?.associations?.paymentTermVOList ?? [] : paymentTerms_c
				)
			})
		} else {
			getPaymentTerm(!paymentTerms_c ? projectInfoObject?.associations?.paymentTermVOList ?? [] : paymentTerms_c)
		}

		return { requestDataObject, statusDataObject, projectInfoObject }
	})

	const getErrorData = useMemoizedFn((data: any) => {
		const PolicyErrList: string[] = []
		const modelErrList: string[] = []
		const applicationErrList: string[] = []
		const applicationUnitPriceErrList: string[] = []
		const forecastQuotationList: string[] = []
		data.map((i: { reason: string; commodityId: number; productionCodeId: number; orderLineId: number }) => {
			const comKey = i.productionCodeId
				? `${i.productionCodeId}-${i.commodityId}`
				: `${i.orderLineId ?? ''}-${i.commodityId}`
			if (i.reason == '可用政策数量不足') {
				PolicyErrList.push(comKey)
			}
			if (i.reason == '申请数量不能大于下单数量') {
				applicationErrList.push(comKey)
			}
			if (i.reason == '无有效的商品价格') {
				modelErrList.push(comKey)
			}
			if (i.reason == '申请单价不能小于出厂价') {
				applicationUnitPriceErrList.push(comKey)
			}
			if (i.reason == '预报单可用数量不足') {
				forecastQuotationList.push(comKey)
			}
		})
		const datList: any = []

		setRowSelect(
			rowSelect?.map((i: any) => {
				const comKey = i.productionCodeId
					? `${i.productionCodeId}-${i.commodityId}`
					: `${i.orderLineId || i.orderInfoLineId || ''}-${i.commodityId}`
				if (applicationErrList.includes(comKey) && i?.orderInfoCode) {
					datList.push({
						errors: ['不能大于下单数量'],
						name: [i.key, 'applicationQuantity']
					})
				} else if (PolicyErrList.includes(comKey) && i.policyPriceName) {
					datList.push({
						errors: ['可用政策数量不足'],
						name: [i.key, 'applicationQuantity']
					})
				} else if (applicationUnitPriceErrList.includes(comKey)) {
					datList.push({
						errors: ['不能小于出厂价'],
						name: [i.key, 'applicationUnitPrice']
					})
				} else if (forecastQuotationList.includes(comKey)) {
					datList.push({
						errors: ['不能大于预报单可用数量'],
						name: [i.key, 'applicationQuantity']
					})
				}
				if (modelErrList.includes(comKey)) {
					return { ...i, commodityModelErr: '无有效的商品价格' }
				} else {
					return i
				}
			})
		)
		form.setFields(datList)
		setModalStatus({ loading: false })
	})

	const setStateToMenu = useMemoizedFn((val?: boolean) => {
		if (val) {
			navigate('/finance/price-apply')
		} else {
			localStorage.removeItem(`price_apply_${state?.type}_cachesData`)
			reactBus.$emit('closeCurrentPage')
		}
	})

	const init = useMemoizedFn(async () => {
		const editRequestData: any = {}
		const editStatusData: any = {}
		const stateCachesData = JSON.parse(localStorage.getItem(`price_apply_${state?.type}_cachesData`) ?? '{}')
		setCachesData(stateCachesData)
		const {
			contractId_c,
			productType_c,
			formRefValue_c,
			rowSelect_c,
			outletsId_c,
			currentOrgId_c,
			projectId_c,
			projectName_c,
			paymentTerms_c,
			querySelect_c,
			formAllValue
		} = stateCachesData ?? {}
		setModalStatus({ loading: true })
		// 顶级组织id
		await getSuperiorChannelOutletsRootOrgInfo({}).then(res => {
			editStatusData.supplier = res.data.id
		})
		// 付款条件select-option
		setCondition({
			termOptions: dict.map.contract_terms_type.map((i: {}) => {
				return {
					...i,
					disabled: false
				}
			}),
			setTlementOptions: dict.map.contract_performance_clause_settlement_method
		})

		if (state?.type === 'edit' && state?.id) {
			await getSummary(state?.id).then(async res => {
				editStatusData.productType = productType_c || res.data.productLineValue // 产品线
				// 项目相关
				const projectDatas: any = res.data.projectId
					? await getProjectData(res.data.projectId, paymentTerms_c)
					: {}
				editRequestData.projectDetailState = projectDatas?.requestDataObject?.projectDetailState
				editRequestData.contractOptionList = projectDatas?.requestDataObject?.contractOptionList
				editStatusData.chosenData = {
					...statusData?.chosenData,
					correspondingBusinessDeptName: projectDatas?.requestDataObject?.correspondingBusinessDeptName,
					label: res.data?.projectName ?? '',
					value: res.data?.projectId ?? ''
				}
				const contractData: Record<string, Record<string, object>> = contractId_c || res.data.contractId
					? await getContractData(contractId_c || res.data.contractId)
					: {}
				editRequestData.contractDetailState = contractData?.requestDataObject?.contractDetailState
				editRequestData.contractTable = contractData?.requestDataObject?.contractTable

				await getDetail(state?.id).then(async ({ data }) => {
					const summarydata = { ...res.data, ...data }
					const formRefValues = {
						...res.data,
						...data,
						...projectDatas?.projectInfoObject?.associations,
						estimateDeliveryTime: data.estimateDeliveryTime
							? dayjs(data.estimateDeliveryTime).format('YYYY-MM-DD')
							: undefined,
						sceneType: data.sceneType,
						projectId: res.data.projectId,
						contractId: res.data.contractId,
						specialApproval:
							data.specialApproval?.toString() === 'true'
								? 1
								: data.specialApproval?.toString() === 'false'
									? 0
									: undefined,
						fileVO: getFileData(data.fileVO, 'down'),
						file: getFileData(data.attachmentFileVOList, 'down'),
						contractOption: res.data.contractOption?.toString(),
						contractFile: getFileData(res.data.contractFile, 'down'),
						explainFile: getFileData(res.data.explainFile, 'down'),
						correspondingBusinessDeptName:
							projectDatas?.projectInfoObject?.projectInfo?.correspondingBusinessDeptName ?? '--',
						takeDeliveryAddress: getTakeDeliveryAddressList(data?.shippingAddressDowntownCode)
					}
					editStatusData.sceneType = Number(data.sceneType) // 产品线
					editRequestData.summary = summarydata
					formRef.current?.setValues(formRefValue_c || formRefValues)
					setCachesData({ formRefValue_c: formRefValue_c || formRefValues })

					if (rowSelect_c) {
						const list = rowSelect_c?.map((i: PAItem, index: number) => {
							return {
								...i,
								...formAllValue?.[index]
							}
						})
						querySelect_c?.showQuery ? (editRequestData.querySelect = querySelect_c) : null
						form.setFieldsValue(formAllValue)

						setRowSelect(list ?? [])
					} else {
						await getPriceList(state?.id)
							.then(async res_a => {
								// 驳回 - 获取出厂价/采购价
								if (res?.data?.status === 23 && data?.sceneType === 5) {
									await getListCommodityPriceForPriceApplication(
										res.data?.receiverChannelOutletsId,
										res_a.data,
										Number(data?.shippingAddressDowntownCode?.toString()?.substring(0, 2) + '0000')
									)
								} else {
									setPriceList(res_a.data)
								}
							})
							.catch(() => {
								setCachesData({ rowSelect_c: [] })
							})
					}
				})
				// 修改记录
				await getModificationHistory(state?.id).then(({ data }) => {
					editRequestData.recordData = data
				})
				await getSubordinateOutletsList({
					outletsId: outletsId_c || (user.outletsId ?? 0),
					saleSystemOrgId: currentOrgId_c || (user.currentOrgId ?? 0)
				}).then(res => {
					let list: any = {}
					res.data?.map((i: { id: number }) => {
						return (list[i.id] = i)
					})
					editRequestData.outletsList = list
				})
				setRequestData(editRequestData)
				setStatusData(editStatusData)
			})

			await checkPriceCodeForEdit(state?.id).then(res => {
				const disabled = typeof res?.data === 'boolean' ? !res.data : false
				formRef.current?.setSchemaByPath('priceCode',
					{
						props: {
							disabled: disabled,
						}
					}
				)
			})
		} else if ((state?.type === 'import' && stateCachesData) || ['add'].includes(state?.type)) {
			const {
				sceneType,
				productLineValue,
				projectId,
				projectName,
				contractId,
				paymentTerms,
				applicationReason,
				estimateDeliveryTime,
				priceCode,
				installationFee,
				bidTotalPrice,
				engineeringContractTotalCost,
				shippingAddressDowntownCode,
				priceList
			} = stateCachesData
			const importData: any = {
				outletsId_c: outletsId_c || (user.outletsId ?? 0),
				currentOrgId_c: currentOrgId_c || (user.currentOrgId ?? 0),
				sceneType_c: formRefValue_c?.sceneType || (sceneType ?? 0),
				productType_c: productType_c || (productLineValue ?? 0),
				projectId_c: projectId_c || (projectId ?? 0),
				projectName_c: projectName_c || (projectName ?? ''),
				contractId_c: contractId_c || (contractId ?? undefined),
				paymentTerms_c: paymentTerms_c || (paymentTerms ?? [])
			}
			let projectInfo: any = {}
			await getSubordinateOutletsList({
				outletsId: importData.outletsId_c,
				saleSystemOrgId: importData.currentOrgId_c
			}).then(res => {
				let list: any = {}
				res.data?.map((i: { id: number }) => {
					return (list[i.id] = i)
				})
				editRequestData.outletsList = list
			})

			// 场景类型
			editStatusData.sceneType = Number(importData.sceneType_c)
			// 产品线
			editStatusData.productType = Number(importData.productType_c)

			if ([2, 5].includes(Number(importData.sceneType_c))) {
				// 项目相关
				if (importData.projectId_c) {
					const projectDatas: Record<string, Record<string, object>> = await getProjectData(
						importData.projectId_c,
						importData.paymentTerms_c
					)
					editRequestData.projectDetailState = projectDatas?.requestDataObject?.projectDetailState
					editRequestData.contractOptionList = projectDatas?.requestDataObject?.contractOptionList
					projectInfo = projectDatas?.projectInfoObject?.projectInfo
					editStatusData.chosenData = {
						...statusData?.chosenData,
						correspondingBusinessDeptName: projectDatas?.projectInfoObject?.correspondingBusinessDeptName,
						label: importData.projectName_c,
						value: importData.projectId_c
					}
				}
				// 项目合同相关
				if (importData.contractId_c) {
					const contractData: Record<string, Record<string, object>> = await getContractData(
						importData.contractId_c
					)
					editRequestData.contractDetailState = contractData?.requestDataObject?.contractDetailState
					editRequestData.contractTable = contractData?.requestDataObject?.contractTable
				}
			}
			// 基础信息
			if (!formRefValue_c) {
				const formRefValues = {
					createdByName: user.nickname,
					applicantName: user.outletsName,
					receiverCompanyName: state?.name ?? '',

					priceCode,
					estimateDeliveryTime: estimateDeliveryTime
						? dayjs(estimateDeliveryTime).format('YYYY-MM-DD')
						: undefined,
					sceneType,
					applicationReason,
					contractOption: contractId ? '1' : undefined,
					contractId: contractId ?? undefined, // 关联合同
					projectId,
					productLineValue,
					correspondingBusinessDeptName: projectInfo?.correspondingBusinessDeptName ?? '--', // 业务科室
					customerName: projectInfo?.customerName, // 客户名称
					takeDeliveryAddress: getTakeDeliveryAddressList(shippingAddressDowntownCode),
					// 造价-总价-安装费
					engineeringContractTotalCost,
					bidTotalPrice,
					installationFee
				}
				formRef.current?.setValues(formRefValues)
			} else {
				const formRefValues = {
					...formRefValue_c,
					correspondingBusinessDeptName: projectInfo?.correspondingBusinessDeptName ?? '--', // 业务科室
					customerName: projectInfo?.customerName, // 客户名称
					contractId: importData.contractId_c,
					projectId: importData.projectId_c
				}
				formRef.current?.setValues(formRefValues)
			}
			// 价格清单
			if (rowSelect_c?.length) {
				const list = rowSelect_c?.map((i: PAItem, index: number) => {
					return {
						...i,
						...formAllValue?.[index]
					}
				})
				querySelect_c?.showQuery ? (editRequestData.querySelect = querySelect_c) : null

				setRowSelect(list ?? [])
			} else {
				let timeKey = new Date().getTime()
				const list: Record<string, PAItem> = {}
				const lists = priceList?.map((i: any, index: number) => {
					return {
						...i,
						totalPrice: lodashToFixed(Number(i.applicationUnitPrice) * Number(i.applicationQuantity)),
						key: `${i.productionCodeId ? i.productionCodeId : i.commodityId}-${timeKey}-${index}`,
						orderInfoCode: i.orderInfoCode ?? null,
						priceType: 'import'
					}
				})
				lists?.map((i: any, index: number) => {
					list[`${i.productionCodeId ? i.productionCodeId : i.commodityId}-${timeKey}-${index}`] = i
				})
				if (priceList?.length && shippingAddressDowntownCode && sceneType === 5) {
					await getListCommodityPriceForPriceApplication(
						state?.receiverOutletsId,
						lists,
						Number(shippingAddressDowntownCode?.toString()?.substring(0, 2) + '0000')
					)
				} else {
					setRowSelect(lists ?? [])
				}
			}
			setRequestData(editRequestData)
			setStatusData(editStatusData)
		}
		setModalStatus({ loading: false })
	})

	const getErrObject = useMemoizedFn((err: any) => {
		const code = err?.response?.data?.code || err?.code
		const msg = err?.response?.data?.msg || err?.msg
		const data = err?.response?.data?.data || err?.data
		const popupType = err?.response?.data?.popupType || err?.popupType
		return { code, msg, data, popupType }
	})

	const onClickSubmit = useMemoizedFn(() => {
		setModalStatus({ loading: true })
		setTimeout(() => {
			formRef.current
				?.validateFields()
				.then(async val => {
					await paymentForm
						.validateFields()
						.then(async val_paymentForm => {
							const param = {
								priceCode: val.priceCode,
								estimateDeliveryTime: new Date(val.estimateDeliveryTime).getTime(),
								sceneType: val.sceneType, // 场景类型
								projectId:
									[2, 5].includes(val.sceneType) && Number(statusData?.chosenData.value) > 0
										? statusData?.chosenData.value
										: null, // 关联项目
								projectName: [2, 5].includes(val.sceneType) ? statusData?.chosenData.label : null,
								contractOption: val.contractOption, // 合同信息
								contractId: val.contractId, // 关联合同
								contractName:
									requestData?.contractOptionList?.filter((i: any) => i.value == val.contractId)[0]
										?.label ?? '',
								correspondingBusinessDept: statusData?.chosenData.correspondingBusinessDept, // 业务科室
								contractFile: getFileData(val.contractFile, 'up'), // 上传合同
								explainFile: getFileData(val.explainFile, 'up'), // 说明文件
								attachmentFileList: getFileData(val.file, 'up'), // 附件文件
								applicationReason: val.applicationReason,
								projectInfo:
									[2, 5].includes(val.sceneType) && statusData?.chosenData.value
										? {
											// 项目信息
											customerName: val.customerName !== '--' ? val.customerName : null,
											isStrategicHeadquartersCustomer: val.isStrategicHeadquartersCustomer
												? true
												: false,
											engineeringContractTotalCost: val.engineeringContractTotalCost,
											bidTotalPrice: val.bidTotalPrice,
											installationFee: val.installationFee,
											paymentTermList: statusData?.chosenData.value
												? Object.values(val_paymentForm)
												: null
										}
										: null, // 付款条件
								shippingAddressDowntownCode: val.takeDeliveryAddress?.[3]
									? val.takeDeliveryAddress?.[3]
									: null
							}
							await form
								.validateFields()
								.then(async vals => {
									let okk = false
									const formRow: Record<string, PAItem[]> = form.getFieldsValue()

									const params = {
										...param,
										productLineValue: statusData?.productType, // 产品线
										priceList: rowSelect?.map((e: any, index) => {
											const i = { ...e, ...formRow[e.key ?? ''] }
											const { forecastQuotationPriceListId } = getOptionsValue(e.forecastCode)
											i.pricesname &&
												i.applicationQuantity &&
												Number(i.pricesk) < Number(i.applicationQuantity)
												? (okk = true)
												: null
											return {
												no: i.key,
												forecastQuotationPriceListId, // 预算报价id
												applicationQuantity: i.applicationQuantity,
												applicationUnitPrice: i.applicationUnitPrice,
												commodityId: i.commodityId ?? null,
												commoditySource: i.commoditySource ?? 1,
												orderId: i.orderId || i.orderInfoId || null,
												orderCode: i.orderCode || i.orderInfoCode || null,
												orderLineId:
													i.commoditySource == 2
														? i.orderInfoLineId || i.orderLineId || i.id
														: null,
												orderType: i.orderType ?? null,
												commodityPriceId: i.policyPriceId ?? null,
												commodityPriceName: i.policyPriceName ?? null,
												id: i.id ?? null,
												productionCodeId: i.productionCodeId,
												executorUnitPrice: requestData?.outletsList?.[
													requestData?.projectDetailState?.executiveSubjectChannelOutletsId
												]
													? i.executorUnitPrice
													: null,
												contractUnitPrice: i.contractUnitPrice,
												similarCode: i.similarCode,
												similarModel: i.similarModel
											}
										})
									}
									if (okk) {
										message.error('可使用政策数量不足')
									} else {
										if (['add', 'import'].includes(state?.type)) {
											await getCreate(params)
												.then(res => {
													message.success('新增价格申请单成功')
													setStateToMenu()
												})
												.catch((err) => {
													const { code, msg, data, popupType } = getErrObject(err)
													operateModalClose()
													if (msg && popupType == 2) {
														setModalStatus({
															operateModal: {
																...modalStatus.operateModal,
																visible: true,
																loading: false,
																operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
																failData: {
																	title: '新增价格申请',
																	type: '操作',
																	msg: msg,
																	warningMsg: '',
																	table:
																		code === 'G2664'
																			? data?.map((i: any, index: number) => {
																				return {
																					...i,
																					id: index
																				}
																			})
																			: ''
																}
															}
														})
														if (code === 'G2664') {
															getErrorData(data)
														}
													}
													setModalStatus({ loading: false })
												})
										}
										if (state?.type === 'edit') {
											const list = {
												...param,
												...params,
												id: state?.id,
												specialApproval: val.specialApproval ? true : false,
												specialApprovalFile: val.specialApproval && val.fileVO ? getFileData(val.fileVO, 'up') : null // 特批申请附件
											}
											await getUpdate(list)
												.then(res => {
													message.success('编辑保存价格申请单成功')
													setStateToMenu()
												})
												.catch((err) => {
													const { code, msg, data, popupType } = getErrObject(err)
													operateModalClose()
													if (msg && popupType == 2) {
														setModalStatus({
															operateModal: {
																...modalStatus.operateModal,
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
																				return {
																					...i,
																					id: index
																				}
																			})
																			: undefined
																}
															}
														})
														if (code === 'G2664') {
															getErrorData(data)
														}
													}
													setModalStatus({ loading: false })
												})
										}
									}
								})
								.catch(err => {
									if (err?.errorFields?.[0].errors?.[0]?.length > 0) {
										message.error(err?.errorFields?.[0].errors?.[0])
									}
								})
								.finally(() => setModalStatus({ loading: false }))
						})
						.finally(() => setModalStatus({ loading: false }))
				})
				.catch(err => {
					if (err?.errorFields?.[0].errors?.[0]?.length > 0) {
						message.error(err?.errorFields?.[0].errors?.[0])
					}
				})
				.finally(() => {
					setModalStatus({ loading: false })
				})
		}, 300)
	})

	const getOrderCommodity = useMemo(() => {
		return (
			<OrderCommodity
				dict={dict}
				orderCommodityModal={modalStatus.orderCommodityModal}
				setOrderCommodityModal={(val: orderCommodityModalType) =>
					setModalStatus({
						orderCommodityModal: {
							...modalStatus.orderCommodityModal,
							...val
						}
					})
				}
				rowSelect={rowSelect}
				productType={statusData?.productType}
				sceneType={statusData?.sceneType}
				setProductType={(val: string) => setStatusData({ productType: val })}
				setRowSelect={setRowSelect}
				setQuerySelect={(val: querySelectType) => setStatusData({ querySelect: val })}
				summary={requestData?.summary}
				supplier={statusData?.supplier}
				form={form}
				customePageSize={customePageSize}
				setCustomePageSize={setCustomePageSize}
			/>
		)
	}, [statusData, requestData, modalStatus.orderCommodityModal])

	const setChangeCachesData = useMemoizedFn(() => {
		if (Object.keys(cachesData).length !== 0) {
			const submenu = JSON.parse(localStorage.getItem(`price_apply_${state?.type}_cachesData`) ?? '{}')
			localStorage.setItem(`price_apply_${state?.type}_cachesData`, JSON.stringify({ ...submenu, ...cachesData }))
		}
	})

	const headTitle = useMemo(() => {
		const { code, status } = requestData?.summary
		return state?.type === 'edit' ? (
			<div style={{ marginLeft: '16px' }}>
				<span className={modules['headName']}>价格单号 : {code ?? ''}</span>
				{status ? (
					<span
						className={modules['status']}
						style={{ background: getOrderStatusColor(status), color: '#ffffff' }}
					>
						{dict.finance_price_application_status[status] ?? ''}
					</span>
				) : null}
			</div>
		) : (
			''
		)
	}, [requestData])

	useEffect(() => {
		init()
	}, [])

	useEffect(() => {
		setCachesData({
			querySelect_c: statusData?.querySelect,
			rowSelect_c: rowSelect,
			productType_c: statusData?.productType
		})
	}, [statusData?.querySelect, rowSelect, statusData?.productType])

	useEffect(() => {
		setChangeCachesData()
	}, [cachesData])

	return (
		<>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}>
				{headTitle}
				<FormRender
					className={modules['content']}
					style={{ width: '100%', marginRight: '4px' }}
					ref={formRef}
					colon={false}
					schema={formList}
					watch={{
						contractId: val => {
							setCachesData({
								contractId_c: val
							})
							getContractInfo(val).then(res => {
								setRequestData({ contractDetailState: res.data })
							})
							getContractInfoDetails(val).then(res => {
								setRequestData({ contractTable: res.data.performanceClauseList ?? [] })
							})
						},
						sceneType: val => {
							form.resetFields(rowSelect?.map(i => i.key))
							formRef.current?.setValueByPath(
								'correspondingBusinessDeptName',
								statusData?.chosenData?.correspondingBusinessDeptName && [2, 5].includes(val)
									? statusData?.chosenData?.correspondingBusinessDeptName
									: '--'
							)
							setRowSelect([])
							setStatusData({ sceneType: val, querySelect: { showQuery: false, rowList: [] } })
						},
						takeDeliveryAddress: val => {
							if (
								rowSelect.length &&
								val.length &&
								cachesData?.formRefValue_c?.takeDeliveryAddress.length &&
								val[0] !== cachesData?.formRefValue_c?.takeDeliveryAddress[0]
							) {
								getListCommodityPriceForPriceApplication(
									['add', 'import'].includes(state?.type)
										? state?.receiverOutletsId
										: requestData?.summary?.receiverChannelOutletsId,
									rowSelect,
									val[0]
								)
							}
						},
						specialApproval: val => {
							if (statusData?.sceneType === 5) {
								form.resetFields(rowSelect.map(i => [i.key, 'applicationUnitPrice']))
							}
						},
						'#': (val: any) => {
							setCachesData({
								formRefValue_c: val
							})
						}
					}}
					widgets={{
						getTitleEdit,
						getTitleBar,
						SiteInput,
						chooseInput,
						blank,
						paymentTable,
						My_address
					}}
				/>
				{[2, 5].includes(statusData?.sceneType) && (
					<div style={{ display: 'flex', width: '100%' }} className={modules['conditionClass']}>
						<div style={{ width: '150px' }}></div>
						<Form form={paymentForm} style={{ width: 'calc(100% - 150px)' }}>
							<Table
								dataSource={condition.conditionDataSource}
								pagination={false}
								rowKey={'id'}
								columns={[
									{
										title: '序号',
										dataIndex: 'index',
										render: (text: string, record: any, index: number) => index + 1
									},
									{
										title: '操作',
										dataIndex: 'id',
										render: (text: string, record: any) => (
											<a
												style={{ color: 'red' }}
												onClick={() => {
													// 删除
													const list: Record<string, conditionDataSourceType> =
														paymentForm.getFieldsValue()
													const tabs: conditionDataSourceType[] = deepCopy(
														condition.conditionDataSource.filter(i => i.id !== record.id)
													)
													const aa: Record<string, string> = deepCopy(condition.termSelect)
													const bb = condition.termOptions.map(i => {
														return {
															...i,
															disabled: aa[record.id] == i.value ? false : i.disabled
														}
													})
													delete aa[record.id]
													setCondition({
														conditionDataSource: tabs,
														termSelect: aa,
														termOptions: bb
													})
													delete list[record.id]
													paymentForm.setFieldsValue(list)
													setCachesData({
														paymentTerms_c: tabs
													})
												}}
											>
												删除
											</a>
										)
									},
									{
										title: (
											<span>
												<span className={modules['span']}></span>条款
											</span>
										),
										dataIndex: 'termType',
										render: (text: string, record: any, index: number) => (
											<Form.Item
												name={[record.id, 'termType']}
												initialValue={record?.termType?.toString()}
												rules={[
													{
														required: true,
														message: '请选择条款'
													}
												]}
											>
												<Select
													style={{ width: '220px' }}
													placeholder="请选择"
													onChange={e => {
														const list: Record<string, string> = condition.termSelect
														list[record.id] = e
														setCondition({
															termOptions: condition.termOptions.map(i => {
																return {
																	...i,
																	disabled: Object.values(list).includes(i.value)
																}
															}),
															termSelect: list
														})
														setCachesData({
															paymentTerms_c: Object.values(paymentForm.getFieldsValue())
														})
													}}
													options={condition.termOptions}
												></Select>
											</Form.Item>
										)
									},
									{
										title: (
											<span>
												<span className={modules['span']}></span>比例(%)
											</span>
										),
										dataIndex: 'ratio',
										render: (text: string, record: any, index: number) => (
											<Form.Item
												name={[record.id, 'ratio']}
												initialValue={record.ratio}
												rules={[
													{
														required: true,
														message: '请输入比例'
													},
													{
														validator: async (rule, value) => {
															if (
																value &&
																!/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(
																	value
																)
															) {
																throw new Error('请输入两位小数')
															} else if (value && value > 100) {
																throw new Error('超过最大值')
															} else if (value && value <= 0) {
																throw new Error('比例需大于0')
															}
														}
													}
												]}
											>
												<Input
													style={{ width: '220px' }}
													onChange={() => {
														setCachesData({
															paymentTerms_c: Object.values(paymentForm.getFieldsValue())
														})
													}}
													placeholder="请输入"
												></Input>
											</Form.Item>
										)
									},
									{
										title: (
											<span>
												<span className={modules['span']}></span>结算方式
											</span>
										),
										dataIndex: 'settlementMethod',
										render: (text: string, record: any, index: number) => (
											<Form.Item
												name={[record.id, 'settlementMethod']}
												initialValue={record.settlementMethod}
												rules={[
													{
														required: true,
														message: '请选择结算方式'
													}
												]}
											>
												<Select
													style={{ width: '220px' }}
													placeholder="请选择"
													options={condition.setTlementOptions}
													onChange={() => {
														setCachesData({
															paymentTerms_c: Object.values(paymentForm.getFieldsValue())
														})
													}}
												></Select>
											</Form.Item>
										)
									}
								]}
							></Table>
						</Form>
					</div>
				)}
				{['add', 'import'].includes(state?.type) && (
					<div className={modules['warning']}>
						<div>
							<ExclamationCircleFilled className={modules['img']} />
							<span>{'注意：【场景类型】切换，【价格清单】将被清除'}</span>
						</div>
					</div>
				)}
				<Tabs style={{ paddingBottom: '16px', marginTop: state?.type == 'add' ? '0' : '64px' }} defaultActiveKey="1" items={itemsTabs()}></Tabs>
			</ScrollBar>
			<div className={modules['bottom-bth']}>
				<Space size={16}>
					<Button type="primary" ghost onClick={() => setStateToMenu(true)}>取消</Button>
					<Button
						type="primary"
						disabled={rowSelect.length == 0}
						loading={modalStatus.loading}
						onClick={() => {
							onClickSubmit()
						}}
					>
						{['add', 'import'].includes(state?.type) ? '新增' : '保存'}
					</Button>
				</Space>
			</div>
			<OperateModal {...modalStatus.operateModal} onClose={operateModalClose} />
			<SelectModal
				selectModal={modalStatus.selectModal}
				summary={requestData?.summary}
				onClose={selectModalClose}
				onAdd={modalAdd}
				dict={dict}
				supplier={statusData?.supplier}
				proiectId={[]}
				customePageSize={customePageSize}
				setCustomePageSize={setCustomePageSize}
			/>
			<SelectForecastModal
				selectModal={modalStatus.selectForecastModal}
				summary={{ ...requestData, ...statusData }}
				onClose={() => {
					setModalStatus({
						...modalStatus,
						selectForecastModal: {
							...modalStatus.selectForecastModal,
							visible: false
						}
					})
				}}
				onAdd={(val: any) => {
					console.log(val);

					const { priceCode, forecastQuotationPriceListInfos, sceneType } = val ?? {}
					const formList: Record<string, object> = {}

					const forecastList: Record<string, string> = {}
					forecastQuotationPriceListInfos?.map((i: any, index: number) => {
						const { forecastQuotationPriceListId, availableQuantity, approvedUnitPrice, productionCodeId, commodityId } = i ?? {}
						const forecastCode = `${priceCode}_${forecastQuotationPriceListId}_${sceneType}_${availableQuantity}_${approvedUnitPrice}`
						const key = productionCodeId ? productionCodeId : commodityId ? commodityId : index
						forecastList[`${key}`] = forecastCode
					})
					setRowSelect(rowSelect?.map((i: PAItem) => {
						if (val?.keyList?.includes(i.key)) {
							const key = i.productionCodeId ? i.productionCodeId : i.commodityId ? i.commodityId : ''
							const forecastCode = forecastList[`${key}`]
							formList[`${i.key}`] = { forecastCode }
							return {
								...i,
								forecastCode,
							}
						}
						return i
					}))

					form?.setFieldsValue(formList)
					setModalStatus({
						...modalStatus,
						selectForecastModal: {
							...modalStatus.selectForecastModal,
							visible: false
						}
					})
				}}
				dict={dict}
				customePageSize={customePageSize}
				setCustomePageSize={setCustomePageSize}
			/>
			{getOrderCommodity}
		</>
	)
}
