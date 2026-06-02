import useLocation from '@/hooks/use-location'
import { FormInstance } from '@/components/form-render'
import { Button, Descriptions, Form, Space, message } from '@shared/deps/antd'
import { ICommodityInfo, ICommodityTableItem } from '../../interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { dict } from '../../config'
import { FC, RefObject, useEffect, useMemo, useState } from '@shared/deps/react'
import { Decimal } from '@shared/deps'
import {
	calculateTheTotalAmountPayable,
	getChannelOutletsCodeById,
	getCustomerErpCodeByArchivesId,
	getRelatedContractOptionsForDelivery,
	getRelatedQuotationOptionsForDelivery,
	monthPlanModifyOrderDeliveryInfoSplit,
	monthPlanOrderDeliveryInfoSplit,
	monthlyPlanModifyOrderInfoLineList,
	monthlyPlanOrderInfoLineList
} from '@/api/send-out-goods/send-order/add'

import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import ChooseOtherWarehouse, { IInfoObj } from '../choose-other-warehouse'
import WareHouseGoods from '../warehouse-goods'
import TitleBar from '@/components/title-bar'
import { checkBasicPrice, getStock, getTableKey, setDirectFileDisplay } from '../../until'
import { useBoolean } from '@/hooks'
import ChooseCommodity from '@/components/choose-commodity'
import ChoosePrice from '../choose-price'
import ChooseOrderCommodity from '../choose-order-commodity'
import TableConfig from '@/components/table-config'
import React from '@shared/deps/react'
import { TableRowSelection } from '@shared/deps/antd'
import { getCommodityColumns } from './config'
import EditableCell from './editable-cell'
import style from './style.module.scss'
import {
	getRelatedQuotationList,
	normalizeRelatedContractOption,
	normalizeRelatedQuotationOption
} from './editable-cell/widgets/components/related-options'

type CustomerDictItem = {
	label?: string
	value?: string | number
}

const MECHANICAL_ELECTRICAL_DELIVERY_TYPES = ['1', '2', '3', '6']

interface IProps {
	baseForm: RefObject<FormInstance>
	commodityInfo: ICommodityInfo
	setCommodityInfo: React.Dispatch<React.SetStateAction<ICommodityInfo>>
	codeMap: any
	getDeliveryTypeConfig: (commodityObj?: {
		//  选择商品后重新获取配送类型配置
		customerArchivesId: number
		orderInfoId: number
		supplier: number
		orderType: number
		hasNetBatch?: boolean
	}) => void
	getPayableAmount: () => void
	editOrderType?: number
	deliveryStatus?: number
}

