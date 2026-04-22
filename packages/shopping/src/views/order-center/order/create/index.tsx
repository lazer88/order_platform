import React, { createRef, useCallback, useEffect, useMemo, useRef, useState } from '@shared/deps/react'

import { Button, Form, message, Space, Spin } from '@shared/deps/antd'
import { FormDatas, FormDatasColumns } from '../detail/components/common'
import ScrollBar from 'react-custom-scrollbars'
import modules from './index.module.scss'
import { getBaseColumns, getOrderType, getSchema } from './newConfig'
import { useLocation, useNavigate } from 'react-router-dom'
import { productColumns, TDeliveryType, TPageHandle, TProduct, TState, TSubmitData } from './interface'
import { useBoolean } from '@/hooks'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import TitleBar from '@/components/title-bar'
import { getDictDetails } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { get } from '@shared/deps/lodash'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import { getEditOrderDetail, getOrderSettleData, getSalesChannelOutlets, orderEditPost } from '@/api/order'
import {
	failureModal,
	getDeliveryConfig,
	getFileString,
	getNodesList,
	getSendWayBySendType,
	handleEditOrderData,
	handleOrderData
} from './handle'
import deliveryDetails from './components/delivery/delivery-details'
import selectOppty from './components/select-oppty'
import summaryShow from './components/summary-show'
// import { failureColumns, TProduct } from './config'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import commodityList from './components/commodity-list'
import { useSelector } from 'react-redux'
import { CounterState, StoreState } from '@/store'
import { orderSubmit } from '@/api/order'
import reactBus from '@/utils/react-bus'
import MyModal, { ModalState } from '../components/my-modal'
import { TFile } from './components/new-inline-upload'
import { getMonthPlanOrderSplitResult } from '@/api/monthly'
import dayjs from '@shared/deps/dayjs'
import address from './components/address/address'
import { OptionType } from '@/store/features/counter'
import { listOrderInfoTrajectory } from '@/api/order/detail'
import RejectReasonBth from '@/views/send-out-goods/send-order/add/components/reject-reason-bth'
import SummaryTotal from './components/summary-total'
const dict = await getDictDetails(
	`order_status,order_product_line,finance_invoice_type,global_bank,tool_shipping_address_info_address_type,order_delivery_method,finance_price_application_applicant_type,
	order_warehouse_info,commodity_price_type,commodity_attribute,tool_link_node_type,oppty_project_status,oppty_project_type,global_business_classification,global_price_nature,
	finance_price_application_scene_type,finance_price_application_status,order_delivery_type,order_file_classification,order_file_source,consult_order_delivery_type,commodity_price_num_config`,
	false,
	ObjectMapStructure
)
export default function Index() {
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const childRefs = useRef<{ current: FormInstance | null }[]>([]) //表单实例
	const navigate: any = useNavigate()
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const { state: routerState }: TState = useLocation() ?? {}
	const [state, setState] = useState<TState['state']>({
		...routerState,
		orderType: routerState?.orderType ? Number(routerState?.orderType) : 0
	})
	// useEffect(() => {
	// 	console.log(routerState, state)

	// 	if (routerState) {
	// 		if (routerState?.orderType) {
	// 			routerState.orderType = routerState?.orderType ? Number(routerState?.orderType) : 0
	// 		}
	// 		setState(routerState)
	// 	}
	// }, [routerState])

	const [detail, setDetail] = useState<any>()
	const baseData = {
		create_user: user?.nickname,
		custom_name: state?.customerName || detail?.customerName || user?.outletsName,
		supplierName: state?.supplierName || detail?.supplierName,
		consigneeName: state?.consigneeName || detail?.consigneeName,
		contractName: state?.contractName || detail?.contractInfoName
	}
	const [pageHandle, setPageHandle] = useSetState<TPageHandle>({
		pageLoading: true,
		btnLoading: false,
		canSubmit: false,
		isFromConsult: false, // 是否咨询单直接下单
		itemNum: 0,
		totalNum: 0,
		tableData: [],
		addressList: []
	})
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '订单提交失败',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	}) // 提交错误后的提示弹窗
	const [saleOutletsOptions, setSaleOutletsOptions] = useState<{ value: number; label: string }[]>([])
	const isMontyly = useMemo(() => {
		return state?.orderType == 3
	}, [state])
	useEffect(() => {
		if (!state) return
		getChannelOutlets()
		if (state?.isEdit) {
			getEditDetial()
		} else {
			isMontyly ? getMonthlyOrderDetail() : state?.orderType != 5 ? getCreateDetail() : getDepositDetail()
		}
	}, [])
	// 获取旗下经销商列表
	const getChannelOutlets = useMemoizedFn(async () => {
		if (state?.placeOrderType == 2 || detail?.contractInfoId) return
		let res = await getSalesChannelOutlets()

		setSaleOutletsOptions(res.data?.map((v: { id: number; name: string }) => ({ value: v.id, label: v.name })))
	})
	// 新增寄存订单获取基础数据
	const getDepositDetail = useMemoizedFn(() => {
		setPageHandle({
			canSubmit: true,
			isFromConsult: false,
			pageLoading: false,
			tableData: [
				{
					productLine: 1,
					linkInfo: {
						isDeliveryOnOrder: false,
						isNeedPayForOrder: true,
						linkVersionId: 1559,
						deliveryConfig: [],
						nextNodeCode: 'takeOrderApproval',
						payRatio: undefined,
						processKey: 'order_info_commercial_receive',
						productLine: 1
					},
					commodityList: undefined
				}
			]
		})
	})
	// 新增订单获取商品数据
	const getCreateDetail = useMemoizedFn(async () => {
		// setPageHandle({ pageLoading: true })
		if (!state) return
		let { data }: { data: productColumns[] } = await getOrderSettleData(state?.key)
		let handFixData = await handleOrderData(data, { state }, dict, childRefs)

		setPageHandle({
			canSubmit: handFixData.canSubmit,
			isFromConsult: Boolean(handFixData.isConsultOrder),
			addressList: handFixData.addressConfig,
			tableData: handFixData.tabData,
			pageLoading: false
		})

		handFixData.tabData?.map((v, index) => {
			let addod = childRefs?.current?.[index]?.current
			addod?.setValues({
				goodsList: v.commodityList,
				linkInfo: v.linkInfo,
				address: handFixData.addressConfig?.length === 1 ? handFixData.addressConfig[0]?.value : null,
				arriveAddress:
					handFixData.addressConfig?.length === 1
						? { code: [], detail: handFixData.addressConfig[0]?.value }
						: null,
				...v.oppty
			})
		})
	})
	// 订单修改时获取商品数据
	// const [addressOptions, setAddressOptions] = useState<OptionType[]>()
	const getEditDetial = useMemoizedFn(async () => {
		if (!state) return
		setPageHandle({ pageLoading: true })
		let { data }: any = await getEditOrderDetail(state?.id!)
		let handFixData = await handleEditOrderData(data, state, dict, administrativeCode)

		setDetail(data)
		setState({ ...state, orderSource: data?.orderSource })
		form.setFieldsValue({
			shopping: {
				pickupMerchantType: data?.pickupMerchantType?.toString(),
				pickupMerchantChannelOutletsId: data?.pickupMerchantChannelOutletsId
					? data?.pickupMerchantChannelOutletsId
					: void 0,
				pickupMerchantName: data?.pickupMerchantName
			},
			salesCompanyFollowUp: data?.salesCompanyFollowUp
		})
		setPageHandle({
			canSubmit: handFixData.tabData[0]?.linkInfo ? true : false,
			isFromConsult: handFixData.isConsultOrder ? true : false,
			pageLoading: false,
			tableData: handFixData.tabData,
			addressList: handFixData.addressConfig,
			addressOptions: handFixData?.newOptions
		})
		// setAddressOptions(handFixData?.newOptions)
		handFixData.tabData?.map((v, index) => {
			let addod = childRefs?.current?.[index]?.current
			addod?.setValues({
				goodsList: v.commodityList,
				...v
			})
		})

		if (data?.orderStatus == 126) {
			getRejectInfo()
		}
	})
	//月计划获取商品数据
	const getMonthlyOrderDetail = useMemoizedFn(async () => {
		if (!state) return
		let { data }: { data: any } = await getMonthPlanOrderSplitResult({ key: state?.key })
		let commodityIds: number[] = []
		let canSubmit = true
		let deliveryConfig: TDeliveryType[] = []
		// 根据当前用户信息获取配送类型
		if (data.findIndex((v: { linkInfo: { isDeliveryOnOrder: any } }) => v?.linkInfo?.isDeliveryOnOrder) > -1) {
			deliveryConfig = await getDeliveryConfig(dict, state)
		}
		// TODO 月计划创建
		let tabData = data?.map((v: any, index: number) => {
			// v.plan_send_time = ''
			// v.send_way = ''
			// v.send_type = ''
			v.productLine = v.productLine
			v.commodityList = v.commodityList.map((item: any, index: number) => {
				item?.commodityId && commodityIds.push(item?.commodityId)
				if (item.price && !v.linkInfo?.isNeedPayForOrder) {
					item.price = ''
				}
				item.canPay = v.linkInfo?.isNeedPayForOrder
				item.isDeliveryOnOrder = v.linkInfo?.isDeliveryOnOrder
				item.originalPrice = item.price
				item.originalQty = item.orderQty
				return {
					...item,
					index,
					canPay: item.canPay,
					commodityId: item.commodityId,
					productLine: v.productLine,
					isCustomize: false, // 月计划非定制
					commodityModel: item.model,
					commodityCode: item.code,
					orderQty: item.orderQty,
					commodityTotalQty: item.selectedQty,
					commodityPrice: item.price,
					commodityPriceType: item.priceType,
					deliveryPeriod: item.deliveryPeriod
				}
			})
			if (!v.linkInfo) {
				canSubmit = false
			}
			// v.commodityList = newCommodityList
			v.linkInfo.productLine = v.productLine
			v.linkInfo.deliveryConfig = deliveryConfig
			return v
		})
		tabData = await getNodesList(commodityIds, tabData)
		setPageHandle({
			canSubmit: canSubmit,
			isFromConsult: false,
			pageLoading: false,
			tableData: tabData
		})
		tabData?.map((v: any, index: number) => {
			let addod = childRefs?.current?.[index]?.current
			addod?.setValues({
				goodsList: v?.commodityList ?? [],
				linkInfo: v?.linkInfo
			})
		})
	})
	const closePage = () => {
		reactBus.$emit('closeCurrentPage')
		// isMontyly ? navigate('/monthly') : navigate('/order-center/order')
	}
	//订单提交
	const submit = async (isIgnore?: boolean, isSave?: boolean) => {
		let arr: TSubmitData = []
		console.log(state)

		try {
			// childRefs?.current?.map
			// arr=	await Promise.all(childRefs.current.map(e => e.current?.validateFields()))
			// await Promise.all(childRefs.current.map(e => e.current?.getValues()))
			let pickupData: any
			if (state?.placeOrderType == 1 || (!detail?.contractInfoId && state?.isEdit)) {
				form.validateFields().then(res => {
					pickupData = res
				})
			}

			arr = await Promise.all(
				await childRefs?.current?.map(async v => {
					return await v?.current?.validateFields()
				})
			)
			setPageHandle({ btnLoading: true })

			// return
			let isIgnorePrompt = true
			let params = {
				isIgnorePrompt: true,
				placeOrderType: state?.placeOrderType || 1,
				orderType: state?.orderType || 1,
				customerName:
					state?.customerName || detail?.customerName || user.outletsName || '珠海格力电器股份有限公司',
				customerArchivesId: state?.customerArchivesId || detail?.customerArchivesId,
				contractInfoId: state?.contractId || detail?.contractInfoId,
				consignee: state?.consignee || detail?.consignee || 1,
				supplier: state?.supplier || detail?.supplier,
				channelOutletsId: state?.channelOutletsId, // 咨询单下单携带的渠道id
				isConsultOrder: pageHandle.isFromConsult, //是否为咨询单直接下单
				pickupMerchantChannelOutletsId: pickupData?.shopping?.pickupMerchantChannelOutletsId,
				pickupMerchantType: pickupData?.shopping?.pickupMerchantType,
				pickupMerchantName:
					shoopingType == 1
						? saleOutletsOptions?.find(v => v.value == pickupData?.shopping?.pickupMerchantChannelOutletsId)
								?.label
						: pickupData?.shopping?.pickupMerchantName,
				salesCompanyFollowUp: pickupData?.salesCompanyFollowUp,
				orderSubmitScene: isSave ? 2 : 1,
				orderSource: state?.orderSource || detail?.orderSource,
				fulfillmentOrderList: arr?.map((val, index: number) => {
					let address: any
					if (val.address) {
						address = pageHandle.addressList?.find(
							(v: { detailAdress: any }) => v.detailAdress == val.address
						)
					}
					return {
						productLine: pageHandle.tableData[index]?.productLine,
						plannedDeliveryTime: val.plannedDeliveryTime,
						opptyInfo: val?.opptyInfo?.projectId
							? {
									// ...val,
									...address,
									biddingFile: getFileString(val.bidFile),
									nonStandardFile: getFileString(val.nonStandardFile),
									reportContentSpecialRequest: getFileString(val.reportContentSpecialRequest),
									// orderProxyContractFile: getFileString(val.orderProxyContractFile), 25.3.30-订单代合同文件：在提交页面去掉，调整到审批单以及订单详情页面展现
									isBidding: val?.opptyInfo?.projectIsBid ? true : false,
									isFactoryTestReport: val?.testReport === '1',
									projectId: val?.opptyInfo?.projectId,
									projectCode: val?.projectCode,
									opptyInfoName: val?.opptyInfo?.name || val?.opptyInfo?.opptyInfoName,
									opptyInfoCode: val?.opptyInfo?.code,
									opptyInfoId: val?.opptyInfo?.opptyInfoId || val?.opptyInfo?.id,
									detailAddress: address?.detailAdress
							  }
							: null,
						commodityList: val?.goodsList?.map(item => {
							if (item.isCustomize && !pageHandle.isFromConsult) {
								//如果是咨询直接下单，不需要回传定制信息
								if (!state?.isEdit || (state?.isEdit && val.isEditCommodity)) {
									item.customizedFileList = item.customizedFileList?.map(
										(v: { name: string; id: number }) => ({
											fileName: v.name,
											commodityFileId: v.id
										})
									)
									item.customizedItemList = item?.customizedItemList?.map((v: any) => ({
										...v,
										commodityNonstandardPointItemId: v?.nonstandardPointItemId
									}))
									item.customized = {
										isUserCustomization:
											item?.userCustomization || Boolean(item?.customized?.isUserCustomization),
										userCustomizationContent:
											(item?.userCustomizationContent ||
												item.customized?.userCustomizationContent) ??
											'',
										id: item.customized?.id
									}
								}
							}
							item.fileList = [
								...(item.selectionReport?.map(v => ({
									...v,
									ossUrl: v.src || v.ossUrl,
									classification: 3
								})) ?? []),
								...(item.drawingFile?.map(v => ({
									...v,
									ossUrl: v.src || v.ossUrl,
									classification: 4
								})) ?? [])
							]
							item.opptyInfoId = val?.opptyInfo?.projectId
							item.priceApplicationNature = item?.priceApplicationNature
							item.commodityPriceType = item.commodityPriceType
							item.quotationPriceListId = item?.quotationPriceListId ? item?.quotationPriceListId : void 0
							item.priceApplicationId = item?.priceApplicationId ? item?.priceApplicationId : void 0
							item.specifiedPriceId = item?.specifiedPriceId ? item?.specifiedPriceId : void 0 // 指定价和返利价的价格表id
							item.priceRelationId = item?.priceRelationId ? item?.priceRelationId : void 0 //返利价 价格表明细id
							item.priceApplicationPriceListId = item?.priceApplicationPriceListId
								? item?.priceApplicationPriceListId
								: void 0
							item.quotationVersion = item?.quotationPriceListVersion || item.quotationVersion
							item.quotationId = item?.quotationPriceId || item.quotationId
							item.wpOrderCode = item?.saleOrderCode
							item.wpOrderLineCode = item?.saleOrderLineCode

							if (item.priceApplicationPriceListId) isIgnorePrompt = false
							return item
						}),
						consigneeInfo: val.send_type
							? {
									areaCode: val?.delivery[0]?.downtownCode,
									areaName: val?.delivery[0]?.downtownName,
									cityCode: val?.delivery[0]?.cityCode,
									cityName: val?.delivery[0]?.cityName,
									consigneeName: val?.delivery[0]?.name,
									consigneePhoneNumber: val?.delivery[0]?.mobilePhone,
									deliveryMethod: val?.send_way,
									deliveryType: val?.send_type,
									companyWarehouseCode: val?.delivery[0]?.companyWarehouseCode,
									detailedAddress:
										val?.delivery[0]?.detailAddress || val?.delivery[0]?.detailedAddress,
									idCardNumber: val?.delivery[0]?.idCardNumber,
									licensePlateNumber: val?.delivery[0]?.licensePlateNumber,
									orderInfoId: state?.id,
									pickupTime: val?.send_way == '2' ? dayjs(val.pickupTime) : null,
									provinceCode: val?.delivery[0]?.provinceCode,
									provinceName: val?.delivery[0]?.provinceName,
									townCode: val?.delivery[0]?.townCode,
									townName: val?.delivery[0]?.townName,
									warehouseCode: val?.warehouseCode || val?.warehouseCode2,
									selfPickupFile: getFileString(val?.selfPickupFile),
									directFile: getFileString(val?.directFile)
							  }
							: null,
						equipmentDeliveryAddress: val?.arriveAddress
							? {
									townCode: val?.arriveAddress.code?.[3].value,
									townName: val?.arriveAddress.code?.[3].label,
									areaCode: val?.arriveAddress.code?.[2].value,
									areaName: val?.arriveAddress.code?.[2].label,
									cityCode: val?.arriveAddress.code?.[1].value,
									cityName: val?.arriveAddress.code?.[1].label,
									provinceCode: val?.arriveAddress.code?.[0].value,
									provinceName: val?.arriveAddress.code?.[0].label,
									detailedAddress: val?.arriveAddress.detail,
									orderInfoId: state?.isEdit ? state?.id : null
							  }
							: null
					}
				})
			}
			params.isIgnorePrompt = isIgnore || isIgnorePrompt
			let isAllOk = true
			let isRelation: boolean = false
			let relationLength = 0
			let incentiveLength = 0
			params.fulfillmentOrderList.map(v => {
				relationLength = v.commodityList?.filter(val => val.commodityPriceType == 4).length || 0
				incentiveLength =
					v.commodityList?.filter(val => val.sceneType == 6 || val.priceApplicationSceneType == 6).length || 0

				if (relationLength > 0 || incentiveLength > 0) {
					isRelation = true
				}
				if (relationLength > 0 && relationLength != v.commodityList?.length) {
					isAllOk = false
				}
				if (incentiveLength > 0 && incentiveLength != v.commodityList?.length) {
					isAllOk = false
				}
			})
			if (!isAllOk) {
				setModal_obj({
					title: '操作失败',
					open: true,
					closeButtonProps: { show: false },
					onOk: () => {
						setModal_obj({ open: false })
						setPageHandle({ btnLoading: false })
					},
					onCancel: () => {
						setModal_obj({ open: false })
						setPageHandle({ btnLoading: false })
					},
					contTxt: {
						title: '提交订单',
						txt: `同个订单不能同时使用${incentiveLength ? '激励价' : '返利价'}和其他价格`,
						warn: '操作失败，请检查！'
					}
				})
				return
			}
			if (isRelation && !isIgnore) {
				setModal_obj({
					title: '操作提示',
					open: true,
					width: 360,
					closeButtonProps: { show: false },
					okButtonProps: { value: `继续${isSave ? '暂存' : '提交'}` },
					onOk: () => {
						submit(true, isSave)
					},
					onCancel: () => {
						setModal_obj({ open: false })
						setPageHandle({ btnLoading: false })
					},
					contTxt: {
						title: `${isSave ? '暂存' : '提交'}订单`,
						txt: `返利价只能使用返利账户进行支付`,
						warn: '请确认，是否继续？'
					}
				})
				return
			}
			if (state?.isEdit && !state?.reOrder) {
				editSubmit(params, arr, isSave)
				return
			}
			try {
				let res: any = await orderSubmit(params)
				if (res.data.success) {
					message.success(`订单${isSave ? '暂存' : '创建'}成功！`)
					closePage()
					let url = isMontyly ? '/monthly/create-order-submit' : '/order-center/order/submit'
					navigate(url, {
						state: {
							result: res.data,
							customerName: params.customerName,
							createdName: user.nickname,
							isSave,
							...state
						}
					})
				} else {
					if (!state) return
					failureModal({
						errInfo: res.data,
						arr,
						setModal_obj,
						state,
						dict,
						childRefs,
						closePage,
						submit,
						isSave
					})
				}
				setPageHandle({ btnLoading: false })
			} catch (error: any) {
				let { popupType, msg } = error?.response?.data ?? {}
				if (popupType == 2) {
					setModal_obj({
						title: '操作失败',
						open: true,
						closeButtonProps: { show: false },
						onOk: () => {
							setModal_obj({ open: false })
						},
						contTxt: {
							title: `${isSave ? '暂存' : '提交'}订单`,
							txt: `${msg}${msg.includes('账户') ? '，请联系财务人员开通相关账户' : ''}`,
							warn: '操作失败，请检查！'
						}
					})
				}
				setPageHandle({ btnLoading: false })
			}
		} catch (error) {
			console.log(error)
			return
		}
	}
	// 订单修改
	const editSubmit = useMemoizedFn(async (pa: any, arr: TSubmitData, isSave?: boolean) => {
		let { fulfillmentOrderList, isIgnorePrompt } = pa
		let orderObj: any = fulfillmentOrderList[0]
		let params = {
			orderInfoId: state?.id,
			isIgnorePrompt,
			plannedDeliveryTime: orderObj?.plannedDeliveryTime,
			contractInfoId: pa?.contractInfoId,
			orderSource: state?.orderSource || detail?.orderSource,
			commodityList: orderObj?.commodityList?.map((val: any) => ({
				...val,
				customizedFileList: val?.customizedFileList?.length
					? val?.customizedFileList?.map((file: any) => ({
							orderInfoLineId: val?.id || state?.id,
							fileName: file?.name || file?.fileName,
							fileUrl: file?.ossUrl || file?.url,
							commodityFileId: val?.isEditCommodity ? null : file?.commodityFileId,
							id: val?.isEditCommodity ? null : file?.id
					  }))
					: null,
				customizedItemList: val?.customizedItemList?.length
					? val?.customizedItemList?.map(
							(item: {
								deliveryPeriod: any
								commodityNonstandardPointItemId: any
								nonstandardPointItemId: any
								orderInfoLineId: any
							}) => ({
								...item,
								commodityNonstandardPointItemId:
									item?.commodityNonstandardPointItemId || item?.nonstandardPointItemId,
								orderInfoLineId: item?.orderInfoLineId || val?.id
							})
					  )
					: null,
				customized: val?.customized
					? {
							id: val?.customized?.id,
							isUserCustomization: val?.customized?.isUserCustomization,
							userCustomizationContent: val?.customized?.userCustomizationContent
					  }
					: null
			})),
			consigneeInfo: orderObj?.consigneeInfo,
			// invoiceInfo: orderObj?.invoiceInfo,
			opptyInfo: orderObj?.opptyInfo,
			orderInfoCode: detail?.code,
			orderUpdateScene: isSave ? 3 : state?.isDraft ? 2 : 1,
			orderType: state?.orderType,
			productLine: detail?.productLine,
			customerArchivesId: detail?.customerArchivesId,
			placeOrderType: detail?.customerSource,
			equipmentDeliveryAddress: orderObj?.equipmentDeliveryAddress,
			pickupMerchantChannelOutletsId: pa.pickupMerchantChannelOutletsId,
			pickupMerchantName: pa.pickupMerchantName,
			pickupMerchantType: pa.pickupMerchantType,
			salesCompanyFollowUp: pa.salesCompanyFollowUp
		}

		// return
		try {
			let res: any = await orderEditPost(params)
			if (res.code === '00000') {
				setPageHandle({ btnLoading: false })

				if (res.data.success) {
					message.success('订单修改成功！')
					closePage()
					// setLoading(false)
				} else {
					if (!state) return
					failureModal({
						errInfo: res.data,
						arr,
						setModal_obj,
						state,
						dict,
						childRefs,
						closePage,
						submit,
						isSave
					})
				}
			}
		} catch (error: any) {
			setPageHandle({ btnLoading: false })
			if (error?.response?.data?.popupType == 1) return
			setModal_obj({
				title: '操作失败',
				open: true,
				closeButtonProps: { show: false },
				onOk: () => {
					setModal_obj({ open: false })
				},
				contTxt: {
					title: `${isSave ? '暂存' : '修改'}订单`,
					txt: error?.response?.data?.msg,
					warn: '操作失败，请检查！'
				}
			})
		}
	})
	// 配送类型变化，配送方式也要变化
	const formWatch = (index: number) => {
		return {
			send_type: (value: any) => {
				getSendWayBySendType(childRefs, index, value)
			},
			'goodsList[].commodityTotalQty': getSummary,
			address: (value: any) => {
				let arriveAddress = childRefs?.current?.[index]?.current?.getValueByPath('arriveAddress')
				childRefs?.current?.[index]?.current?.setValues({
					arriveAddress: arriveAddress?.detail
						? { ...arriveAddress }
						: { code: arriveAddress?.code, detail: value }
				})
			},
			'#': (value: any) => {
				console.log(value)
			}
		}
	}
	const getSummary = useCallback(() => {
		summRef?.current?.computeFn()
	}, [])

	const seatDom = () => {
		return <></>
	}
	const [rejectInfo, setRejectInfo] = useState('')
	// 打开驳回弹窗信息
	const getRejectInfo = useMemoizedFn(async () => {
		let res = await listOrderInfoTrajectory({ trajectoryContent: '已拒单', orderId: state?.id })

		if (!res?.data?.[0]?.nodeDescription) return
		setRejectInfo(res?.data?.[0]?.nodeDescription?.split('驳回原因：')?.[1])
		// setModal_obj({
		// 	title: '驳回原因描述',
		// 	open: true,
		// 	width: 500,
		// 	closeButtonProps: { show: false },
		// 	okButtonProps: { show: false },
		// 	contTxt: {
		// 		txt: res?.data?.[0]?.nodeDescription
		// 	}
		// })
	})
	const summRef = useRef<{ computeFn: () => void }>()
	const [form] = Form.useForm()
	const shoopingType = Form.useWatch(['shopping', 'pickupMerchantType'], form) || '1'
	// useEffect(() => {
	// 	console.log(shoopingType);

	// }, [shoopingType])
	// const [deliveryMerchant, setDeliveryMerchant] = useState(1)
	const shoopingTypeChange = useMemoizedFn(() => {
		form.setFieldsValue({
			shopping: { pickupMerchantName: void 0, pickupMerchantChannelOutletsId: void 0 }
		})
	})
	return (
		<div className={modules['order-create']}>
			<Spin spinning={pageHandle.pageLoading}>
				<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 208px)' }}>
					<div className={modules.orderType}>
						<span>{getOrderType(state?.orderType ?? 1)}</span>
					</div>
					<Form form={form}>
						{state && (
							<FormDatas
								columns={getBaseColumns(
									{ state },
									detail,
									shoopingType,
									saleOutletsOptions,
									shoopingTypeChange
								)}
								datas={baseData}
							/>
						)}
					</Form>

					{Boolean(pageHandle.tableData?.length) &&
						pageHandle.tableData?.map((item, index: number) => {
							// const { isDeliveryOnOrder: haveDelivery, deliveryConfig,isNeedPayForOrder } = item.linkInfo ?? {}
							const ref = createRef<FormInstance>()
							childRefs.current[index] = ref
							return (
								<div className={modules.productList} key={index}>
									<div className={modules.header}>
										订单{index + 1}：
										{dict?.order_product_line ? dict?.order_product_line[item?.productLine] : ''}
									</div>
									<div style={{ padding: '0 16px 16px' }}>
										<FormRender
											ref={ref}
											schema={getSchema({
												linkInfo: item.linkInfo,
												orderType: state?.orderType,
												chooseBtnShow: Boolean(
													!pageHandle.isFromConsult &&
														((state?.placeOrderType && !state?.contractId) ||
															(state?.id && !detail?.contractInfoId))
													// (state?.placeOrderType &&
													//     !state?.contractId &&
													//     !pageHandle.isFromConsult) ||
													//     (state?.id && !detail?.contractInfoId)
												),
												isFromConsult: pageHandle.isFromConsult,
												FormIndex: index,
												detail,
												state,
												dict,
												addressList: pageHandle.addressList,
												setAddressList: setPageHandle,
												addressOptions: pageHandle.addressOptions,
												tableList: item.commodityList
											})}
											widgets={{
												seatDom,
												deliveryDetails,
												selectOppty,
												commodityList,
												summaryShow,
												address
											}}
											onMount={getSummary}
											watch={formWatch(index)}
										></FormRender>
									</div>
								</div>
							)
						})}
				</ScrollBar>
				<SummaryTotal
					ref={summRef}
					childRefs={childRefs}
					pageHandle={pageHandle}
					submit={submit}
					closePage={closePage}
				></SummaryTotal>
				{/* 错误统一弹窗 */}
				<MyModal
					onCancel={() => {
						setModal_obj({ open: false })
					}}
					closable
					width={360}
					{...modal_obj}
				></MyModal>
				{detail?.orderStatus == 126 ? <RejectReasonBth rejectReason={rejectInfo} /> : <></>}
			</Spin>
		</div>
	)
}
