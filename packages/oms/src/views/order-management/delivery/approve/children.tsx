import useLocation from '@/hooks/use-location'
import TitleBar from '@/components/title-bar'
import { useState, useEffect, useRef, useContext, useMemo } from '@shared/deps/react'
import {
	Descriptions,
	Table,
	Button,
	message,
	Tag,
	Modal,
	Tooltip,
	Space,
	Form,
	Row,
	Col,
	Select
} from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import modules from './approve.module.scss'
import { downloadFileFromUrl, getBtnJurisdiction, ReactBus, toPrice } from '@/utils/common'
import FormRender, { FormInstance } from '@/components/form-render'

import {
	batchUpdateBatchNum,
	completeTask,
	deliveryApproval,
	deliveryApprovalStock,
	isCancelWpOrderLink
} from '@/api/order-mangement/delivery'
import dayjs from '@shared/deps/dayjs'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import Head from '../components/head'
import { AContext } from '@/components/approval'
import { PContext } from '.'
import { isNumber } from '@shared/deps/lodash'
import {
	DataType,
	IStockData,
	InfoType,
	batchNumSchema,
	dasicInfo,
	detailsInfo,
	dict,
	getColumns,
	getDTOColumns,
	getStockDetailColumns,
	outputSchedule,
	schemaModal,
	wareHosesOutputSchedule
} from './config'
import { queryTaskFormFieldPermission } from '@/api/finance/price-apply'
import { OrderConfigType } from './interface'
import { ColumnsType } from '@shared/deps/antd'
import TableConfig from '@/components/table-config'
import BatchEditNumModal from './components/batch-edit-num-modal'
import DeliveryLetter from './components/delivery-letter'
import { ParamsProps } from '@/components/approval/interface'
export default function index() {
	const [loading, setLoading] = useState(false)
	const { toggle, onAsyncInit, onCancel, onSetApprovalState, onParamsHandler, processInstanceId, taskKey } =
		useContext(AContext)
	const { state }: { state: any } = useLocation()
	const { onUpdateConfig } = useContext(PContext)
	const formRef = useRef<FormInstance>(null)
	const { Column, ColumnGroup } = Table
	const [open, setOpen] = useState(false)
	// 是否允许操作指定发货基地
	const [isEdit, setIsEdit] = useState(true)
	//  是否允许操作修改批次号
	const [isEditBatchNum, setIsEditBatchNum] = useState(true)
	const [showDownloadDeliveryFileButton, setShowDownloadDeliveryFileButton] = useState(false)
	// 是否显示错误
	const [isShowError, setIsShowError] = useState(false)
	const [approvalConfig, setApprovalConfig] = useSetState<any>({
		supplierOutletsId: 0, // 渠道网点id
		detail: {},
		deliveryType: '',
		deliveryMethod: '',
		pickupInfo: {},
		consigneeInfoDTO: [],
		approvalItemDTOList: [],
		invoiceDetailsInfo: {},
		contractInfoDTO: {}
	})
	// 渠道网点id
	// const [supplierOutletsId, setSupplierOutletsId] = useState()
	const [stockDetail, setStockDetail] = useState<{
		isErp: boolean
		open: boolean
		data: IStockData[]
		warehouseName: string
	}>({ isErp: false, open: false, data: [], warehouseName: '' })
	const [outputData, setOutputData] = useState<any>([])
	const [addId, setAddId] = useState()
	const [endInfo, setEndInfo] = useSetState<InfoType>({
		phoneShow: {
			isShow: false,
			value: {
				consigneePhoneNumber: ''
			}
		},
		addressShow: {
			isShow: false,
			value: {
				// provinceName: '',
				// cityName: '',
				// areaName: '',
				detailedAddress: ''
			}
		},
		idShow: {
			isShow: false,
			value: {
				idCardNumber: ''
			}
		},
		plateShow: {
			isShow: false,
			value: {
				licensePlateNumber: ''
			}
		}
	})
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [orderConfig, setOrderConfig] = useSetState<OrderConfigType>({
		editableFieldTags: [],
		visibleFieldTags: [],
		showContractInfo: []
	})
	// const navigate: any = useNavigate()

	// // 页码
	// const [PaginationProps, setPaginationProps] = useSetState({
	// 	page: 1,
	// 	size: 10,
	// 	total: 0
	// })
	// const [detail, setDetail] = useSetState<{ [key: string]: string | number }>({})

	// const [oneSelf, setOneSelf] = useState(false)
	// const [deliveryType, setDeliveryType] = useState<string | number>('')
	// const [deliveryMethod, setDeliveryMethod] = useState('')
	const [detailsInfos, setDetailsInfos] = useState<{ name: string; value: any }[]>([])
	// const [invoiceDetailsInfo, setInvoiceDetailsInfo] = useState<{ [key: string]: string | number }>({})
	// const [consigneeInfoDTO, setConsigneeInfoDTO] = useState<any>([])
	// const [pickupInfo, setPickupInfo] = useSetState<{
	// 	pickupTime?: number
	// 	pickUpBase?: string
	// }>({})

	// const [deliveryInfoDetailDTOList, setDeliveryInfoDetailDTOList] = useState<any>([])
	// 二类订单实时查询返回空数组，不显示库存数据
	const [isShowWarehouse, setIsShowWarehouse] = useState<boolean>(true)
	const [batchNumModal, setBatchNumModal] = useState(false)
	const [form] = Form.useForm()
	const [isSecondOrderType, setIsSecondOrderType] = useState(false)
	useEffect(() => {
		console.log(open, isSecondOrderType);
		if (open && isSecondOrderType) {
			console.log('设置默认值');
			formRef?.current?.setValueByPath('baseDelivery', 'N42')
		}
	}, [open])

	const initUpdateBatchNum = useMemoizedFn((data: any ,isEditBatchNum?: boolean, deliveryInfoType?: number) => {
		// 没有权限或者是外仓单，无法更新
		if (!isEditBatchNum || deliveryInfoType === 2 ) {
			return data ?? []
		}
		
		const approvalItemDTOList = data?.map((item: any) => {
				let deliveryBatchNum = item.deliveryBatchNum
				// 假如黑名单中不存在，且为标准订单，且排产批次号存在，则回填排产批次号到发货批次号,外仓单也不回填
				if (Number(item.orderType) === 1 && item.productionScheduleBatchNum && !item.deliveryBatchNum) {
					// 假如排产批次号中包含黑名单中的关键词，则不回填
					const hasBlackStr = dict.map.order_refb_keyword_blacklist.some((i: {
						label: string,
						value: string
					}) => item.productionScheduleBatchNum?.includes(i.value))
					if (!hasBlackStr) {
						deliveryBatchNum = item.productionScheduleBatchNum
					}
				}
				return {
					...item,
					deliveryBatchNum: deliveryBatchNum
				}
			}) ?? []
		return approvalItemDTOList
	})

	const getDetail = async (params: { orderId?: number }, isEditBatchNum?: boolean) => {
		let res: any = await deliveryApproval(params)
		if (res.code === '00000') {
			if (res.data.consigneeInfoDTO.selfPickupFile) {
				res.data.consigneeInfoDTO.selfPickupFile = JSON.parse(res.data.consigneeInfoDTO?.selfPickupFile)
			}
			if (res.data.consigneeInfoDTO.directFile) {
				res.data.consigneeInfoDTO.directFile = JSON.parse(res.data.consigneeInfoDTO?.directFile)
			}
			setShowDownloadDeliveryFileButton(res.data.isShowDownloadDeliveryFileButton)
			let approvalItemDTOList = initUpdateBatchNum(res.data?.approvalItemDTOList, isEditBatchNum, res.data?.deliveryInfoType)

			// 是否为二类订单
			const isSecondOrderType = res.data?.approvalItemDTOList?.[0].orderType === 4 ? true : false
			// 可以指定发货基地
			const canSetEdit = res.data?.consigneeInfoDTO?.deliveryType !== '6' && isEditBatchNum
			// 当前发货单对应的订单为二类订单，则发货基地默认为 N42
			if (isSecondOrderType && canSetEdit) {
				 approvalItemDTOList?.forEach((i: any) => {
					i.warehouseCode = 'N42'
				})
			}

			setApprovalConfig({
				supplierOutletsId: res.data?.supplierOutletsId,
				detail: {
					code: res.data?.code ?? '',
					actualPriceSum: res.data?.payableAmount ?? '',
					actualPaymentAmount: res.data?.actualPaymentAmount ?? '',
					createdName: res.data?.createdName ?? '',
					customerName: res.data?.customerName ?? '',
					createdTime: res.data?.createdTime
						? dayjs(res.data?.createdTime).format('YYYY-MM-DD HH:mm:ss')
						: '',
					plannedDeliveryTime: res.data?.plannedDeliveryTime
						? dayjs(res.data?.plannedDeliveryTime).format('YYYY-MM-DD HH:mm:ss')
						: '', // 发货时间
					productLine: res.data?.productLine
				},
				consigneeInfoDTO: res.data?.consigneeInfoDTO ? [{ ...res.data.consigneeInfoDTO }] : [],
				approvalItemDTOList: approvalItemDTOList ?? [],
				invoiceDetailsInfo: res.data?.orderInvoiceInfoDTO ?? {},
				contractInfoDTO: {
					businessPartnerCode: res.data?.businessPartnerCode,
					...res.data?.contractInfoDTO,
					...res.data?.contractInfoDTO?.contractSignTypeDTO
				},
				deliveryType: res.data?.consigneeInfoDTO?.deliveryType,
				deliveryInfoType: res.data?.deliveryInfoType ?? '',
				isNotNeedToPay: res.data?.isNotNeedToPay,
				deliveryMethod: res.data?.consigneeInfoDTO?.deliveryMethod,
				pickupInfo: {
					pickupTime: res.data?.consigneeInfoDTO?.pickupTime
						? dayjs(approvalConfig.pickupInfo.pickupTime).format('YYYY-MM-DD HH:mm:ss')
						: '',
					//  外仓提货取外仓名称展示
					pickUpBase:
						res.data?.consigneeInfoDTO?.deliveryType === '6'
							? res.data?.consigneeInfoDTO?.externalWarehouseName
							: res.data?.consigneeInfoDTO?.warehouseCode
				}
			})
			setIsSecondOrderType(isSecondOrderType)
			if (res.data?.orderFileApprovalVO?.ossUrl) {
				//  存在发货函时回显数据
				const { name, ossUrl, size } = res.data?.orderFileApprovalVO
				form.setFieldsValue({ orderFile: [{ name, size, src: ossUrl }] })
			}
			form.setFieldsValue({ formArr: approvalItemDTOList })
			// 实时获取库存数据重新赋值
			deliveryApprovalStock(state?.businessKey)
				.then(({ data }) => {
					// 二类订单实时查询返回空数组，不显示库存数据
					if (data?.length === 0) {
						setIsShowWarehouse(false)
					} else {
						setIsShowWarehouse(true)
						setLoading(true)
						let deliveryInfoDetailDTOList = [...approvalItemDTOList]
						for (let i in deliveryInfoDetailDTOList) {
							for (let j in data) {
								if (deliveryInfoDetailDTOList[i].orderDeliveryInfoDetailId === data[j].id) {
									deliveryInfoDetailDTOList[i].wareHouses = data?.[j]?.wareHouses
									// 排产批次号赋值
									deliveryInfoDetailDTOList[i].schedulBatchNum = data?.[j]?.batchNum
								}
							}
						}
						setApprovalConfig({
							approvalItemDTOList: deliveryInfoDetailDTOList
						})
						form.setFieldsValue({ formArr: deliveryInfoDetailDTOList })
						setLoading(false)
					}
				})
				.finally(() => {
					setLoading(false)
				})

			// setSupplierOutletsId(res.data?.supplierOutletsId)
			// setDetail({
			// 	code: res.data?.code ?? '',
			// 	actualPriceSum: res.data?.payableAmount ?? '',
			// 	actualPaymentAmount: res.data?.actualPaymentAmount ?? '',
			// 	createdName: res.data?.createdName ?? '',
			// 	customerName: res.data?.customerName ?? '',
			// 	createdTime: res.data?.createdTime ? dayjs(res.data?.createdTime).format('YYYY-MM-DD HH:mm:ss') : '',
			// 	plannedDeliveryTime: res.data?.plannedDeliveryTime, // 发货时间
			// 	productLine: res.data?.productLine
			// })
			// setOneSelf(res.data?.consigneeInfoDTO?.deliveryMethod == 2 ?? false)
			// setDeliveryType(res.data?.consigneeInfoDTO?.deliveryType)
			// setDeliveryMethod(res.data?.consigneeInfoDTO?.deliveryMethod)
			// 配送类型为外仓提货 不出现
			// setPickupInfo({
			// 	pickupTime: res.data?.consigneeInfoDTO?.pickupTime,
			// 	pickUpBase:  //  外仓提货取外仓名称展示
			// 		res.data?.consigneeInfoDTO?.deliveryType === '6'
			// 			? res.data?.consigneeInfoDTO?.externalWarehouseName
			// 			: res.data?.consigneeInfoDTO?.warehouseCode
			// })
			// setConsigneeInfoDTO([{ ...res.data.consigneeInfoDTO }])
			// setDeliveryInfoDetailDTOList(res.data.deliveryInfoDetailDTOList)
			// setInvoiceDetailsInfo(res.data.orderInvoiceInfoDTO)
			if (res.data?.consigneeInfoDTO?.deliveryType === '6') {
				setIsEdit(false)
			}
			// setDetailsInfos([
			// 	{
			// 		name: '商品金额(元)',
			// 		value:
			// 			res.data?.deliveryInfoType == 2 && res.data?.isNotNeedToPay === true
			// 				? '--'
			// 				: res.data?.hasPriceVisible && isNumber(res.data?.totalAmount)
			// 					? toPrice(res.data?.totalAmount)
			// 					: '￥--.--'
			// 	},
			// 	{
			// 		name: '实付金额(元)',
			// 		value:
			// 			Number(res.data?.actualPaymentAmount) >= 0
			// 				? res.data.hasPriceVisible
			// 					? `${toPrice(res.data.actualPaymentAmount) + '元'}`
			// 					: '￥--.--'
			// 				: '--'
			// 	},
			// 	{ name: '交易单号', value: res.data?.orderTradeBillVOList ?? [] }
			// ])
		}
	}

	const init = () => {
		if (state?.businessKey) {
			toggle?.()
			onAsyncInit?.()
				.then(() => {
					// getDetail({ orderId: state?.businessKey })
				})
				.finally(() => {
					toggle?.()
				})
		}
	}

	useEffect(() => {
		init()
	}, [])

	useEffect(() => {
		if (processInstanceId) {
			queryTaskFormFieldPermission({
				processInstanceId: processInstanceId,
				taskKey: taskKey
			}).then(({ data }) => {
				const { visibleFieldTags, editableFieldTags, uneditableFieldTags } = data
				setOrderConfig({
					visibleFieldTags,
					editableFieldTags,
					showContractInfo: [
						'businessPartnerCode',
						'contractNo',
						'contractName',
						'secondaryAccountCode',
						'partyAName',
						'partyBName',
						'partyCName',
						'partyDName',
						'partyEName'
					].filter(i => visibleFieldTags?.includes(i))
				})
				let isEditBatchNum = true
				// 审批人没有审批权限 不出现
				if (uneditableFieldTags.includes('appointDeliverBaseList')) {
					isEditBatchNum = false
					setIsEdit(false)
					setIsEditBatchNum(false)
				}
				getDetail({ orderId: state?.businessKey }, isEditBatchNum)
			})
		} else {
			getDetail({ orderId: state?.businessKey }, false)
		}
	}, [processInstanceId])

	useEffect(() => {
		if (onUpdateConfig) {
			onUpdateConfig(
				taskKey
					? {
						okButtonProps: {
							onClick: taskHandlerRequest
						},
						cancelButtonProps: {
							value: undefined
						}
					}
					: {
						okButtonProps: {
							onClick: taskHandlerRequest,
							show: false
						},
						cancelButtonProps: {
							value: '关闭'
						}
					}
			)
		}
	}, [onUpdateConfig, taskKey])

	const taskHandlerRequest = useMemoizedFn(async () => {
		// console.log('2');
		const businessDataJson: any = {
			appointDeliverBaseList: []
		}

		onParamsHandler?.().then(async params => {
			businessDataJson.eventName = params?.actionName
			businessDataJson.approvalComments = params?.content
			businessDataJson.id = state?.businessKey
			if (params?.actionType !== 2 && orderConfig.editableFieldTags?.includes('orderFileApprovalVO')) {
				//  审批动作=通过时且发货涵可编辑时，需要校验发货函是否已上传
				await form.validateFields(['orderFile'])
				if (form.getFieldValue('orderFile')) {
					const { src, size, name } = form.getFieldValue('orderFile')?.[0]
					businessDataJson.orderFile = {
						name,
						size,
						ossUrl: src
					}
				}
			}
			// 驳回的时候不用校验是否有发货基地
			// 发货基地
			for (let i in approvalConfig.approvalItemDTOList) {
				// console.log(approvalConfig.deliveryInfoDetailDTOList);
				// console.log(approvalConfig.deliveryInfoDetailDTOList[i].warehouseCode);
				if (approvalConfig.approvalItemDTOList[i]?.warehouseCode) {
					businessDataJson.appointDeliverBaseList.push({
						consigneeInfoId: approvalConfig.approvalItemDTOList[i].consigneeInfoId,
						warehouseCode: approvalConfig.approvalItemDTOList[i].warehouseCode
					})
				} else {
					// 具有指定发货基地权限，但是没指定, 不驳回才校验
					if (isEdit === true && params?.actionType !== 2) {
						setIsShowError(true)
						message.error('商品的发货基地不能为空，请核对')
						return
					}
				}
			}
			if (params?.actionType !== 2) {
				const approvalItemDTOList = approvalConfig.approvalItemDTOList ?? []
				const wpOrderCodeList = Array.from(
					new Set(approvalItemDTOList.map((item: any) => item?.wpOrderLineCode).filter(Boolean))
				) as string[]
				if (wpOrderCodeList.length > 0) {
					// 调用网批接口即可，不需要管结果，除了网络异常，都需要往后走
					await isCancelWpOrderLink({
						deliveryType: approvalConfig.deliveryType,
						wpOrderCodeList
					})
				}
			}
			onSubmit(params, businessDataJson)
		})
	})

	//  提交审批
	const onSubmit = useMemoizedFn((params: ParamsProps, businessDataJson: any) => {
		if (params?.actionType !== 2 && !isSecondOrderType) {
			//  非二类发货单，非驳回操作时，先批量更新批次号，再提交审批
			const batchNumDTOList = form
				.getFieldsValue()
				?.formArr?.map((i: { id: number; deliveryBatchNum: number }) => {
					return { id: i.id, batchNum: i.deliveryBatchNum }
				})
			batchUpdateBatchNum(batchNumDTOList).then(() => {
				submitTask(params, businessDataJson)
			})
		} else {
			submitTask(params, businessDataJson)
		}
	})

	//  提交审批任务
	const submitTask = useMemoizedFn((params: ParamsProps, businessDataJson: any) => {
		onSetApprovalState?.({ submit: true })
		completeTask({
			...params,
			businessDataJson: JSON.stringify(businessDataJson)
		})
			.then(() => {
				message.success('提交成功')
				onCancel?.()
			})
			.catch(() => {
				onSetApprovalState?.({ submit: false })
			})
	})

	const getShowByValue = (value: string, fileUrl: string, fileName: string) => {
		const showFileStringByLength = (str: string | undefined, length: number, strForEmpty?: string) => {
			if (!str) return strForEmpty || ''

			let fontLength = str.lastIndexOf('.')
			return fontLength > length ? (
				<Tooltip placement="top" title={str} color="#ECECEC" styles={{ body: { color: '#333' } }}>
					...{str.slice(fontLength - length, str.length)}
				</Tooltip>
			) : (
				str
			)
		}
		return value ? (
			<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
				{showFileStringByLength(value, 12)}
				<span
					style={{ marginLeft: ' 6px', color: '#503fa6' }}
					onClick={
						() => downloadFileFromUrl(fileUrl, fileName)
						// downLoadFileFromID({ fileName: value, fileType, orderId }, value, downloadOrderLinkOpptyFile)
					}
				>
					<DownloadOutlined />
				</span>
			</span>
		) : (
			'/'
		)
	}

	const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
		setSelectedRowKeys(newSelectedRowKeys)
	}

	const onDetermine = useMemoizedFn(async () => {
		try {
			const params = await formRef.current?.validateFields()
			let list = form.getFieldsValue()?.formArr
			for (let i in list) {
				if (addId) {
					if (list[i].id === addId) {
						list[i].warehouseCode = params?.baseDelivery
					}
				} else {
					for (let j of selectedRowKeys) {
						if (list[i].id === j) {
							list[i].warehouseCode = params?.baseDelivery
						}
					}
				}
			}
			setApprovalConfig({ approvalItemDTOList: list })
			form.setFieldsValue({ formArr: list })
			// setDeliveryInfoDetailDTOList(list)
			setOpen(false)
			setAddId(undefined)
			formRef.current?.resetFields()
		} catch (e) {
			console.log(e)
		}
	})
	const getShowViwe = (i: Record<string, string>, value: string | number) => {
		if (!value) {
			return false
		}
		if (!orderConfig.visibleFieldTags.includes(i.purview)) {
			return false
		}
		return true
	}

	const onDetermineBatchNum = useMemoizedFn(data => {
		const newData = form.getFieldsValue()?.formArr.map((i: { id: number; deliveryBatchNum: string }) => {
			return {
				...i,
				deliveryBatchNum: selectedRowKeys.includes(i.id) ? data.deliveryBatchNum : i.deliveryBatchNum
			}
		})
		setApprovalConfig({ approvalItemDTOList: newData })
		form.setFieldsValue({ formArr: newData })
	})

	const newColumns = useMemo(() => {
		let columns = getDTOColumns(
			setOpen,
			setStockDetail,
			setAddId,
			isEdit,
			approvalConfig.deliveryType,
			approvalConfig.consigneeInfoDTO?.[0]?.externalWarehouseName,
			approvalConfig.consigneeInfoDTO?.[0]?.externalWarehouseCode,
			approvalConfig.supplierOutletsId,
			setOutputData,
			loading,
			isShowError,
			isEditBatchNum,
			approvalConfig
		)
		if (approvalConfig.approvalItemDTOList?.[0]?.contractCode) {
			const orderTypeIndex = columns.findIndex((column: any) => column?.dataIndex === 'orderType')
			columns.splice(orderTypeIndex + 1, 0,
				{
					title: '关联合同',
					width: 160,
					dataIndex: 'contractCode',
					render: (value: string, record: any) =>
						value ? `${value}${record.contractName ? `(${record.contractName})` : ''}` : '--'
				},
				{
					title: '关联报价单',
					width: 160,
					dataIndex: 'priceCode',
					render: (value: string) => value || '--'
				},
				{
					title: '报价单商品型号',
					width: 180,
					dataIndex: 'priceCommodityModel',
					render: (value: string) => value || '--'
				},
				{
					title: '报价单商品编码',
					width: 180,
					dataIndex: 'priceCommodityCode',
					render: (value: string) => value || '--'
				},
				{
					title: '报价单商品生产用编码',
					width: 200,
					dataIndex: 'priceProductionCode',
					render: (value: string) => value || '--'
				}
			)
		}
		if (isSecondOrderType) {
			//  二类发货单不展示以下字段
			columns = columns.filter(
				(i: any) =>
					![
						'orderTime',
						'deliveryTime',
						'productionScheduleDate',
						'productionScheduleBatchNum',
						'productionBase',
						'deliveryBatchNum'
					].includes(i?.dataIndex)
			)
		} else {
			//  非二类发货单不展示以下字段
			columns = columns.filter((i: any) => !['equipmentDeliveryAddressDTO'].includes(i?.dataIndex))
		}
		const newColumns: ColumnsType<DataType> = []
		columns.forEach((i: any) => {
			if (i.dataIndex !== 'wareHoses') {
				newColumns.push({
					...i
				})
			} else if (isShowWarehouse === true) {
				newColumns.push({
					title: '库存数据',
					children: i.render
				})
			}
		})
		return newColumns
	}, [
		isEdit,
		approvalConfig.deliveryType,
		approvalConfig.consigneeInfoDTO?.[0]?.externalWarehouseName,
		approvalConfig.consigneeInfoDTO?.[0]?.externalWarehouseCode,
		approvalConfig.supplierOutletsId,
		loading,
		isShowError,
		approvalConfig,
		isShowWarehouse,
		isEditBatchNum,
		form,
		isSecondOrderType
	])

	return (
		<div>
			<div style={{ marginBottom: '8px' }}>
				<Head detail={approvalConfig.detail} dict={dict} approve={true}></Head>
			</div>
			<>
				{orderConfig.showContractInfo?.length > 0 ? (
					<>
						<TitleBar label={<span style={{ fontWeight: 'bold' }}>基础信息</span>}></TitleBar>
						<Descriptions column={3}>
							{dasicInfo.map((i: any, index: number) => {
								const value = approvalConfig.contractInfoDTO?.[i.value] ?? ''
								const viwe = (
									<Descriptions.Item
										key={index}
										styles={{ content: { color: '#333' } }}
										label={
											<div style={{ color: '#9D9D9D', width: '150px', textAlign: 'end' }}>
												{i.name}
											</div>
										}
									>
										{i.render ? i.render(approvalConfig.contractInfoDTO) : value}
									</Descriptions.Item>
								)
								const showViwe = getShowViwe(i, value)
								return showViwe ? viwe : null
							})}
						</Descriptions>
					</>
				) : (
					<></>
				)}
			</>
			<TitleBar
				style={{ marginTop: orderConfig.showContractInfo?.length > 0 ? '64px' : '0px' }}
				label={<span style={{ fontWeight: 'bold' }}>配送信息</span>}
			></TitleBar>
			<Descriptions column={4} style={{ marginLeft: 45, marginTop: 16 }}>
				{approvalConfig.deliveryType && (
					<Descriptions.Item label={<span style={{ color: '#9D9D9D' }}>配送类型</span>}>
						{dict?.order_delivery_type?.[approvalConfig.deliveryType]}
					</Descriptions.Item>
				)}
				{approvalConfig.deliveryMethod && (
					<Descriptions.Item label={<span style={{ color: '#9D9D9D' }}>配送方式</span>}>
						{dict?.order_delivery_method?.[approvalConfig.deliveryMethod]}
					</Descriptions.Item>
				)}
			</Descriptions>
			<Table
				style={{ paddingLeft: '42px' }}
				// columns={deliveryColumnsObj[deliveryType]}
				columns={getColumns(approvalConfig.deliveryType, endInfo, setEndInfo)}
				dataSource={approvalConfig.consigneeInfoDTO}
				rowKey={record => record.id}
				pagination={false}
			></Table>
			<Descriptions column={4} style={{ marginLeft: 45, marginTop: 16 }}>
				{/* {pickupInfo.pickUpBase && (
					<Descriptions.Item label="提货基地">
						{deliveryType === '6'
							? pickupInfo.pickUpBase
							: dict.order_warehouse_info[pickupInfo.pickUpBase]}
					</Descriptions.Item>
				)} */}
				{approvalConfig.pickupInfo.pickupTime && (
					<Descriptions.Item label="自提时间">{approvalConfig.pickupInfo.pickupTime}</Descriptions.Item>
				)}
				{/* 
					当选择的配送类型是 自提时，展现以下内容
				*/}
				{(approvalConfig.deliveryType === '3' || approvalConfig.deliveryType === '6') &&
					approvalConfig.deliveryMethod === '2' ? (
					approvalConfig.consigneeInfoDTO?.[0]?.selfPickupFile && (
						<Descriptions.Item label="自提函">
							{getShowByValue(
								approvalConfig.consigneeInfoDTO?.[0]?.selfPickupFile?.[0]?.fileName,
								approvalConfig.consigneeInfoDTO?.[0]?.selfPickupFile?.[0]?.fileUrl,
								approvalConfig.consigneeInfoDTO?.[0]?.selfPickupFile?.[0]?.fileName
							)}
						</Descriptions.Item>
					)
				) : (
					<></>
				)}
				{/* 当选择的配送类型是 工地时，展现以下内容 */}
				{approvalConfig.deliveryType === '2' ? (
					approvalConfig.consigneeInfoDTO?.[0]?.directFile && (
						<Descriptions.Item label="直发函">
							{getShowByValue(
								approvalConfig.consigneeInfoDTO?.[0]?.directFile?.[0]?.fileName,
								approvalConfig.consigneeInfoDTO?.[0]?.directFile?.[0]?.fileUrl,
								approvalConfig.consigneeInfoDTO?.[0]?.directFile?.[0]?.fileName
							)}
						</Descriptions.Item>
					)
				) : (
					<></>
				)}
			</Descriptions>
			{/* <TitleBar
				style={{ marginTop: '64px' }}
				label={<span style={{ fontWeight: 'bold' }}>发票信息</span>}
			></TitleBar>
			<Descriptions column={3}>
				{detailsInfo.map((i: any, index: number) => (
					<Descriptions.Item
						key={index}
						contentStyle={{ color: '#333' }}
						label={<div style={{ color: '#9D9D9D', width: '150px', textAlign: 'end' }}>{i.name}</div>}
					>
						{i.render ? i.render(approvalConfig.invoiceDetailsInfo) : approvalConfig.invoiceDetailsInfo?.[i.value] ?? ''}
					</Descriptions.Item>
				))}
			</Descriptions> */}
			<TitleBar
				style={{ marginTop: '64px' }}
				label={<span style={{ fontWeight: 'bold' }}>商品明细</span>}
			></TitleBar>
			<Form form={form}>
				<Row style={{ marginLeft: '70px', display: 'flex', alignItems: 'baseline' }}>
					<Col span={4}>
						<span style={{ color: '#9D9D9D', width: '150px', textAlign: 'end' }}>计划发货时间：</span>
						<span style={{ color: '#333' }}>{approvalConfig.detail?.plannedDeliveryTime}</span>
					</Col>
					{/* 发货函 */}
					{isSecondOrderType && getBtnJurisdiction('/second-order-management/second-delivery/delivery-file-down') && (
						<Col span={4}>
							<DeliveryLetter orderConfig={orderConfig} deliveryInfoId={state?.businessKey} showDownloadDeliveryFileButton={showDownloadDeliveryFileButton} />
						</Col>
					)}
				</Row>
				<Space style={{ marginLeft: '42px' }}>
					{isEdit === true && selectedRowKeys.length > 0 && (
						<Button type="primary" onClick={() => setOpen(true)}>
							指定发货基地
						</Button>
					)}
					{selectedRowKeys.length > 0 &&
						approvalConfig.deliveryInfoType !== 2 &&
						isEditBatchNum === true &&
						!isSecondOrderType && (
							<Button type="primary" onClick={() => setBatchNumModal(true)}>
								指定发货批次
							</Button>
						)}
				</Space>
				<Form.List name="formArr">
					{() => (
						<TableConfig
							style={{ paddingLeft: '42px', marginTop: '10px' }}
							columns={newColumns}
							dataSource={approvalConfig.approvalItemDTOList}
							rowKey={record => record.id}
							pagination={false}
							rowSelection={{
								selectedRowKeys,
								onChange: onSelectChange
							}}
							scroll={{ x: 4000 }}
						/>
					)}
				</Form.List>
			</Form>
			{/* <TitleBar
				style={{ marginTop: '64px' }}
				label={<span style={{ fontWeight: 'bold' }}>支付信息</span>}
			></TitleBar>
			<Descriptions column={3}>
				{detailsInfos?.map((i, index) =>
					index != 2 ? (
						<Descriptions.Item
							key={index}
							styles={{ content: { color: '#333' } }}
							label={<div style={{ color: '#9D9D9D', width: '150px', textAlign: 'end' }}>{i.name}</div>}
						>
							{i.value ?? ' '}
						</Descriptions.Item>
					) : (
						<div key={index}></div>
						// <></>
					)
				)}
			</Descriptions> */}
			{/* <Descriptions column={3}>
				<Descriptions.Item
					styles={{ content: { color: '#333', flexWrap: 'wrap' } }}
					label={<div style={{ color: '#9D9D9D', width: '150px', textAlign: 'end' }}>交易单号</div>}
				>
					{detailsInfos[2]?.value?.map((e: any, index: number) => (
						<span style={{ display: 'inline-flex', marginBottom: '10px' }} key={index}>
							{e.tradeBillNo}
							<span
								style={{
									marginLeft: '8px',
									color: '#fff',
									width: '60px',
									height: '22px',
									fontSize: '12px',
									lineHeight: '22px',
									textAlign: 'center',
									marginRight: '32px',
									backgroundColor: dict.order_trade_bill_trade_status?.[e?.tradeStatus ?? '']
										? dict.order_trade_bill_trade_status?.[e?.tradeStatus ?? '']?.includes('成功')
											? '#45AF2E'
											: dict.order_trade_bill_trade_status?.[e?.tradeStatus ?? '']?.includes(
												'失败'
											)
												? '#F03C3C'
												: '#B0AEB9'
										: ''
								}}
							>
								{dict.order_trade_bill_trade_status?.[e?.tradeStatus ?? '']}
							</span>
						</span>
					))}
				</Descriptions.Item>
			</Descriptions> */}
			<Modal
				centered
				maskClosable={false}
				title={'指定发货地'}
				open={open}
				onCancel={() => {
					setAddId(undefined)
					setOpen(false)
					formRef.current?.resetFields()
				}}
				onOk={() => onDetermine()}
			>
				<FormRender ref={formRef} schema={schemaModal} />
			</Modal>
			<Modal
				title={`${stockDetail.warehouseName?.split('erp')?.[0]}${stockDetail?.isErp ? '（ERP库存）' : ''}`}
				open={stockDetail.open}
				width={stockDetail?.isErp ? 600 : 850}
				onCancel={() => {
					setStockDetail({ isErp: false, open: false, data: [], warehouseName: '' })
					// formRef.current?.resetFields()
				}}
				onOk={() => setStockDetail({ isErp: false, open: false, data: [], warehouseName: '' })}
			>
				<Table
					pagination={false}
					rowKey="key"
					columns={getStockDetailColumns(stockDetail?.isErp)}
					dataSource={stockDetail?.data}
				></Table>
			</Modal>
			<BatchEditNumModal
				open={batchNumModal}
				onClose={() => setBatchNumModal(false)}
				onDetermine={onDetermineBatchNum}
			/>
		</div>
	)
}
