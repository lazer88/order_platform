import FormRender, { FormInstance, Schema, WidgetProps } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import { useEffect, useRef, useState } from 'react'
import { CN_RULES_BOOLEAN } from '@/const'
import { Button, Form, Input, Select, Space, Table, Tabs, Tooltip, Typography, message } from 'antd'
import { ModalTypeEnum, getOrderStatusColor, lodashToFixed } from '../components/const'
import modules from './index.module.scss'
import { useLocation, useNavigate } from 'react-router-dom'
import { useLocalStorageState, useSetState } from 'ahooks'
import ShooseCommodity from '../components/shoose-commodity'
import ShooseCommodityModal from '../components/shoose-commodity-modal'
import ScrollBar from 'react-custom-scrollbars'
import {
	associations,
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
import { deepCopy, getDictDetails, isImage, showStringByLength } from '@/utils/common'
import OperateModal from '../components/operate-modal'
import SelectModal from '../components/select-modal'
import OrderCommodity from '../components/order-commodity'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import ProjectInformation from '../components/project-information'
import ContractInformation from '../components/contract-information'
import ModifyRecord from '../components/modify-record'
import { RangePickerProps } from 'antd/lib/date-picker'
import dayjs from 'dayjs'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { modalDataType, PAItem } from '../components/interface'
import { ExclamationCircleFilled } from '@ant-design/icons'
import ReactBus from '@/utils/react-bus'
import reactBus from '@/utils/react-bus'
import My_address from '../components/my_address'

const dict = await getDictDetails(
	`finance_price_application_status,finance_price_application_scene_type,oppty_cross_regional_approval_result,
commodity_product_line_value,commodity_attribute,finance_price_application_modification_type,
oppty_project_type,oppty_project_status,finance_price_application_contract_option,contract_type,
contract_terms_type,contract_price_type,contract_payment_collection_condition,order_type,order_status,
finance_price_application_commodity_source,contract_performance_clause_settlement_method,contract_terms_type,
commodity_application_dimension,finance_price_application_declaration_type,finance_price_application_resource_category,
finance_price_application_import_scene_type
`,
	false,
	ObjectMapStructure
)

export default () => {
	const { state, pathname } = useLocation()
	const formRef = useRef<FormInstance>(null)
	const [paymentForm] = Form.useForm()
	const { user } = useSelector((store: StoreState) => store.counter)
	const navigate = useNavigate()
	const [recordData, setRecordData] = useState([])
	const [summary, setSummary] = useState<any>({})
	const [form] = Form.useForm()
	const [customePageSize, setCustomePageSize] = useLocalStorageState<number | undefined>('CustomePageSize')
	const [supplier, setSupplier] = useState(0) // 顶级组织ID
	// 产品线
	const [productType, setProductType] = useState('')
	// 场景类型
	const [sceneType, setSceneType] = useState(0)
	// 项目信息
	const [projectDetailState, setProjectDetailState] = useState<any>({})
	// 关联合同
	const [contractOptionList, setContractOptionList] = useState<any>([])
	// 合同信息
	const [contractDetailState, setContractDetailState] = useState({})
	// 合同履约条款
	const [contractTable, setContractTable] = useState<any>([])
	// 选择商品
	const [rowSelect, setRowSelect] = useState<PAItem[]>([])
	// 申请方的下级渠道网点集合
	const [outletsList, setOutletsList] = useState<any>({})
	// 缓存
	const [cachesData, setCachesData] = useSetState<any>({})
	const [querySelect, setQuerySelect] = useState<{
		showQuery: boolean
		rowList: PAItem[]
		params?: Record<string, string>
	}>({
		showQuery: false,
		rowList: []
	})
	const [selectModal, setSelectModal] = useSetState<{
		visible: boolean
		type: number // 1-选择项目 2-选择政策 3-批量使用政策
		id: number
		productionCodeId: number
		key: string
		commodityKeyList?: { [key: string]: number | string }[]
		keyList?: string[]
	}>({
		type: 1,
		visible: false,
		id: 0,
		key: '',
		productionCodeId: 0,
		keyList: []
	})
	const [changeFormRender, setChangeFormRender] = useState(false)
	// 关联项目|选择政策
	const [chosenData, setChosenData] = useSetState({
		label: '',
		value: 0,
		correspondingBusinessDeptName: '',
		correspondingBusinessDept: 0
	})
	const modalAdd = async (val: any) => {
		if (val.type === 1) {
			if (val.id) {
				formRef.current?.setValues({
					projectId: val.id,
					contractId: undefined
				})
				setCachesData({
					projectId_c: val.id,
					projectName_c: val.name,
					contractId_c: undefined
				})
				await getContractInfoByProjectId(val.id).then(res => {
					setContractOptionList(
						res.data?.map((i: any) => {
							return { label: i.contractName, value: i.id }
						})
					)
				})
				await getProjectInfoByParam({ id: val.id }).then(res => {
					setChosenData({
						label: val.name,
						value: val.id,
						correspondingBusinessDeptName: res.data.correspondingBusinessDeptName,
						correspondingBusinessDept: res.data.correspondingBusinessDept
					})
					formRef.current?.setValues({
						customerName: res.data.customerName ?? '--',
						correspondingBusinessDeptName: res.data.correspondingBusinessDeptName
					})
					setProjectDetailState({ ...res.data, projectSetId: val.id })
				})
				await getSubordinateOutletsLists(user.outletsId ?? 0, user.currentOrgId ?? 0)
			}
			setRowSelect([])
			setChangeFormRender(!changeFormRender)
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
					(i.key === selectModal.key && val.type === 2) ||
					(val.type === 3 && selectModal.keyList?.includes(i.key))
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
			form?.setFieldsValue(formList)
		}
		setSelectModal({ type: 0, visible: false })
	}
	const modalClose = (type: number, row: any, rowId: any) => {
		setSelectModal({ visible: false })
	}
	const [orderCommodityModal, setOrderCommodityModal] = useSetState({
		id: 0,
		visible: false,
		loading: false
	})
	const disabledDate: RangePickerProps['disabledDate'] = current => {
		return current && current < dayjs().subtract(1, 'days').endOf('day')
	}
	// 付款条件
	const [rowCondition, setRowCondition] = useState<any>([])
	const [condition, setCondition] = useSetState<any>({
		termOptions: [],
		termSelect: {},
		setTlementOptions: []
	})
	// 简要信息
	const detailsInfo = [
		{ name: '创建人', value: 'createdByName', type: 1 },
		{ name: '申请方', value: 'applicantName', type: 2 },
		{ name: '受理方', value: 'receiverCompanyName', type: 2 }
	]
	const getTitleBar = (props: any) => (
		<TitleBar
			style={{ marginBottom: '0px' }}
			label={<span style={{ fontWeight: 'bold', fontSize: '14px' }}>{props.label}</span>}
		/>
	)
	const SiteInput = ({ readOnly, value, ...rest }: WidgetProps) => {
		const len = rest.schema.title == '创建人' ? 5 : 12
		return value && value?.length > len ? (
			<Tooltip placement="top" title={value} color="#fff" styles={{
                                body: { color: '#333' }
                            }}>
				{value.slice(0, len)}...
			</Tooltip>
		) : (
			value ?? ''
		)
		// <span>{showStringByLength(value, rest.schema.title == '创建人' ? 5 : 12)}</span>
	}
	const getTitleEdit = () => (
		<>
			<div className={modules['info']} style={{ marginTop: '8px', marginLeft: '16px' }}>
				{detailsInfo.map((item, index) => {
					return (
						<div className={modules['layout']} key={index}>
							<span className={modules['info-name']}>{item.name}</span>
							<div style={{ maxWidth: '350px' }} className={modules['value']}>
								{[1, 2].includes(item.type)
									? showStringByLength(summary[item.value], item.type == 1 ? 5 : 12)
									: summary[item.value] ?? ''}
							</div>
						</div>
					)
				})}
			</div>
		</>
	)
	const blank = () => <></>
	const chooseInput = () =>
		state?.type === 'edit' ? (
			<Input disabled value={chosenData.label} />
		) : (
			<div className="project_choose_input" style={{ justifyContent: 'space-between' }}>
				<div style={{ justifyContent: 'space-between', flexGrow: 1, display: 'flex' }}>
					{chosenData.label ? (
						<div>{showStringByLength(chosenData.label, 12)}</div>
					) : (
						<span style={{ color: '#b9b9b9' }}>请选择项目</span>
					)}
					{state?.type === 'edit' ? null : (
						<Typography.Link onClick={() => setSelectModal({ type: 1, visible: true })}>
							选择
						</Typography.Link>
					)}
				</div>
			</div>
		)
	const RegExpRules = (label: string) => {
		return [
			{
				validator: (_: any, value: any) => {
					if (!value || !value.length) {
						return true
					} else if (!/^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/g.test(value)) {
						throw new Error('请输入两位小数')
					} else if (value > 99999999.99) {
						throw new Error('超过最大值')
					} else if (value <= 0) {
						throw new Error('需大于0')
					} else {
						return true
					}
				},
				required: false
			}
		]
	}
	const paymentTable = () => {
		return (
			<div>
				<Button
					style={{ height: '32px', width: '60px' }}
					size="small"
					type="primary"
					onClick={() => {
						// 添加
						const list: any = paymentForm.getFieldsValue()
						const tabs: any = deepCopy(rowCondition)
						const len: string = `-${new Date().getTime()}`
						list[len] = { id: len, termType: undefined, ratio: undefined, settlementMethod: undefined }
						setRowCondition([
							...tabs,
							{ id: len, termType: undefined, ratio: undefined, settlementMethod: undefined }
						])
						paymentForm.setFieldsValue(list)
						setCachesData({
							paymentTerms_c: Object.values(list)
						})
					}}
				>
					添加
				</Button>
			</div>
		)
	}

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
					options: dict.map?.finance_price_application_scene_type?.flatMap((i: { label: string, value: string }) => i.label === '合同生成价' ? [] : [{ ...i, value: Number(i.value) }]) ?? []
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
					options: contractOptionList
				}
			},
			contractFile: {
				title: '上传合同',
				widget: 'inlineUpload',
				rules: [
					{
						required: true,
						message: '请上传合同文件'
					}
				],
				hidden: '{{!([2, 5].includes(formData.sceneType) && formData.contractOption == 2)}}',
				props: {
					accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					singleMaxSize: 10,
					maxNum: 1,
					upName: '上传合同'
					// disable: true
				}
			},
			explainFile: {
				title: '上传说明',
				widget: 'inlineUpload',
				rules: [
					{
						required: true,
						message: '请上传说明文件'
					}
				],
				hidden: '{{!([2, 5].includes(formData.sceneType) && formData.contractOption == 3)}}',
				props: {
					accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					singleMaxSize: 10,
					maxNum: 1,
					upName: '上传说明'
				}
			},
			specialApproval: {
				type: 'string',
				title: '申请特批',
				hidden: ['add', 'import'].includes(state?.type) || summary.status !== 23,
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
				widget: 'inlineUpload',
				rules: [
					{
						required: true,
						message: '请上传特批说明'
					}
				],
				hidden: '{{formData.specialApproval !== 1}}',
				props: {
					accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					singleMaxSize: 10,
					maxNum: 1,
					upName: '上传文件'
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
				widget: 'inlineUpload',
				props: {
					accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					singleMaxSize: 10,
					maxNum: 10,
					multiple: true,
					upName: '上传附件'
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
	const [chooseVisible, setChooseVisible] = useState<boolean>(false)
	const itemsTabs = () => {
		const list_A = {
			key: '1',
			label: '价格清单',
			children: (
				<div className={modules['content']}>
					<ShooseCommodity
						setRowSelect={setRowSelect}
						rowSelect={rowSelect}
						productType={productType}
						setChooseVisible={setChooseVisible}
						dict={dict}
						form={form}
						status={summary.status}
						querySelect={querySelect}
						setQuerySelect={setQuerySelect}
						sceneType={sceneType}
						setSelectModal={setSelectModal}
						setOrderCommodityModal={setOrderCommodityModal}
						detail={summary}
						outletsList={outletsList}
						projectDetailState={projectDetailState}
					/>
					<ShooseCommodityModal
						setRowSelect={setRowSelect}
						rowSelect={rowSelect}
						productType={productType}
						setQuerySelect={setQuerySelect}
						setProductType={setProductType}
						chooseVisible={chooseVisible}
						setChooseVisible={setChooseVisible}
						summary={summary}
						supplier={supplier}
						form={form}
						dict={dict}
						sceneType={sceneType}
						cachesData={cachesData}
						projectDetailState={projectDetailState}
						customePageSize={customePageSize}
						setCustomePageSize={setCustomePageSize}
					/>
				</div>
			)
		}
		const list_B = {
			key: '2',
			label: '修改记录',
			children: <ModifyRecord recordData={recordData} dict={dict} />
		}
		const list_C = {
			key: '3',
			label: '项目信息',
			children: <ProjectInformation detailState={projectDetailState} dict={dict} />
		}
		const list_D = {
			key: '4',
			label: '合同信息',
			children: (
				<ContractInformation detailState={contractDetailState} contractTable={contractTable} dict={dict} />
			)
		}
		const val = formRef.current?.getValues()
		const list: any = [list_A]
		if (state?.type == 'edit' && summary.status == 23) {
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
	}
	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '', msg: '', warningMsg: '' }
	})
	const onClose = () => {
		setModalData({ visible: false, operateType: '' })
	}

	const getSubordinateOutletsLists = async (outletsId: number, saleSystemOrgId: number) => {
		await getSubordinateOutletsList({ outletsId, saleSystemOrgId }).then(res => {
			let list: any = {}
			res.data?.map((i: { id: number }) => {
				list[i.id] = i
			})
			setOutletsList(list)
		})
	}

	// 项目-付款条件
	const getPaymentTerm = (paymentTermVOList: any) => {
		const aa: any = []
		const bb: any = {}
		const cc: any = {}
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
			setTlementOptions: dict.map.contract_performance_clause_settlement_method
		}
		setRowCondition(aa)
		setCondition(conditionList)
		paymentForm.setFieldsValue(bb)
		// 缓存
		setCachesData({
			paymentTerms_c: paymentTermVOList
		})
	}

	const getContractData = async (contractId: number) => {
		// 合同信息
		await getContractInfo(contractId).then(res => {
			setContractDetailState(res.data)
		})
		await getContractInfoDetails(contractId).then(res => {
			setContractTable(res.data.performanceClauseList ?? [])
		})
	}

	const setPriceList = async (setData: any, setPrice?: Record<string, { [key: string]: number }>) => {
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
						: i.factoryPrice
				}
				list[`${i.id}-${i.productionCodeId || i.commodityId}`] = item
				return item
			})
		)
		setRowSelect(lists)
		form.setFieldsValue(list)
	}

	const getListCommodityPriceForPriceApplication = async (
		receiverChannelOutletsId: number,
		list: any,
		regionCode: number
	) => {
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

	const getTakeDeliveryAddressList = (val: number) => {
		const list = val
			? [
				Number(val.toString()?.substring(0, 2) + '0000'),
				Number(val.toString()?.substring(0, 4) + '00'),
				Number(val.toString()?.substring(0, 6)),
				Number(val)
			]
			: undefined
		return list
	}

	const init = () => {
		let projectData = {}
		let newProjectData: any = {}
		const stateCachesData = state?.cachesData && !state?.newOpen ? state?.cachesData ?? {} : {}
		setCachesData(state?.cachesData ?? {})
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
			querySelect_c
		} = stateCachesData ?? {}

		// 顶级组织id
		getSuperiorChannelOutletsRootOrgInfo({}).then(res => {
			setSupplier(res.data.id)
		})
		// 付款条件select-option
		setCondition({
			termOptions: dict.map.contract_terms_type.map((i: any) => {
				return {
					...i,
					disabled: false
				}
			}),
			setTlementOptions: dict.map.contract_performance_clause_settlement_method
		})
		const getProjectData = async (projectId: number) => {
			// 项目信息
			await getProjectInfoByParam({ id: projectId }).then(res => {
				newProjectData = res.data
				setChosenData({ correspondingBusinessDeptName: res.data.correspondingBusinessDeptName })
				setProjectDetailState({ ...res.data, projectSetId: projectId })
			})
			// 项目合同选项
			await getContractInfoByProjectId(projectId).then(res => {
				const optionList = res.data?.map((i: any) => {
					return { label: i.contractName, value: i.id }
				})
				setContractOptionList(optionList)
			})
			// 付款条件
			if (!paymentTerms_c) {
				(await state?.id) &&
					associations(state?.id).then(res => {
						projectData = {
							...res.data,
							isStrategicHeadquartersCustomer: res.data.isStrategicHeadquartersCustomer ? 1 : 0
						}
						getPaymentTerm(res.data.paymentTermVOList ?? [])
					})
			} else {
				// 使用缓存
				getPaymentTerm(paymentTerms_c ?? [])
			}
		}

		if (state?.type === 'edit' && state?.id) {
			getSummary(state?.id).then(async res => {
				// 项目相关
				res.data.projectId && (await getProjectData(res.data.projectId))
				// 项目合同相关
				if (contractId_c || res.data.contractId) {
					await getContractData(contractId_c || res.data.contractId)
				}
				// 产品线
				setProductType(productType_c || res.data.productLineValue)
				// 关联项目
				setChosenData({ label: res.data?.projectName ?? '', value: res.data?.projectId ?? '' })
				await getDetail(state?.id).then(async ({ data }) => {
					const summarydata = { ...res.data, ...data }
					const formRefValues = {
						...res.data,
						...data,
						...projectData,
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
						fileVO: data.fileVO ? [data.fileVO] : undefined,
						file: data.attachmentFileVOList?.length > 0 ? data.attachmentFileVOList : undefined,
						contractOption: res.data.contractOption?.toString(),
						contractFile: res.data.contractFile
							? [
								{
									id: res.data.contractFile.id,
									name: res.data.contractFile.name,
									src: res.data.contractFile.ossUrl ?? '',
									type: res.data.contractFile.type
								}
							]
							: null,
						explainFile: res.data.explainFile
							? [
								{
									id: res.data.explainFile.id,
									name: res.data.explainFile.name,
									src: res.data.explainFile.ossUrl ?? '',
									type: res.data.explainFile.type
								}
							]
							: null,
						correspondingBusinessDeptName: newProjectData.correspondingBusinessDeptName ?? '--',
						takeDeliveryAddress: getTakeDeliveryAddressList(data?.shippingAddressDowntownCode)
					}
					setSceneType(Number(data.sceneType))
					setSummary(summarydata)
					formRef.current?.setValues(formRefValue_c || formRefValues)
					setCachesData({
						formRefValue_c: formRefValue_c || formRefValues
					})
					if (rowSelect_c) {
						const list: Record<string, PAItem> = {}
						rowSelect_c?.map((i: any, index: number) => {
							list[`${i.key}`] = i
						})
						querySelect_c?.showQuery && setQuerySelect(querySelect_c)
						setRowSelect(rowSelect_c ?? [])
						form.setFieldsValue(list ?? {})
					} else {
						await getPriceList(state?.id).then(async res_a => {
							// 驳回 - 获取出厂价/采购价
							if (res?.data?.status === 23 && data?.sceneType === 5) {
								getListCommodityPriceForPriceApplication(
									res.data?.receiverChannelOutletsId,
									res_a.data,
									Number(data?.shippingAddressDowntownCode?.toString()?.substring(0, 2) + '0000')
								)
							} else {
								setPriceList(res_a.data)
							}
						}).catch(() => {
							setCachesData({ rowSelect_c: false })
						})
					}
				})
			})
			// 修改记录
			getModificationHistory(state?.id).then(({ data }) => {
				setRecordData(data)
			})
			getSubordinateOutletsLists(outletsId_c || (user.outletsId ?? 0), currentOrgId_c || (user.currentOrgId ?? 0))
		} else if ((state?.type === 'import' && state?.importData) || ['add'].includes(state?.type)) {
			const data = state.importData ?? {}
			const importData: any = {
				outletsId_c: outletsId_c || (user.outletsId ?? 0),
				currentOrgId_c: currentOrgId_c || (user.currentOrgId ?? 0),
				sceneType_c: formRefValue_c?.sceneType || (data?.sceneType ?? 0),
				productType_c: productType_c || (data?.productLineValue ?? 0),
				projectId_c: projectId_c || (data?.projectId ?? 0),
				projectName_c: projectName_c || (data?.projectName ?? ''),
				contractId_c: contractId_c || (data?.contractId ?? undefined),
				paymentTerms_c: paymentTerms_c || (data?.paymentTerms ?? [])
			}
			setCachesData({ ...cachesData, ...importData })
			getSubordinateOutletsLists(importData.outletsId_c, importData.currentOrgId_c)
			const fn = async () => {
				// 场景类型
				setSceneType(importData.sceneType_c)
				// 产品线
				setProductType(importData.productType_c)
				// 项目相关
				if ([2, 5].includes(Number(importData.sceneType_c))) {
					if (importData.projectId_c) {
						// 关联项目
						setChosenData({ label: importData.projectName_c, value: importData.projectId_c })
						await getProjectData(importData.projectId_c)
					}
					// 项目合同相关
					importData.contractId_c && getContractData(importData.contractId_c)
					// 付款条件
					getPaymentTerm(importData.paymentTerms_c)
				}
				// 基础信息
				if (!formRefValue_c) {
					const formRefValues = {
						createdByName: user.nickname,
						applicantName: user.outletsName,
						receiverCompanyName: state?.name ?? '',

						priceCode: data?.priceCode,
						estimateDeliveryTime: data?.estimateDeliveryTime
							? dayjs(data.estimateDeliveryTime).format('YYYY-MM-DD')
							: undefined,
						sceneType: data?.sceneType,
						applicationReason: data?.applicationReason,
						contractOption: data?.contractId ? '1' : undefined,
						contractId: data?.contractId ?? undefined, // 关联合同
						projectId: data?.projectId,
						productLineValue: data?.productLineValue,
						correspondingBusinessDeptName: newProjectData.correspondingBusinessDeptName ?? '--', // 业务科室
						customerName: newProjectData.customerName, // 客户名称
						takeDeliveryAddress: getTakeDeliveryAddressList(data?.shippingAddressDowntownCode),
						// 造价-总价-安装费
						engineeringContractTotalCost: data?.engineeringContractTotalCost,
						bidTotalPrice: data?.bidTotalPrice,
						installationFee: data?.installationFee
					}
					formRef.current?.setValues(formRefValues)
					setCachesData({
						formRefValue_c: formRefValues
					})
				} else {
					// const
					const formRefValues = {
						...formRefValue_c,
						correspondingBusinessDeptName: newProjectData.correspondingBusinessDeptName ?? '--', // 业务科室
						customerName: newProjectData.customerName, // 客户名称
						contractId: importData.contractId_c,
						projectId: importData.projectId_c
					}
					formRef.current?.setValues(formRefValues)
					// cachesData.formRefValue_c = formRefValues
				}
				// 价格清单
				if (rowSelect_c) {
					const list: Record<string, PAItem> = {}
					rowSelect_c?.map((i: any, index: number) => {
						list[`${i.key}`] = i
					})
					setRowSelect(rowSelect_c ?? [])
					querySelect_c?.showQuery && setQuerySelect(querySelect_c)
					form.setFieldsValue(list ?? {})
				} else {
					let timeKey = new Date().getTime()
					const list: Record<string, PAItem> = {}
					const lists = data?.priceList?.map((i: any, index: number) => {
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
					if (data?.priceList?.length && data.shippingAddressDowntownCode && data?.sceneType === 5) {
						getListCommodityPriceForPriceApplication(
							state?.receiverOutletsId,
							lists,
							Number(data?.shippingAddressDowntownCode?.toString()?.substring(0, 2) + '0000')
						)
					} else {
						setRowSelect(lists ?? [])
					}
					form.setFieldsValue(list ?? {})
				}
				setChangeFormRender(!changeFormRender)
			}
			fn()
		}
	}

	const getErrorData = (data: any) => {
		const PolicyErrList: string[] = []
		const modelErrList: string[] = []
		const applicationErrList: string[] = []
		const applicationUnitPriceErrList: string[] = []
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
				}
				if (modelErrList.includes(comKey)) {
					return { ...i, commodityModelErr: '无有效的商品价格' }
				} else {
					return i
				}
			})
		)
		form.setFields(datList)
		setOrderCommodityModal({ loading: false })
	}

	const setStateToMenu = (val?: boolean) => {
		val ? navigate('/finance/price-apply') : reactBus.$emit('closeCurrentPage')
	}

	useEffect(init, [])

	useEffect(() => {
		setCachesData({
			querySelect_c: querySelect,
			rowSelect_c: rowSelect,
			productType_c: productType,
			pathname_c: pathname
		})
	}, [changeFormRender, querySelect, rowSelect, productType])

	useEffect(() => {
		if (Object.keys(cachesData).length !== 0) {
			ReactBus.$emit('update-sub-menu', {
				...state,
				cachesData: cachesData ? cachesData : null,
				newOpen: false
			})
		}
	}, [cachesData])

	return (
		<>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}>
				{state?.type === 'edit' ? (
					<div style={{ marginLeft: '16px' }}>
						<span className={modules['headName']}>价格单号 : {`${summary.code ?? ''}`}</span>
						{summary.status ? (
							<span
								className={modules['status']}
								style={{ background: getOrderStatusColor(summary.status), color: '#ffffff' }}
							>
								{dict.finance_price_application_status[summary.status] ?? ''}
							</span>
						) : null}
					</div>
				) : null}
				<FormRender
					className={modules['content']}
					style={{ width: '100%', marginRight: '4px' }}
					ref={formRef}
					colon={false}
					schema={formList}
					watch={{
						contractOption: val => {
							setChangeFormRender(!changeFormRender)
						},
						contractId: val => {
							setCachesData({
								contractId_c: val
							})
							getContractInfo(val).then(res => {
								setContractDetailState(res.data)
							})
							getContractInfoDetails(val).then(res => {
								setContractTable(res.data.performanceClauseList ?? [])
							})
							setChangeFormRender(!changeFormRender)
						},
						sceneType: val => {
							setChangeFormRender(!changeFormRender)
							setSceneType(val)
							form.resetFields()
							formRef.current?.setValueByPath(
								'correspondingBusinessDeptName',
								chosenData.correspondingBusinessDeptName && [2, 5].includes(val)
									? chosenData.correspondingBusinessDeptName
									: '--'
							)
							setRowSelect([])
							setQuerySelect({ showQuery: false, rowList: [] })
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
										: summary.receiverChannelOutletsId,
									rowSelect,
									val[0]
								)
							}
						},
						'#': (val: any) => {
							setCachesData({
								formRefValue_c: val
							})
						}
					}}
					widgets={{ getTitleEdit, getTitleBar, SiteInput, chooseInput, blank, paymentTable, My_address }}
				/>
				{[2, 5].includes(sceneType) && (
					<div style={{ display: 'flex', width: '100%' }} className={modules['conditionClass']}>
						<div style={{ width: '150px' }}></div>
						<Form form={paymentForm} style={{ width: 'calc(100% - 150px)' }}>
							<Table
								dataSource={rowCondition}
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
												// type="link"
												style={{ color: 'red' }}
												onClick={() => {
													// 删除
													const list: any = deepCopy(paymentForm.getFieldsValue())
													const tabs: any = deepCopy(rowCondition)
													const aa: any = deepCopy(condition.termSelect)
													delete aa[record.id]
													setRowCondition(tabs.filter((i: any) => i.id !== record.id))
													setCondition({
														termOptions: condition.termOptions.map((i: any) => {
															return {
																...i,
																disabled:
																	list[record.id]?.termType == i.value
																		? false
																		: i.disabled
															}
														}),
														termSelect: aa
													})
													delete list[record.id]
													paymentForm.setFieldsValue(list)
													setCachesData({
														paymentTerms_c: Object.values(list)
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
														const list = condition.termSelect
														list[record.id] = e
														setCondition({
															termOptions: condition.termOptions.map((i: any) => {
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
				<Tabs style={{paddingBottom: '16px'}} defaultActiveKey="1" items={itemsTabs()}></Tabs>
			</ScrollBar>
			<div className={modules['bottom-bth']}>
				<Space size={16}>
					<Button onClick={() => setStateToMenu(true)}>取消</Button>
					<Button
						type="primary"
						disabled={rowSelect.length == 0}
						loading={orderCommodityModal.loading}
						onClick={() => {
							setOrderCommodityModal({ loading: true })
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
														[2, 5].includes(val.sceneType) && Number(chosenData.value) > 0
															? chosenData.value
															: null, // 关联项目
													projectName: [2, 5].includes(val.sceneType)
														? chosenData.label
														: null,
													contractOption: val.contractOption, // 合同信息
													contractId: val.contractId, // 关联合同
													contractName:
														contractOptionList.filter(
															(i: any) => i.value == val.contractId
														)[0]?.label ?? '',
													correspondingBusinessDept: chosenData.correspondingBusinessDept, // 业务科室
													contractFile: val.contractFile
														? {
															// 上传合同
															id: val.contractFile[0].id,
															name: val.contractFile[0].name,
															ossUrl: val.contractFile[0].src,
															type: isImage(val.contractFile[0].name) ? '1' : '2'
														}
														: null,
													explainFile: val.explainFile
														? {
															// 说明文件
															id: val.explainFile[0].id,
															name: val.explainFile[0].name,
															ossUrl: val.explainFile[0].src,
															type: isImage(val.explainFile[0].name) ? '1' : '2'
														}
														: null,
													attachmentFileList: val.file?.map((i: any) => {
														return {
															// 附件文件
															id: i.id,
															name: i.name,
															ossUrl: i.src,
															type: isImage(i.name) ? '1' : '2'
														}
													}),
													applicationReason: val.applicationReason,
													projectInfo:
														[2, 5].includes(val.sceneType) && chosenData.value
															? {
																// 项目信息
																customerName:
																	val.customerName !== '--'
																		? val.customerName
																		: null,
																isStrategicHeadquartersCustomer:
																	val.isStrategicHeadquartersCustomer
																		? true
																		: false,
																engineeringContractTotalCost:
																	val.engineeringContractTotalCost,
																bidTotalPrice: val.bidTotalPrice,
																installationFee: val.installationFee,
																paymentTermList: chosenData.value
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
														const params = {
															...param,
															productLineValue: productType, // 产品线
															priceList: rowSelect?.map((i: any) => {
																i.pricesname &&
																	i.applicationQuantity &&
																	Number(i.pricesk) < Number(i.applicationQuantity)
																	? (okk = true)
																	: null
																return {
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
																	executorUnitPrice: outletsList?.[
																		projectDetailState
																			?.executiveSubjectChannelOutletsId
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
																	.catch(({ code, msg, data, popupType }) => {
																		onClose()
																		if (msg && popupType == 2) {
																			setModalData({
																				visible: true,
																				operateType:
																					ModalTypeEnum.OPERATE_FAIL_TABLE,
																				failData: {
																					title: '新增价格申请',
																					type: '操作',
																					msg: msg,
																					warningMsg: '',
																					table:
																						code === 'G2664'
																							? data?.map(
																								(
																									i: any,
																									index: number
																								) => {
																									return {
																										...i,
																										id: index
																									}
																								}
																							)
																							: ''
																				}
																			})
																			if (code === 'G2664') {
																				getErrorData(data)
																			} else {
																				setOrderCommodityModal({
																					loading: false
																				})
																			}
																		}
																	})
																	.catch(() =>
																		setOrderCommodityModal({ loading: false })
																	)
															}
															if (state?.type === 'edit') {
																const list = {
																	...param,
																	...params,
																	id: state?.id,
																	specialApproval: val.specialApproval ? true : false,
																	specialApprovalFile: val.specialApproval
																		? {
																			name: val.fileVO[0]?.name ?? '',
																			ossUrl: val.fileVO[0]?.src ?? '',
																			type: isImage(val.fileVO[0]?.name ?? '')
																				? 1
																				: 2
																		}
																		: null
																}
																await getUpdate(list)
																	.then(res => {
																		message.success('编辑保存价格申请单成功')
																		setStateToMenu()
																	})
																	.catch(({ code, msg, data, popupType }) => {
																		onClose()
																		if (msg && popupType == 2) {
																			setModalData({
																				visible: true,
																				operateType:
																					ModalTypeEnum.OPERATE_FAIL_TABLE,
																				failData: {
																					title: '编辑价格申请',
																					type: '操作',
																					msg: msg,
																					warningMsg: '',
																					table:
																						code === 'G2664'
																							? data?.map(
																								(
																									i: any,
																									index: number
																								) => {
																									return {
																										...i,
																										id: index
																									}
																								}
																							)
																							: undefined
																				}
																			})
																			if (code === 'G2664') {
																				getErrorData(data)
																			} else {
																				setOrderCommodityModal({
																					loading: false
																				})
																			}
																		}
																	})
																	.catch(() =>
																		setOrderCommodityModal({ loading: false })
																	)
															}
														}
													})
													.catch(err => {
														if (err?.errorFields?.[0].errors?.[0]?.length > 0) {
															message.error(err?.errorFields?.[0].errors?.[0])
														}
													})
													.finally(() => setOrderCommodityModal({ loading: false }))
											})
											.finally(() => setOrderCommodityModal({ loading: false }))
									})
									.catch(err => {
										if (err?.errorFields?.[0].errors?.[0]?.length > 0) {
											message.error(err?.errorFields?.[0].errors?.[0])
										}
									})
									.finally(() => {
										setOrderCommodityModal({ loading: false })
									})
							}, 300)
						}}
					>
						{['add', 'import'].includes(state?.type) ? '新增' : '保存'}
					</Button>
				</Space>
			</div>
			<OperateModal {...modalData} onClose={onClose} />
			<SelectModal
				selectModal={selectModal}
				summary={summary}
				onClose={modalClose}
				onAdd={modalAdd}
				dict={dict}
				supplier={supplier}
				proiectId={[]}
				customePageSize={customePageSize}
				setCustomePageSize={setCustomePageSize}
			/>
			<OrderCommodity
				dict={dict}
				orderCommodityModal={orderCommodityModal}
				setOrderCommodityModal={setOrderCommodityModal}
				rowSelect={rowSelect}
				productType={productType}
				sceneType={sceneType}
				setProductType={setProductType}
				setRowSelect={setRowSelect}
				setQuerySelect={setQuerySelect}
				summary={summary}
				supplier={supplier}
				form={form}
				customePageSize={customePageSize}
				setCustomePageSize={setCustomePageSize}
			/>
		</>
	)
}
