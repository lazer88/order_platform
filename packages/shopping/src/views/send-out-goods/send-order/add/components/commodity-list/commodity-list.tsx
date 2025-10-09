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
	monthPlanModifyOrderDeliveryInfoSplit,
	monthPlanOrderDeliveryInfoSplit,
	monthlyPlanModifyOrderInfoLineList,
	monthlyPlanOrderInfoLineList
} from '@/api/send-out-goods/send-order/add'
import { useLocation } from 'react-router-dom'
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
interface IProps {
	baseForm: RefObject<FormInstance>
	commodityInfo: ICommodityInfo
	setCommodityInfo: React.Dispatch<React.SetStateAction<ICommodityInfo>>
	getTotalMount: (payableAmount: number | string, nums: number, rows: number, isLastPayNode: boolean | string) => void
	codeMap: any
	getDeliveryTypeConfig: (commodityObj?: {
		//  选择商品后重新获取配送类型配置
		customerArchivesId: number
		orderInfoId: number
		supplier: number
		orderType: number
	}) => void
}

const CommodityList: FC<IProps> = (props: IProps) => {
	const { getTotalMount, codeMap, commodityInfo, setCommodityInfo, getDeliveryTypeConfig, baseForm } = props
	const { state } = useLocation()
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

	useEffect(() => {
		if (commodityInfo.id) {
			//  编辑回填数据
			echoData()
		}
	}, [commodityInfo.id])

	const rowSelection = useMemo(() => {
		return {
			type: 'checkbox',
			selectedRowKeys,
			onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
				setSelectedRowKeys(selectedRowKeys)
			}
		} as TableRowSelection<ICommodityTableItem>
	}, [selectedRowKeys])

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
					return {
						...i,
						//  更新已申请数量和可申请数量
						requestedShipmentQty: updateData[0]?.requestedShipmentQty,
						notShippedQtySum: updateData[0]?.notShippedQtySum,
						...(updateData[0]?.commodityPrice ? { commodityPrice: updateData[0]?.commodityPrice } : {})
					}
				} else {
					return i
				}
			})
			form.setFieldValue('commodityDetails', newData)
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
				const commodityInfo = {
					customerName: customerName,
					channelOutletsId: channelOutletsId,
					customerSource: 1,
					customerArchivesId: 0,
					productLine: monthlyPlanData?.[0]?.productLine
				}
				setCommodityInfo(commodityInfo)
				getPartnerCode(
					commodityInfo.customerSource,
					commodityInfo.channelOutletsId,
					commodityInfo.customerArchivesId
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
						form.setFieldValue('commodityDetails', commodityData)
						getPayableAmount()
						if (commodityData?.length > 0) {
							getDeliveryTypeConfig({
								customerArchivesId: 0,
								orderInfoId: commodityData[0]?.orderInfoId,
								supplier: commodityData[0]?.supplier,
								orderType: commodityData[0]?.orderType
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
		setCommodityInfo({
			...commodityInfo
		})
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
	})

	//  库存信息是否展示
	const inventoryDisplay = useMemo(() => {
		return value?.length > 0 ? value?.[0]?.orderType !== 4 : false
	}, [value])

	//  订单类型
	const orderType = useMemo(() => {
		return value?.[0]?.orderType
	}, [value])

	//  计算总额和支付节点提示
	const getPayableAmount = useMemoizedFn(() => {
		const formData = form.getFieldValue('commodityDetails')
		if (formData?.length) {
			let mount = 0
			formData?.forEach((item: any) => {
				if (item && item.commodityQty) {
					mount = new Decimal(Number(item.commodityQty)).add(new Decimal(mount)).toNumber()
				}
			})
			if (
				formData.some(
					(i: { commodityQty: string; notShippedQtySum: number }) =>
						Number(i?.commodityQty) > i?.notShippedQtySum ||
						Number(i?.commodityQty) <= 0 ||
						/[^0-9]/.test(i?.commodityQty)
				)
			) {
				//  规则校验不通过不调接口计算金额，但计算项数和件数
				getTotalMount(0, mount, formData?.length || 0, '')
				return
			}
			const dataArr = formData?.map((i: ICommodityTableItem) => {
				return {
					orderInfoId: i?.orderInfoId,
					orderInfoLineCode: i?.code,
					// actualPaymentPrice: i?.actualPaymentPrice,
					commodityPrice: i?.commodityPrice,
					commodityQty: i?.commodityQty,
					nodeCode: i.nodeCode,
					nodeId: i.nodeId,
					//  外仓提货才需要传
					...(baseForm.current?.getValues().deliveryType === '6'
						? {
								externalWarehouseDeliveryId:
									state?.deliveryId && i?.externalWarehouseDeliveryId
										? i?.externalWarehouseDeliveryId
										: i?.orderDeliveryInfoId, //  创建时取orderDeliveryInfoId  编辑时有externalWarehouseDeliveryId取externalWarehouseDeliveryId表示是外仓提货商品
								externalWarehouseDeliveryDetailCode:
									state?.deliveryId && i?.externalWarehouseDeliveryDetailCode
										? i?.externalWarehouseDeliveryDetailCode
										: i?.deliveryInfoDetailCode //  创建时取orderDeliveryInfoId  编辑时有externalWarehouseDeliveryDetailCode取externalWarehouseDeliveryDetailCode代表是外仓提货商品
						  }
						: {}),
					...(i?.deliveryInfoDetailCode ? { code: i.deliveryInfoDetailCode } : {}),
					...(i?.priceApplicationPriceListId
						? { priceApplicationPriceListId: i.priceApplicationPriceListId }
						: {})
				}
			})
			calculateTheTotalAmountPayable({
				deliveryType: baseForm.current?.getValues().deliveryType,
				deliveryInfoType: baseForm.current?.getValues().deliveryType === '4' ? 2 : 1,
				isEdit: state?.deliveryId ? true : false,
				orderDeliveryInfoDetailDTOList: dataArr
			}).then((res: any) => {
				getTotalMount(
					res.data.tooltip === '暂无' ? '暂无' : res.data.totalAmountPayable,
					mount,
					formData?.length || 0,
					res.data.isLastPayNode
				)
			})
		}
	})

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
			setCommodityInfo(data)
			getPartnerCode(customerSource, channelOutletsId, customerArchivesId)
			getDeliveryType({
				customerArchivesId: customerArchivesId,
				orderInfoId: commodityData[0]?.orderInfoId,
				supplier: commodityData[0]?.supplier,
				orderType: commodityData[0]?.orderType
			})
			//  是否展示直发函文件
			setDirectFileDisplay(
				baseForm.current?.getValues().deliveryType,
				commodityData[0].orderType,
				baseForm,
				contractInfoId
			)
			setSelectedRowKeys([])
			form.setFieldValue('commodityDetails', handleData)
			getPayableAmount()
		}
	)

	//  获取配送类型
	const getDeliveryType = useMemoizedFn(
		(data: { customerArchivesId: number; orderInfoId: number; supplier: number; orderType: number }) => {
			const { customerArchivesId, orderInfoId, supplier, orderType } = data
			getDeliveryTypeConfig({ customerArchivesId, orderInfoId, supplier, orderType })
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
			setCommodityInfo(infoObj)
			getPartnerCode(customerSource, channelOutletsId, customerArchivesId)
			getDeliveryTypeConfig({
				customerArchivesId: customerArchivesId || 0,
				orderInfoId: chooseData[0]?.orderInfoId,
				supplier: chooseData[0]?.supplier,
				orderType: chooseData[0]?.orderType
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
			form.setFieldValue('commodityDetails', chooseData)
			getPayableAmount()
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
		form.setFieldValue('commodityDetails', data)
		getPayableAmount()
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
						const commodityData = await getStock(data)
						form.setFieldValue('commodityDetails', commodityData)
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
								orderType: commodityData[0]?.orderType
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
			orderType
		).map((item: any) => {
			const { dataIndex } = item
			return {
				...item,
				onCell: (record: Partial<ICommodityTableItem>, currentIndex: number) => ({
					index: currentIndex,
					dataIndex,
					commodityInfo,
					getPayableAmount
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
		getPayableAmount
	])

	return (
		<div style={{ width: '100%', marginBottom: 16, marginTop: 64 }}>
			<TitleBar label={<span style={{ fontWeight: 600 }}>商品明细</span>} />
			{!commodityInfo?.isOperate && (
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
			<Descriptions column={4}>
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
							rowSelection={{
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
					orderType={orderType}
				/>
			)}
		</div>
	)
}

export default React.memo(CommodityList)