const CommodityList: FC<IProps> = (props: IProps) => {
	const { codeMap, commodityInfo, setCommodityInfo, getDeliveryTypeConfig, baseForm, getPayableAmount, editOrderType, deliveryStatus } = props
	const { state } = useLocation()
	const isPendingApproval = deliveryStatus === 123
	const [openWarehouseModal, setOpenWarehouseModal] = useState(false)
	const form = Form.useFormInstance()
	const value = form.getFieldValue('commodityDetails')
	const [modalData, setModalData] = useSetState<ConfirmProps>({
		visible: false,
		title: '',
		description: ''
	})
	const [otherWarehouseModal, setOtherWarehouseModal] = useSetState<{
		open: boolean
		infoObj: Partial<IInfoObj>
		selectedData: ICommodityTableItem[]
	}>({
		open: false,
		infoObj: {},
		selectedData: []
	})
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [showTable, onShowTable] = useBoolean(false)
	const [showChooseOrderCommodity, onShowChooseOrderCommodity] = useBoolean(false)

	const isMechanicalElectricalCompany = useMemoizedFn((channelOutletsId?: number | string) => {
		if (!channelOutletsId) return false
		const channelId = String(channelOutletsId)
		const customerList = (dict.map.order_customer_name ?? []) as CustomerDictItem[]
		return customerList.some(item => String(item?.value ?? '') === channelId)
	})

	const shouldShowRelatedColumns = useMemoizedFn((info?: Partial<ICommodityInfo>) => {
		const deliveryType = baseForm.current?.getValues().deliveryType
		return (
			info?.isMechanicalElectricalCompany === true &&
			MECHANICAL_ELECTRICAL_DELIVERY_TYPES.includes(String(deliveryType))
		)
	})

	const getCustomerArchivesIdByCommodityData = useMemoizedFn((data: ICommodityTableItem[]) => {
		return data?.find(i => i.customerArchivesId)?.customerArchivesId ?? 0
	})

	const getChannelOutletsIdByCommodityData = useMemoizedFn((data: ICommodityTableItem[]) => {
		return data?.find(i => i.channelOutletsId)?.channelOutletsId ?? 0
	})

	const syncCommodityInfoByCommodityData = useMemoizedFn((data: ICommodityTableItem[], info?: Partial<ICommodityInfo>) => {
		const customerArchivesId = info?.customerArchivesId ?? getCustomerArchivesIdByCommodityData(data)
		const channelOutletsId = info?.channelOutletsId ?? getChannelOutletsIdByCommodityData(data)
		const nextInfo = {
			...commodityInfo,
			...info,
			customerArchivesId,
			channelOutletsId,
			isMechanicalElectricalCompany: isMechanicalElectricalCompany(channelOutletsId)
		}
		setCommodityInfo(nextInfo)
		return nextInfo
	})

	const getContractListByOrderInfoId = useMemoizedFn((data: any, orderInfoId: number) => {
		const contractMap = data?.contractWithProjectDTOListMap ?? {}
		if (Object.prototype.hasOwnProperty.call(contractMap, orderInfoId)) {
			return contractMap[orderInfoId] ?? []
		}
		return data?.contractWithOutProjectDTOList ?? []
	})

	const autoFillRelatedQuotation = useMemoizedFn(async (row: ICommodityTableItem) => {
		if (!row.relatedContractInfoId || row.relatedFinanceQuotationPriceListId) return row
		try {
			const { data } = await getRelatedQuotationOptionsForDelivery({
				conditionParamList: [
					{
						contractId: row.relatedContractInfoId,
						orderLineId: row.id
					}
				],
				...(state?.deliveryId ? { excludeDeliveryId: state.deliveryId } : {})
			})
			const quotationList = getRelatedQuotationList(data, row.id)
			if (quotationList.length !== 1) return row
			const option = normalizeRelatedQuotationOption(quotationList[0])
			return {
				...row,
				relatedFinanceQuotationId: option.quotationId,
				relatedFinanceQuotationPriceListId: option.quotationPriceListId,
				relatedQuotationPriceCode: option.quotationPriceCode,
				relatedFinanceQuotationVersion: option.quotationVersion,
				relatedQuotationUnshippedQty: option.unshippedQty,
				relatedQuotationCommodityModel: option.commodityModel,
				relatedQuotationCommodityCode: option.commodityCode,
				relatedQuotationProductionCode: option.productionCode
			}
		} catch {
			return row
		}
	})

	const autoFillRelatedContractAndQuotation = useMemoizedFn(async (data: ICommodityTableItem[], info?: Partial<ICommodityInfo>) => {
		if (!data?.length || !shouldShowRelatedColumns(info ?? commodityInfo)) return data
		const orderInfoIdList = [...new Set(data.map(i => i.orderInfoId).filter(Boolean))] as number[]
		if (!orderInfoIdList.length) return data
		try {
			const { data: contractData } = await getRelatedContractOptionsForDelivery(orderInfoIdList)
			const filledContractData = data.map(row => {
				if (row.relatedContractInfoId) return row
				const contractList = getContractListByOrderInfoId(contractData, row.orderInfoId)
				if (contractList?.length !== 1) return row
				const option = normalizeRelatedContractOption(contractList[0])
				return {
					...row,
					relatedContractInfoId: option.contractInfoId,
					relatedContractCode: option.contractCode,
					relatedContractCompanyCode: option.contractCompanyCode,
					relatedContractName: option.contractName
				}
			})
			return await Promise.all(filledContractData.map(autoFillRelatedQuotation))
		} catch {
			return data
		}
	})

	const setCommodityDetails = useMemoizedFn((data: ICommodityTableItem[]) => {
		form.setFieldValue('commodityDetails', data)
		data.forEach((row, index) => {
			form.setFields([
				{ name: ['commodityDetails', index, 'relatedContractInfoId'], value: row.relatedContractInfoId },
				{ name: ['commodityDetails', index, 'relatedContractCode'], value: row.relatedContractCode },
				{ name: ['commodityDetails', index, 'relatedContractCompanyCode'], value: row.relatedContractCompanyCode },
				{ name: ['commodityDetails', index, 'relatedContractName'], value: row.relatedContractName },
				{ name: ['commodityDetails', index, 'relatedFinanceQuotationId'], value: row.relatedFinanceQuotationId },
				{ name: ['commodityDetails', index, 'relatedFinanceQuotationPriceListId'], value: row.relatedFinanceQuotationPriceListId },
				{ name: ['commodityDetails', index, 'relatedQuotationPriceCode'], value: row.relatedQuotationPriceCode },
				{ name: ['commodityDetails', index, 'relatedFinanceQuotationVersion'], value: row.relatedFinanceQuotationVersion },
				{ name: ['commodityDetails', index, 'relatedQuotationUnshippedQty'], value: row.relatedQuotationUnshippedQty },
				{ name: ['commodityDetails', index, 'relatedQuotationCommodityModel'], value: row.relatedQuotationCommodityModel },
				{ name: ['commodityDetails', index, 'relatedQuotationCommodityCode'], value: row.relatedQuotationCommodityCode },
				{ name: ['commodityDetails', index, 'relatedQuotationProductionCode'], value: row.relatedQuotationProductionCode }
			])
		})
	})

	useEffect(() => {
		if (commodityInfo.id) {
			//  编辑回填数据
			echoData()
		}
	}, [commodityInfo.id])

	const rowSelection = useMemo(() => {
		if (isPendingApproval) return undefined
		return {
			type: 'checkbox',
			selectedRowKeys,
			onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
				setSelectedRowKeys(selectedRowKeys)
			}
		} as TableRowSelection<ICommodityTableItem>
	}, [selectedRowKeys, isPendingApproval])

	useEffect(() => {
		if (codeMap.length > 0) {
			const formData = form.getFieldValue('commodityDetails')
			const newData = formData.map((i: any) => {
				const updateData = codeMap.filter((j: any) =>
					//  key就是返回codeMap的唯一值，外仓提货对应deliveryInfoDetailCode，普通发货单对应code
					baseForm.current?.getValues().deliveryType === '6'
						? j.key === i.deliveryInfoDetailCode
						: j.key === i.code
				)
				if (updateData.length > 0) {
					const obj = {
						...i,
						//  更新已申请数量和可申请数量
						requestedShipmentQty: updateData[0]?.requestedShipmentQty ? updateData[0]?.requestedShipmentQty : i.requestedShipmentQty,
						notShippedQtySum: updateData[0]?.notShippedQtySum ? updateData[0]?.notShippedQtySum : i.notShippedQtySum,
						// 更新返利价可用数量
						availableQty: updateData[0]?.availableQuantity ? updateData[0]?.availableQuantity : i.availableQty,
						...(updateData[0]?.commodityPrice ? { commodityPrice: updateData[0]?.commodityPrice } : {}),
						// 更新关联报价单未发货数量
						relatedQuotationUnshippedQty: updateData[0]?.relatedQuotationUnshippedQty ? updateData[0]?.relatedQuotationUnshippedQty : i.relatedQuotationUnshippedQty
					}
					return obj
				} else {
					return i
				}
			})
			form.setFieldValue('commodityDetails', newData)
			setTimeout(() => {
				form.validateFields()
			})
			getPayableAmount()
		}
	}, [codeMap[0]?.key])

	//  月计划提交发货单
	useEffect(() => {
		if (state?.source === 'monthlyPlan') getMonthlyPlanData()
	}, [state?.source])

	//  月计划提交发货单
	const getMonthlyPlanData = useMemoizedFn(() => {
		let monthlyPlanData: { productLine: number; commodityId: number; selectedQty: string }[] = []
		try {
			monthlyPlanData = JSON.parse(state?.commodityIdList)
			if (!Array.isArray(monthlyPlanData)) {
				monthlyPlanData = []
			}
		} catch {
			monthlyPlanData = []
		}
		if (monthlyPlanData.length > 0) {
			monthPlanOrderDeliveryInfoSplit({
				planMonth: state?.planMonth,
				monthPlanOrderSplitCommodityDTOList: monthlyPlanData
			}).then(({ data }) => {
				const { channelOutletsId, customerName, codeList } = data
				const nextInfo = {
					customerName: customerName,
					channelOutletsId: channelOutletsId,
					customerSource: 1,
					customerArchivesId: 0,
					productLine: monthlyPlanData?.[0]?.productLine,
					isMechanicalElectricalCompany: isMechanicalElectricalCompany(channelOutletsId)
				}
				setCommodityInfo(nextInfo)
				getPartnerCode(
					nextInfo.customerSource,
					nextInfo.channelOutletsId,
					nextInfo.customerArchivesId
				)
				if (codeList?.length > 0) {
					monthlyPlanOrderInfoLineList({
						codeList: codeList ?? [],
						deliveryType: 1,
						deliveryInfoType: 1,
						monthPlanCommoditySplitDTOList: monthlyPlanData?.map(i => {
							return { commodityId: i.commodityId, selectedQty: i.selectedQty }
						})
					}).then(async res => {
						let commodityData = await getStock(res.data)
						commodityData = await checkBasicPrice(commodityData)
						commodityData = await autoFillRelatedContractAndQuotation(commodityData, nextInfo)
						setCommodityDetails(commodityData)
						getPayableAmount()
						if (commodityData?.length > 0) {
							getDeliveryTypeConfig({
								customerArchivesId: 0,
								orderInfoId: commodityData[0]?.orderInfoId,
								supplier: commodityData[0]?.supplier,
								orderType: commodityData[0]?.orderType,
								hasNetBatch: commodityData.some((item: any) => item.orderSource === 2)
							})
						}
					})
				}
			})
		}
	})

	//  修改发货单和订单模块提交发货单回显数据
	const echoData = useMemoizedFn(() => {
		const { commodityData, channelOutletsId, customerArchivesId, customerSource } = commodityInfo
		syncCommodityInfoByCommodityData(commodityData ?? [], commodityInfo)
		getPartnerCode(customerSource, channelOutletsId, customerArchivesId)
	})

	//  获取业务伙伴代码
	const getPartnerCode = useMemoizedFn(
		(customerSource: number, channelOutletsId?: number, customerArchivesId?: number) => {
			if (customerSource === 1) {
				getChannelOutletsCodeById({ id: channelOutletsId }).then((res: any) => {
					if (res.data) {
						setCommodityInfo({ ...commodityInfo, partnerCode: res.data })
					} else {
						openPartnerCodeModal()
					}
				})
			} else if (customerSource === 2) {
				getCustomerErpCodeByArchivesId({ archivesId: customerArchivesId }).then((res: any) => {
					if (res.data) {
						setCommodityInfo({ ...commodityInfo, partnerCode: res.data })
					}
					// else {
					// 	openPartnerCodeModal()
					// }   // 合同客户下单不用校验ERP提示
				})
			}
		}
	)

	//  打开业务伙伴代码不存在提示弹窗
	const openPartnerCodeModal = useMemoizedFn(() => {
		setModalData({
			visible: true,
			title: '操作失败',
			description: '提交发货单',
			content: '业务伙伴代码不存在，请联系单位内财务板块人员',
			warningMsg: '操作失败，请检查！',
			footer: [
				<Button type="primary" onClick={() => setModalData({ visible: false })}>
					确定
				</Button>
			]
		})
	})

	//  移除商品行数据
	const removeData = useMemoizedFn((record: ICommodityTableItem) => {
		const formData = form.getFieldValue('commodityDetails')
		let newData =
			formData.filter((i: ICommodityTableItem) => {
				const key = getTableKey(record, baseForm.current?.getValues().deliveryType, state?.deliveryId)
				return i?.[key] !== record?.[key]
			}) ?? []
		setSelectedRowKeys([])
		form.setFieldValue('commodityDetails', newData)
		getPayableAmount()
		const customerArchivesId = getCustomerArchivesIdByCommodityData(newData) || commodityInfo.customerArchivesId
		const channelOutletsId = getChannelOutletsIdByCommodityData(newData) || commodityInfo.channelOutletsId
		setCommodityInfo({
			...commodityInfo,
			customerArchivesId,
			channelOutletsId,
			isMechanicalElectricalCompany: isMechanicalElectricalCompany(channelOutletsId)
		})

		if (newData.length > 0) {
			getDeliveryTypeConfig({
				customerArchivesId,
				orderInfoId: newData[0]?.orderInfoId,
				supplier: newData[0]?.supplier,
				orderType: newData[0]?.orderType,
				hasNetBatch: newData.some((item: any) => item.orderSource === 2)
			})
		} else {
			setCommodityInfo({
				...commodityInfo,
				// customerArchivesId: 0,
				// channelOutletsId: 0,
				// customerName: '',
				isMechanicalElectricalCompany: false
			})
			getDeliveryTypeConfig()
		}
	})

	//  库存信息是否展示
	const inventoryDisplay = useMemo(() => {
		return value?.length > 0 ? value?.[0]?.orderType !== 4 : false
	}, [value])

	//  订单类型
	const orderType = useMemo(() => {
		return value?.[0]?.orderType
	}, [value])

	const confirmCommodity = useMemoizedFn(
		(data: {
			commodityData: ICommodityTableItem[]
			customerArchivesId: number
			customerSource: number
			channelOutletsId: number
			customerName: string
			productLine: number
			contractInfoId?: number
		}) => {
			const { customerArchivesId, customerSource, channelOutletsId, commodityData, contractInfoId } = data
			const formData = form.getFieldValue('commodityDetails')
			const currentKeyArr = formData?.map((i: ICommodityTableItem) => i.code)
			const handleData = commodityData.map(i => {
				if (currentKeyArr?.includes(i.code)) {
					//  已选商品仅更新申请数量，其他字段不变（有可能关联了价格类型）
					const currentData = formData?.find((j: ICommodityTableItem) => j.code === i.code)
					return { ...currentData, commodityQty: i.commodityQty }
				} else {
					return i
				}
			})
			const nextInfo = syncCommodityInfoByCommodityData(handleData, data)
			getPartnerCode(customerSource, channelOutletsId, customerArchivesId)
			getDeliveryType({
				customerArchivesId: customerArchivesId,
				orderInfoId: commodityData[0]?.orderInfoId,
				supplier: commodityData[0]?.supplier,
				orderType: commodityData[0]?.orderType,
				hasNetBatch: handleData.some((item: any) => item.orderSource === 2)
			})
			//  是否展示直发函文件
			setDirectFileDisplay(
				baseForm.current?.getValues().deliveryType,
				commodityData[0].orderType,
				baseForm,
				contractInfoId
			)
			setSelectedRowKeys([])
			autoFillRelatedContractAndQuotation(handleData, nextInfo).then(nextData => {
				setCommodityDetails(nextData)
				getPayableAmount()
			})
		}
	)

	//  获取配送类型
	const getDeliveryType = useMemoizedFn(
		(data: { customerArchivesId: number; orderInfoId: number; supplier: number; orderType: number; hasNetBatch?: boolean }) => {
			const { customerArchivesId, orderInfoId, supplier, orderType, hasNetBatch } = data
			getDeliveryTypeConfig({ customerArchivesId, orderInfoId, supplier, orderType, hasNetBatch })
		}
	)

	// 批量移除
	const batchRemove = useMemoizedFn(() => {
		const formData = form.getFieldValue('commodityDetails')
		let newData =
			formData?.filter((i: ICommodityTableItem) => {
				const key = getTableKey(i, baseForm.current?.getValues().deliveryType, state?.deliveryId)
				return !selectedRowKeys.includes(i?.[key] as React.Key)
			}) ?? []
		setSelectedRowKeys([])
		form.setFieldValue('commodityDetails', newData)
		getPayableAmount()
		const customerArchivesId = getCustomerArchivesIdByCommodityData(newData) || commodityInfo.customerArchivesId
		const channelOutletsId = getChannelOutletsIdByCommodityData(newData) || commodityInfo.channelOutletsId

		if (newData.length > 0) {
			setCommodityInfo({
				...commodityInfo,
				customerArchivesId,
				channelOutletsId,
				isMechanicalElectricalCompany: isMechanicalElectricalCompany(channelOutletsId)
			})
			getDeliveryTypeConfig({
				customerArchivesId,
				orderInfoId: newData[0]?.orderInfoId,
				supplier: newData[0]?.supplier,
				orderType: newData[0]?.orderType,
				hasNetBatch: newData.some((item: any) => item.orderSource === 2)
			})
		} else {
			setCommodityInfo({
				...commodityInfo,
				// customerArchivesId: commodityInfo.customerArchivesId,
				// customerName: '',
				isMechanicalElectricalCompany: false
			})
			getDeliveryTypeConfig({
				customerArchivesId: commodityInfo.customerArchivesId,
				orderInfoId: 0,
				supplier: 0,
				orderType: 0,
				hasNetBatch: false
			})
		}
	})

	//  选择商品
	const chooseCommodity = useMemoizedFn(() => {
		const formData = form.getFieldValue('commodityDetails')
		const deliveryType = baseForm.current?.getValues()?.deliveryType
		const deliveryDetails = baseForm.current?.getValues()?.deliveryDetails
		if (deliveryDetails?.length === 0 && deliveryType === '4') return message.error('请先选择收货外仓')
		if (!deliveryType) return message.error('请先选择配送类型')
		if (deliveryType === '6') {
			//  外仓提货
			setOpenWarehouseModal(true)
		} else if (formData?.[0]?.orderType === 3 && state?.deliveryId) {
			//  月计划
			onShowTable.on()
		} else {
			onShowChooseOrderCommodity.on()
		}
	})

	//  外仓提货编辑时，选择新的商品后的数据处理
	const editDataHandle = useMemoizedFn((data: ICommodityTableItem[]) => {
		/*
		外仓提货编辑时，如果更换了新的商品，包括选择外仓提货商品和选择其他外仓单商品，
		如果新选的其他外仓提货商品中包含原有回显的那条外仓提货商品，
		那么要将几个字段保留到新的数据当中，
		表示这条商品是编辑回填回来的外仓提货商品
		*/
		const handleData = data.map(i => {
			if (
				commodityInfo?.commodityData &&
				commodityInfo?.commodityData?.some(
					(j: { externalWarehouseDeliveryDetailCode: string }) =>
						j?.externalWarehouseDeliveryDetailCode === i?.deliveryInfoDetailCode
				)
			) {
				return {
					...i,
					deliveryInfoDetailId:
						commodityInfo?.commodityData?.find(
							(j: { externalWarehouseDeliveryDetailCode: string }) =>
								j?.externalWarehouseDeliveryDetailCode === i?.deliveryInfoDetailCode
						)?.deliveryInfoDetailId ?? 0,
					deliveryInfoDetailCode:
						commodityInfo?.commodityData?.find(
							(j: { externalWarehouseDeliveryDetailCode: string }) =>
								j?.externalWarehouseDeliveryDetailCode === i?.deliveryInfoDetailCode
						)?.deliveryInfoDetailCode ?? '',
					externalWarehouseDeliveryDetailCode:
						commodityInfo?.commodityData?.find(
							(j: { externalWarehouseDeliveryDetailCode: string }) =>
								j?.externalWarehouseDeliveryDetailCode === i?.deliveryInfoDetailCode
						)?.externalWarehouseDeliveryDetailCode ?? '',
					externalWarehouseDeliveryCode:
						commodityInfo?.commodityData?.find(
							(j: { externalWarehouseDeliveryDetailCode: string }) =>
								j?.externalWarehouseDeliveryDetailCode === i?.deliveryInfoDetailCode
						)?.externalWarehouseDeliveryCode ?? ''
				}
			} else {
				return i
			}
		})
		return handleData
	})

	//  获取外仓提货商品
	const getGoods = useMemoizedFn(
		(
			data: ICommodityTableItem[],
			goodsObj: {
				customerSource: number
				channelOutletsId?: number
				customerArchivesId?: number
				productLine: number
				customerName: string
				warehouseList: { label: string; value: string }[]
			}
		) => {
			const editfilterData = state?.deliveryId ? editDataHandle(data) : []
			const chooseData = state?.deliveryId ? editfilterData : data
			const { productLine, customerName, customerArchivesId, channelOutletsId, customerSource, warehouseList } =
				goodsObj
			const infoObj = {
				productLine: productLine,
				customerName: customerName,
				customerArchivesId: customerArchivesId || 0,
				channelOutletsId: channelOutletsId || 0,
				customerSource: customerSource
			}
			const nextInfo = syncCommodityInfoByCommodityData(chooseData, infoObj)
			getPartnerCode(customerSource, channelOutletsId, customerArchivesId)
			getDeliveryTypeConfig({
				customerArchivesId: customerArchivesId || 0,
				orderInfoId: chooseData[0]?.orderInfoId,
				supplier: chooseData[0]?.supplier,
				orderType: chooseData[0]?.orderType,
				hasNetBatch: chooseData.some((item: any) => item.orderSource === 2)
			})
			/*
		外仓提货选择外仓单商品后，要将选择的外仓回填到提货基地的表单项
		但是提货基地的数据字典里面没有当前当仓，所以需要将选择的外仓的options存进去，再回填表单项的值
		*/
			baseForm.current?.setSchemaByPath('warehouseCode', {
				props: {
					options: warehouseList
				}
			})
			baseForm.current?.setValues({
				warehouseCode: warehouseList[0].value
			})
			setSelectedRowKeys([])
			autoFillRelatedContractAndQuotation(chooseData, nextInfo).then(nextData => {
				setCommodityDetails(nextData)
				getPayableAmount()
			})
		}
	)

	//  打开选择其他外仓单商品
	const openOtherWarehouse = useMemoizedFn((record: ICommodityTableItem) => {
		const { channelOutletsId, customerSource, customerArchivesId, productLine } = commodityInfo
		const formData = form.getFieldValue('commodityDetails')
		setOtherWarehouseModal({
			open: true,
			infoObj: {
				customerSource,
				orderDeliveryInfoId: state?.deliveryId,
				productLine,
				externalWarehouseCode: baseForm.current?.getValues().warehouseCode,
				isCreateOrEdit: state?.deliveryId ? false : true,
				commodityQueryList: [{ commodityModel: record.commodityModel, commodityQty: record.commodityQty }],
				...(customerSource === 1
					? { channelOutletsId: channelOutletsId }
					: { customerArchivesId: customerArchivesId })
			},
			selectedData: formData.filter((i: { commodityModel: string }) => i.commodityModel === record.commodityModel)
		})
	})

	//  确定选择其他外仓单商品
	const confirmOther = useMemoizedFn((selectedData: ICommodityTableItem[]) => {
		const formData = form.getFieldValue('commodityDetails')
		const editfilterData = state?.deliveryId ? editDataHandle(selectedData) : []
		/*
		选择其他外仓单商品是以商品型号为维度查询其他外仓单的商品
		所以选择商品后以商品型号为维度回填覆盖已选商品
		商品型号是唯一值
		*/
		const selectedModel = selectedData?.[0]?.commodityModel
		const filterData = formData.filter((i: { commodityModel: string }) => i.commodityModel !== selectedModel)
		const newData = [...selectedData, ...filterData]
		const editNewData = [...editfilterData, ...filterData]
		const data = state?.deliveryId ? editNewData : newData
		setSelectedRowKeys([])
		autoFillRelatedContractAndQuotation(data, commodityInfo).then(nextData => {
			setCommodityDetails(nextData)
			getPayableAmount()
		})
		setModalData({
			visible: true,
			title: '数据更新',
			description: '选择商品',
			content: '发货单商品有更新',
			warningMsg: '请检测商品行并重新关联价格申请单',
			footer: [
				<Button type="primary" onClick={() => setModalData({ visible: false })}>
					确定
				</Button>
			]
		})
	})

	//  编辑月计划发货单，确定选择月计划
	const onConfirmEditMonth = useMemoizedFn(
		(planMonth: number, commodityIdList: { commodityId: number; productLine: number; selectedQty: string }[]) => {
			onShowTable.off()
			monthPlanModifyOrderDeliveryInfoSplit({
				channelOutletsId: commodityInfo?.channelOutletsId,
				planMonth: planMonth,
				monthPlanOrderSplitCommodityDTOList: commodityIdList
			}).then(({ data }) => {
				const { codeList } = data
				const info = {
					...commodityInfo,
					productLine: commodityIdList?.[0]?.productLine
				}
				setCommodityInfo(info)
				if (codeList?.length > 0) {
					monthlyPlanModifyOrderInfoLineList({
						codeList: codeList ?? [],
						deliveryType: 1,
						deliveryInfoType: 1,
						monthPlanCommoditySplitDTOList: commodityIdList?.map(i => {
							return { commodityId: i.commodityId, selectedQty: i.selectedQty }
						}),
						deliveryInfoId: state?.deliveryId
					}).then(async ({ data }) => {
						let commodityData = await getStock(data)
						commodityData = await autoFillRelatedContractAndQuotation(commodityData, info)
						setCommodityDetails(commodityData)
						getPayableAmount()
						const formData = form.getFieldValue('commodityDetails')
						const orgQty = formData?.reduce((acc: number, cur: ICommodityTableItem) => {
							return acc + Number(cur.commodityQty)
						}, 0)
						const newQty = commodityData?.reduce((acc: number, cur: ICommodityTableItem) => {
							return acc + Number(cur.commodityQty)
						}, 0)
						if (newQty !== orgQty) message.warning('申请发货数量有更新，请核对发货单商品明细')
						if (commodityData?.length > 0) {
							getDeliveryTypeConfig({
								customerArchivesId: 0,
								orderInfoId: commodityData[0]?.orderInfoId,
								supplier: commodityData[0]?.supplier,
								orderType: commodityData[0]?.orderType,
								hasNetBatch: commodityData.some((item: any) => item.orderSource === 2)
							})
						}
					})
				}
			})
		}
	)

	//  选择价格按钮展示
	const choosePriceBth = useMemo(() => {
		const selectedData = value?.filter((i: ICommodityTableItem) => {
			const key = getTableKey(i, baseForm.current?.getValues().deliveryType, state?.deliveryId)
			return selectedRowKeys.includes(i?.[key] as React.Key)
		})
		if (selectedData?.some((i: ICommodityTableItem) => i?.isDisplaySelectionPrice !== true || i?.orderType === 4))
			return 0
		return selectedData?.filter((i: ICommodityTableItem) => i.isDisplaySelectionPrice === true).length
	}, [selectedRowKeys, baseForm.current?.getValues().deliveryType, value])

	//  勾选的商品是否存在定制商品
	const existIsCustomize = useMemo(() => {
		const selectedData = value?.filter((i: ICommodityTableItem) => {
			const key = getTableKey(i, baseForm.current?.getValues().deliveryType, state?.deliveryId)
			return selectedRowKeys.includes(i?.[key] as React.Key)
		})
		return selectedData?.some((i: ICommodityTableItem) => i?.isCustomize === 1)
	}, [selectedRowKeys, value])

	const columns = useMemo(() => {
		return getCommodityColumns(
			commodityInfo,
			removeData,
			openOtherWarehouse,
			inventoryDisplay,
			state?.deliveryId,
			baseForm,
			orderType,
			isPendingApproval
		).map((item: any) => {
			const { dataIndex } = item
			return {
				...item,
				onCell: (record: Partial<ICommodityTableItem>, currentIndex: number) => ({
					index: currentIndex,
					dataIndex,
					commodityInfo,
					getPayableAmount,
					deliveryId: state?.deliveryId
				})
			}
		})
	}, [
		commodityInfo,
		removeData,
		openOtherWarehouse,
		inventoryDisplay,
		state?.deliveryId,
		baseForm,
		orderType,
		getPayableAmount,
		isPendingApproval
	])

	return (
		<div style={{ width: '100%', marginBottom: 16, marginTop: 64 }}>
			<TitleBar label={<span style={{ fontWeight: 600 }}>商品明细</span>} />
			{!commodityInfo?.isOperate && !isPendingApproval && (
				<Space style={{ marginBottom: '16px' }}>
					{state?.source !== 'monthlyPlan' && (
						<Button type="primary" onClick={chooseCommodity}>
							选择订单商品
						</Button>
					)}
					{choosePriceBth > 0 && (
						<ChoosePrice
							baseForm={baseForm}
							deliveryId={state?.deliveryId}
							selectedRowKeys={selectedRowKeys}
							commodityInfo={commodityInfo}
							choosePriceBth={choosePriceBth}
							existIsCustomize={existIsCustomize}
							getPayableAmount={getPayableAmount}
						/>
					)}
					{selectedRowKeys.length > 0 && (
						<Button onClick={batchRemove} type="primary" danger ghost>
							移除
						</Button>
					)}
				</Space>
			)}
			<Descriptions className={style['commodity-info']} column={4}>
				<Descriptions.Item label="客户名称" styles={{ label: { color: '#9D9D9D' } }}>
					{commodityInfo?.customerName || '--'}
				</Descriptions.Item>
				<Descriptions.Item label="业务伙伴代码" styles={{ label: { color: '#9D9D9D' } }}>
					{commodityInfo?.partnerCode || '--'}
				</Descriptions.Item>
				<Descriptions.Item label="产品线" styles={{ label: { color: '#9D9D9D' } }}>
					{dict.map.commodity_product_line_value?.find(
						(i: { label: string; value: string }) => i.value === commodityInfo?.productLine?.toString()
					)?.label || '--'}
				</Descriptions.Item>
				<Descriptions.Item style={{ display: 'flex', justifyContent: 'end' }}>
					<span>已选择{selectedRowKeys?.length}项</span>
				</Descriptions.Item>
			</Descriptions>
			<Form.List name={'commodityDetails'}>
				{() => {
					const formData = form.getFieldValue('commodityDetails')
					return (
						<TableConfig
							tableId="commodityDetails"
							columns={columns}
							rowKey={record => {
								const key = getTableKey(
									record,
									baseForm.current?.getValues().deliveryType,
									state?.deliveryId
								)
								return record?.[key] as React.Key
							}}
							components={{
								body: {
									cell: EditableCell
								}
							}}
							dataSource={formData}
							pagination={false}
							scroll={{ x: 1920, y: 450 }}
							virtual={formData?.length > 30}
							rowSelection={isPendingApproval ? undefined : {
								...rowSelection
							}}
						/>
					)
				}}
			</Form.List>
			{openWarehouseModal && (
				<WareHouseGoods
					open={openWarehouseModal}
					onClose={() => setOpenWarehouseModal(false)}
					commodityInfo={commodityInfo}
					getGoods={getGoods}
					dataSource={value}
					warehouseCode={baseForm.current?.getValueByPath('warehouseCode')}
				></WareHouseGoods>
			)}
			<ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
			{otherWarehouseModal.open && (
				<ChooseOtherWarehouse
					open={otherWarehouseModal.open}
					infoObj={otherWarehouseModal.infoObj}
					onClose={() => setOtherWarehouseModal({ open: false })}
					onConfirm={confirmOther}
					selectedData={otherWarehouseModal.selectedData}
				/>
			)}
			{showTable && (
				<ChooseCommodity
					title="选择商品"
					type="checkbox"
					visible={showTable}
					dict={dict?.map}
					onClose={() => onShowTable.off()}
					onConfirm={onConfirmEditMonth}
				/>
			)}
			{showChooseOrderCommodity && (
				<ChooseOrderCommodity
					open={showChooseOrderCommodity}
					onClose={() => onShowChooseOrderCommodity.off()}
					deliveryType={baseForm.current?.getValues().deliveryType}
					externalWarehouseCode={baseForm.current?.getValues().deliveryDetails?.[0]?.externalWarehouseCode}
					confirmCommodity={confirmCommodity}
					selectedCommodity={form.getFieldValue('commodityDetails')}
					deliveryInfoType={baseForm.current?.getValues().deliveryType === '4' ? 2 : 1}
					commodityInfo={commodityInfo}
					orderType={orderType ?? editOrderType}
				/>
			)}
		</div>
	)
}

export default React.memo(CommodityList)
