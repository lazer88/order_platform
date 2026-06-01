import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import TitleBar from '@/components/title-bar'
import { useState, useEffect, useRef, useContext, useMemo } from '@shared/deps/react'
import { Descriptions, Table, Button, message, Modal, Tooltip, Spin } from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import FormRender, { FormInstance } from '@/components/form-render'

import dayjs from '@shared/deps/dayjs'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { AContext } from '@/components/approval'
import { PContext } from '.'
import { isNumber } from '@shared/deps/lodash'
import {
	DataType,
	InfoType,
	dasicInfo,
	detailsInfo,
	dict,
	getColumns,
	getDTOColumns,
	outputSchedule,
	schemaModal,
	wareHosesOutputSchedule
} from './config'
import { queryTaskFormFieldPermission } from '@/api/finance/price-apply'
import { downloadFileFromUrl, toPrice } from '@/utils/common'
import Head from '../componments/head'
import ReactBus from '@/utils/react-bus'
import {
	completeTask,
	deliveryApproval,
	deliveryApprovalStock,
	isCancelWpOrderLink
} from '@/api/send-out-goods/send-order/approve'
import { ColumnsType } from '@shared/deps/antd'
import TableConfig from '@/components/table-config'
import ResultModal, { IProps as IResultProps } from '@/components/result-modal'
export default function index() {
	const {
		form,
		options,
		toggle,
		onAsyncInit,
		onCancel,
		setApprovalState,
		getApprovalParams,
		processInstanceId,
		taskKey
	} = useContext(AContext)
	const { onUpdateConfig } = useContext(PContext)
	const formRef = useRef<FormInstance>(null)
	const { Column, ColumnGroup } = Table
	const [open, setOpen] = useState(false)
	// 是否允许操作指定发货基地
	const [isEdit, setIsEdit] = useState(true)
	// 是否显示错误
	const [isShowError, setIsShowError] = useState(false)
	// 渠道网点id
	const [supplierOutletsId, setSupplierOutletsId] = useState()
	const [outputOpen, setOutputOpen] = useState({ name: '', open: false })
	const [outputData, setOutputData] = useState<any>([])
	const [resultData, setResultData] = useState<IResultProps | null>(null)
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
	const { state }: { state: any } = useLocation()
	const navigate: any = useNavigate()
	const [loading, setLoading] = useState(false)
	// 页码
	const [PaginationProps, setPaginationProps] = useSetState({
		page: 1,
		size: 10,
		total: 0
	})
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

	const [detailsInfos, setDetailsInfos] = useState<{ name: string; value: any }[]>([])
	const [orderConfig, setOrderConfig] = useSetState<any>({
		editableFieldTags: [],
		visibleFieldTags: [],
		showContractInfo: []
	})
	const [isSecondOrderType, setIsSecondOrderType] = useState(false)
	// const wpCancelLinkColumns: ColumnsType<any> = [
	// 	{
	// 		title: '网批订单行号',
	// 		dataIndex: 'orderRowCode'
	// 	},
	// 	{
	// 		title: '原因说明',
	// 		dataIndex: 'msg'
	// 	}
	// ]

	useEffect(() => {
		console.log(open, isSecondOrderType);
		if (open && isSecondOrderType) {
			console.log('设置默认值');
			formRef?.current?.setValueByPath('baseDelivery', 'N42')
		}
	}, [open])
	const [isShowWarehouse, setIsShowWarehouse] = useState<boolean>(true)
	const getDetail = async (params: { orderId?: number }) => {
		let res: any = await deliveryApproval(params)
		if (res.code === '00000') {
			if (res.data.consigneeInfoDTO.selfPickupFile) {
				res.data.consigneeInfoDTO.selfPickupFile = JSON.parse(res.data.consigneeInfoDTO?.selfPickupFile)
			}
			if (res.data.consigneeInfoDTO.directFile) {
				res.data.consigneeInfoDTO.directFile = JSON.parse(res.data.consigneeInfoDTO?.directFile)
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
				approvalItemDTOList: res.data?.approvalItemDTOList ?? [],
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
			// 实时获取库存数据重新赋值
			deliveryApprovalStock(state?.businessKey)
				.then(({ data }) => {
					// 二类订单实时查询返回空数组，不显示库存数据
					if (data?.length === 0) {
						setIsShowWarehouse(false)
					} else {
						setIsShowWarehouse(true)
						setLoading(true)
						let deliveryInfoDetailDTOList = [...res.data?.approvalItemDTOList]
						for (let i in deliveryInfoDetailDTOList) {
							for (let j in data) {
								if (deliveryInfoDetailDTOList[i].orderDeliveryInfoDetailId === data[j].id) {
									deliveryInfoDetailDTOList[i].wareHouses = data?.[j]?.wareHouses
									deliveryInfoDetailDTOList[i].warehouseStockDTOList =
										data?.[j]?.warehouseStockDTOList
								}
							}
						}
						setApprovalConfig({
							approvalItemDTOList: deliveryInfoDetailDTOList
						})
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
					getDetail({ orderId: state?.businessKey })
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
				// 审批人没有审批权限 不出现
				if (uneditableFieldTags.includes('appointDeliverBaseList')) {
					setIsEdit(false)
				}
			})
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

	const taskHandlerRequest = useMemoizedFn(() => {
		// console.log('2');

		const businessDataJson: any = {
			appointDeliverBaseList: []
		}

		getApprovalParams?.().then(async params => {
			businessDataJson.eventName = params?.actionName
			businessDataJson.approvalComments = params?.content
			businessDataJson.id = state?.businessKey
			// 驳回的时候不用校验是否有发货基地
			// 发货基地
			for (let i in approvalConfig.deliveryInfoDetailDTOList) {
				// console.log(approvalConfig.deliveryInfoDetailDTOList);
				// console.log(approvalConfig.deliveryInfoDetailDTOList[i].warehouseCode);
				if (approvalConfig.deliveryInfoDetailDTOList[i]?.warehouseCode) {
					businessDataJson.appointDeliverBaseList.push({
						consigneeInfoId: approvalConfig.deliveryInfoDetailDTOList[i].consigneeInfoId,
						warehouseCode: approvalConfig.deliveryInfoDetailDTOList[i].warehouseCode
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
					// try {
					

					// const failData = res.data
					// if (failData.length > 0) {
					// 	setResultData({
					// 		title: '操作失败',
					// 		width: 960,
					// 		single: true,
					// 		warnMsg: '以下商品的所属的网批订单状态不允许提交发货，请核对',
					// 		tableColumns: wpCancelLinkColumns,
					// 		failList: failData,
					// 		visible: true,
					// 		onOk: () => setResultData(null)
					// 	})
					// 	return
					// }
					// } catch (err) {
					// 	return
					// }
				}
			}
			setApprovalState?.({ submit: true })
			completeTask({
				...params,
				businessDataJson: JSON.stringify(businessDataJson)
			})
				.then(() => {
					message.success('提交成功')
					onCancel?.()
				})
				.catch(() => {
					setApprovalState?.({ submit: false })
				})
		})
	})

	const getShowByValue = (value: string, fileUrl: string, fileName: string) => {
		const showFileStringByLength = (str: string | undefined, length: number, strForEmpty?: string) => {
			if (!str) return strForEmpty || ''

			let fontLength = str.lastIndexOf('.')
			return fontLength > length ? (
				<Tooltip placement="top" title={str} color="#ECECEC" styles={{
					body: { color: '#333' }
				}}>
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
			let list = approvalConfig.approvalItemDTOList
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

	const newColumns = useMemo(() => {
		let columns = getDTOColumns(
			setOpen,
			setOutputOpen,
			setAddId,
			isEdit,
			approvalConfig.deliveryType,
			approvalConfig.consigneeInfoDTO?.[0]?.externalWarehouseName,
			approvalConfig.consigneeInfoDTO?.[0]?.externalWarehouseCode,
			approvalConfig.supplierOutletsId,
			setOutputData,
			loading,
			isShowError,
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
		if (approvalConfig.approvalItemDTOList?.[0]?.orderType === 4) {
			setIsSecondOrderType(true)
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
		isShowWarehouse
	])

	return (
		<div>
			<Spin spinning={loading}>
				<div style={{ marginBottom: '8px' }}>
					<Head detail={approvalConfig.detail} dict={dict}></Head>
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
											contentStyle={{ color: '#333' }}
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
						<Descriptions.Item label="配送类型">
							{dict?.order_delivery_type?.[approvalConfig.deliveryType]}
						</Descriptions.Item>
					)}
					{approvalConfig.deliveryMethod && (
						<Descriptions.Item label="配送方式">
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
						<Descriptions.Item label="自提时间">
							{dayjs(approvalConfig.pickupInfo.pickupTime).format('YYYY-MM-DD HH:mm:ss')}
						</Descriptions.Item>
					)}
					{/* 
					当选择的配送类型是 自提时，展现以下内容
				*/}
					{(approvalConfig.deliveryType === '3' || approvalConfig.deliveryType === '6') &&
						approvalConfig.deliveryMethod === '2' ? (
						approvalConfig.consigneeInfoDTO?.[0]?.selfPickupFile && (
							<Descriptions.Item label="自提函">
								{getShowByValue(
									approvalConfig.consigneeInfoDTO?.[0]?.selfPickupFile?.[0].fileName,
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
									approvalConfig.consigneeInfoDTO?.[0]?.directFile?.[0].fileName,
									approvalConfig.consigneeInfoDTO?.[0]?.directFile?.[0].fileUrl,
									approvalConfig.consigneeInfoDTO?.[0]?.directFile?.[0].fileName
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
							{i.render ? i.render(invoiceDetailsInfo) : invoiceDetailsInfo[i.value] ?? ''}
						</Descriptions.Item>
					))}
				</Descriptions> */}
				<TitleBar
					style={{ marginTop: '64px' }}
					label={<span style={{ fontWeight: 'bold' }}>商品明细</span>}
				></TitleBar>

				<Descriptions column={1}>
					<Descriptions.Item
						contentStyle={{ color: '#333' }}
						label={<div style={{ color: '#9D9D9D', width: '150px', textAlign: 'end' }}>计划发货时间</div>}
					>
						{dayjs(approvalConfig.detail.plannedDeliveryTime).format('YYYY-MM-DD') ?? ''}
						{/* {dayjs(detail.plannedDeliveryTime).format('YYYY-MM-DD HH:mm:ss') ?? ''} */}
					</Descriptions.Item>
				</Descriptions>
				{isEdit === true && selectedRowKeys.length > 0 && (
					<Button style={{ marginLeft: '42px' }} type="primary" onClick={() => setOpen(true)}>
						指定发货基地
					</Button>
				)}
				<TableConfig
					style={{ paddingLeft: '42px', marginTop: '10px' }}
					columns={newColumns}
					dataSource={approvalConfig.approvalItemDTOList}
					rowKey={(record: any) => record.id}
					pagination={false}
					rowSelection={{
						selectedRowKeys,
						onChange: onSelectChange
					}}
					scroll={{ x: 4000 }}
				/>
				{/* <TitleBar
					style={{ marginTop: '64px' }}
					label={<span style={{ fontWeight: 'bold' }}>支付信息</span>}
				></TitleBar>
				<Descriptions column={3}>
					{detailsInfos?.map((i, index) =>
						index != 2 ? (
							<Descriptions.Item
								key={index}
								contentStyle={{ color: '#333' }}
								label={
									<div style={{ color: '#9D9D9D', width: '150px', textAlign: 'end' }}>{i.name}</div>
								}
							>
								{i.value ?? ' '}
							</Descriptions.Item>
						) : (
							<div key={index}></div>
							// <></>
						)
					)}
				</Descriptions>
				<Descriptions column={3}>
					<Descriptions.Item
						contentStyle={{ color: '#333', flexWrap: 'wrap' }}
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
											? dict.order_trade_bill_trade_status?.[e?.tradeStatus ?? '']?.includes(
												'成功'
											)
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
					title={outputOpen.name?.length ? outputOpen.name : '7天排产数'}
					open={outputOpen.open}
					width={outputOpen.name?.length ? 850 : 600}
					onCancel={() => {
						setOutputOpen({ name: '', open: false })
						// formRef.current?.resetFields()
					}}
					onOk={() => setOutputOpen({ name: '', open: false })}
				>
					<Table
						pagination={false}
						rowKey="key"
						columns={outputOpen.name?.length ? wareHosesOutputSchedule : outputSchedule}
						dataSource={outputData}
					></Table>
				</Modal>
				{!!resultData && <ResultModal {...resultData} />}
			</Spin>
		</div>
	)
}
