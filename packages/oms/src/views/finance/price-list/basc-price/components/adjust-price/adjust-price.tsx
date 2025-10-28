import ComDrawer from '@/components/drawer'
import React, { useEffect, useMemo, useState } from '@shared/deps/react'
import { Form, Table, Space, Typography, Button, DatePicker, message, Row, Col, Dropdown } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import {
	adjustBasic,
	adjustPrice,
	editAdjustPrice,
	getBasicAdjustDetail,
	getPriceAdjustDetail
} from '@/api/finance/price-list'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { PRICE_TYPE_ENUM } from '../../../config'
import CommodityFailModal from '../../../components/commodity-fail-modal'
import OperateModal from '../../../components/operate-modal'
import { ModalTypeEnum } from '../../../modal-type.enum'
import { IConfirmModalData, IFailModalData } from '../../../interface'
import { IBasicAdjustTableItem, IBasicCommodityItem } from '../../interface'
import styles from './styles.module.scss'
import CommodityPrice from './components/commodity-price'
import CustomerScope from './components/customer-scope'
import { ICustomerData, ISetPriceData } from '../../add/components/customer-scope/interface'

interface Props {
	openDrawer: boolean
	onClose: Function
	id: number
	dict: Record<string, any>
	updateData: Function
	priceAdjustId?: number
	businessClassification: number
	productLineValue: number
}
const AdjustPrice = (props: Props) => {
	const { openDrawer, onClose, id, dict, updateData, priceAdjustId, productLineValue, businessClassification } = props
	const [form] = Form.useForm()
	const [adjustEndTime, setAdjustEndTime] = useState<boolean>(false)
	const [basicInfo, setBasicInfo] = useSetState<{
		name: string
		type: string
		status: number
		beginTime: string
		endTime: string
	}>({ name: '', type: '', status: 0, beginTime: '', endTime: '' })
	const [failModalData, setFailModalData] = useSetState<IFailModalData>({
		visible: false,
		title: '',
		tipTitle: '',
		warnMsg: '',
		tipContext: '',
		failList: [],
		type: 'commodity'
	})
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const [loading, setLoading] = useState(false)

	//  提交
	const onOk = () => {
		const commodityAdjustData = form.getFieldValue('commodityAdjust') ?? []
		const customerScope = form.getFieldValue('customerScope') ?? []
		const existAddCommodity = commodityAdjustData?.some((i: IBasicAdjustTableItem) => i.type === 10)

		const customerAdjustList = customerScope.map((i: ICustomerData) => {
			const { channelOutletsId, channelOutletsName, priceConfigList, id } = i
			const priceVisibilityStatus = priceConfigList?.every(j => j.isPriceVisible === 1) ? 1 : 2
			const directOrderStatus = priceConfigList?.every(j => j.directOrder === 1) ? 1 : 2
			const coefficientStatus = priceConfigList?.every(j => Number(j.coefficient) === 1) ? 1 : 2
			const handlePriceConfigList = priceConfigList?.map((j: ISetPriceData) => {
				const {
					category,
					code,
					model,
					categoryId,
					coefficient,
					commodityId,
					isPriceVisible,
					productionCode,
					productionCodeId,
					directOrder
				} = j
				return {
					category,
					code,
					model,
					categoryId,
					coefficient,
					commodityId,
					directOrder,
					isPriceVisible,
					productionCode,
					productionCodeId
				}
			})
			return {
				channelOutletsId,
				channelOutletsName,
				priceVisibilityStatus,
				directOrderStatus,
				coefficientStatus,
				id,
				priceConfigAdjustList: handlePriceConfigList
			}
		})
		form.validateFields().then(async ({ endTime, commodityAdjust }) => {
			if ((commodityAdjustData?.length === 0 || !commodityAdjustData) && !endTime)
				return message.error('调整明细不能为空')
			if (
				commodityAdjust?.length > 0 &&
				!commodityAdjust?.every((i: IBasicAdjustTableItem) =>
					businessClassification === 2 ? i.price && i?.purchasePrice : i.price
				)
			) {
				message.error('请检查价格是否均已填写')
			}
			const detailDTOList =
				commodityAdjust?.map((i: IBasicAdjustTableItem) => {
					return {
						relationId: i?.relationId,
						type: i?.type,
						businessId: i?.commodityId,
						...(i?.type === 2
							? {}
							: {
									commodityAdjust: {
										commodityId: i.commodityId,
										productionCodeId: i.productionCodeId,
										productionCode: i.productionCode,
										model: i.model,
										code: i.code,
										price: Number(i.price).toFixed(2),
										purchasePrice:businessClassification === 2 ? Number(i.purchasePrice).toFixed(2) : void 0,
										pricingCode: i.pricingCode,
									}
							  })
					}
				}) ?? []
			if (endTime) {
				//  如果选择调整结束时间
				detailDTOList.push({
					afterValue: endTime.format('YYYY-MM-DD'),
					beforeValue: basicInfo.endTime,
					type: 3
				})
			}
			const params = {
				detailDTOList,
				priceId: id,
				type: PRICE_TYPE_ENUM.BASIC,
				...(existAddCommodity ? { customerAdjustList } : {}),
				...(priceAdjustId ? { priceAdjustId } : {})
			}
			// console.log(params)
			// return
			setLoading(true)
			try {
				const result = await (priceAdjustId ? editAdjustPrice(params) : adjustPrice(params))
				const { data } = result
				if (data.result) {
					message.success('调整成功')
					updateData()
					closeDrawer()
				} else {
					const applicationScopeFailList = data?.applicationScopeFailList?.map((i: any, index: number) => {
						return { ...i, key: index }
					})
					const failList = data.commodityFailList || applicationScopeFailList
					setFailModalData({
						visible: true,
						tipTitle: '提交调整单',
						tipContext: data.failMsg,
						warnMsg: '操作失败，请检查！',
						failList: failList,
						type: data.commodityFailList && data.commodityFailList.length > 0 ? 'commodity' : 'customer'
					})
				}
			} catch (err: any) {
				if (err.response?.data?.popupType == 2) {
					setModalData({
						failData: { type: '调整', context: err.response.data.msg },
						visible: true,
						operateType: ModalTypeEnum.OPERATE_FAIL
					})
				}
			} finally {
				setLoading(false)
			}
		})
	}

	useEffect(() => {
		if (openDrawer) {
			getInfoDetails()
			setAdjustEndTime(false)
			// getPriceListExistCommodity()
			if (priceAdjustId) {
				getAdjustDetails(priceAdjustId)
			}
		}
	}, [openDrawer])

	//  获取调整单详情
	const getAdjustDetails = (priceAdjustId: number) => {
		setLoading(true)
		getBasicAdjustDetail(priceAdjustId)
			.then(({ data }) => {
				const commodityData: any = []
				data.detailVOList.forEach((j: any) => {
					const { afterModifyCommodityInfo, deletedCommodityInfo, addCommodityInfo, afterEndTime } = j
					if (j?.type === 3) {
						//  调整时间
						form.setFieldsValue({ endTime: dayjs(afterEndTime) })
						setAdjustEndTime(true)
					} else if (j?.type === 11) {
						//  修改商品
						commodityData.push({
							...afterModifyCommodityInfo,
							type: j?.type,
							relationId: j?.relationId,
							key: `${afterModifyCommodityInfo?.commodityId}+${afterModifyCommodityInfo?.productionCodeId}`
						})
					} else if (j?.type === 2) {
						//  删除商品
						commodityData.push({
							...deletedCommodityInfo,
							type: j?.type,
							relationId: j?.relationId,
							key: `${deletedCommodityInfo?.commodityId}+${deletedCommodityInfo?.productionCodeId}`
						})
					} else if (j?.type === 10) {
						//  新增商品
						commodityData.push({
							...addCommodityInfo,
							type: j?.type,
							key: `${addCommodityInfo?.commodityId}+${addCommodityInfo?.productionCodeId}`
						})
					}
				})
				if (data?.customerInfoList?.length > 0) {
					const handleData = data?.customerInfoList.map(
						(i: {
							priceConfigList: {
								commodityId: number
								productionCodeId: number
							}[]
						}) => {
							const config = i.priceConfigList.map(j => {
								return {
									...j,
									key: `${j?.commodityId}+${j?.productionCodeId}`
								}
							})
							return { ...i, priceConfigList: config }
						}
					)
					form.setFieldsValue({ customerScope: handleData })
				}
				form.setFieldsValue({ commodityAdjust: commodityData })
			})
			.finally(() => {
				setLoading(false)
			})
	}

	//  获取价格表信息
	const getInfoDetails = () => {
		adjustBasic({ priceId: id, type: PRICE_TYPE_ENUM.BASIC }).then((res: any) => {
			setBasicInfo({
				name: res.data.name,
				type: res.data.type,
				status: res.data.status,
				beginTime: dayjs(res.data.beginTime).format('YYYY-MM-DD'),
				endTime: dayjs(res.data.endTime).format('YYYY-MM-DD')
			})
		})
	}

	const closeDrawer = useMemoizedFn(() => {
		form.resetFields()
		onClose()
	})

	return (
		<>
			<ComDrawer
				open={openDrawer}
				title={<span style={{ fontWeight: 600 }}>调整-商品价格</span>}
				onClose={() => closeDrawer()}
				width={1000}
				footer={
					<Space size={16} style={{ display: 'flex', justifyContent: 'end' }}>
						<Button type="primary" ghost onClick={() => closeDrawer()}>
							取消
						</Button>
						<Button type="primary" onClick={() => onOk()} loading={loading}>
							确定
						</Button>
					</Space>
				}
				onOk={onOk}
			>
				<Form form={form}>
					<div className={styles.adjust_info}>
						<Row>
							<Col span={24} className={styles.col}>
								<span className={styles.label}>价格表名称:</span>
								<span>{basicInfo.name}</span>
							</Col>
							<Col span={24} className={styles.col}>
								<span className={styles.label}>价格表类型:</span>
								<span>{dict.commodity_price_type[basicInfo.type]}</span>
							</Col>
							<Col span={24} className={styles.col}>
								<span className={styles.label}>状态:</span>
								<span>{dict.commodity_price_status[basicInfo.status]}</span>
							</Col>
							<Col span={8} className={styles.col}>
								<span className={styles.label}>开始时间:</span>
								<span>{basicInfo.beginTime}</span>
							</Col>
							<Col span={8} className={styles.col}>
								<span className={styles.label}>结束时间:</span>
								<span>{basicInfo.endTime}</span>
							</Col>
							<Col span={8} className={styles.col} style={{ top: adjustEndTime ? '-5px' : '0' }}>
								{adjustEndTime ? (
									<div style={{ display: 'flex', alignItems: 'baseline' }}>
										<Form.Item
											label="调整结束时间"
											name="endTime"
											rules={[
												{ required: true },
												{
													validator: async (rule, value) => {
														if (
															value &&
															basicInfo.beginTime &&
															value
																.startOf('days')
																.diff(dayjs(basicInfo.beginTime), 'days') < 0
														) {
															throw new Error('结束时间需大于等于开始时间')
														}
													}
												},
												{
													validator: async (rule, value) => {
														if (
															value &&
															basicInfo.endTime &&
															value.isSame(dayjs(basicInfo.endTime, 'YYYY-MM-DD'), 'day')
														) {
															throw new Error('不能等于调整前的值')
														}
													}
												}
											]}
										>
											<DatePicker
												disabledDate={(current: any) => {
													return current && current < dayjs().subtract(1, 'days')
												}}
											/>
										</Form.Item>
										<Typography.Link
											style={{ marginLeft: '5px' }}
											onClick={() => {
												setAdjustEndTime(false)
											}}
										>
											删除
										</Typography.Link>
									</div>
								) : (
									<Typography.Link
										style={{ cursor: 'pointer' }}
										onClick={() => {
											setAdjustEndTime(true)
										}}
									>
										调整结束时间
									</Typography.Link>
								)}
							</Col>
						</Row>
					</div>
					<CustomerScope openDrawer={openDrawer} priceId={id} />
					<CommodityPrice
						businessClassification={businessClassification}
						loading={loading}
						id={id}
						productLineValue={productLineValue}
						openDrawer={openDrawer}
					/>
				</Form>
			</ComDrawer>
			<CommodityFailModal {...failModalData} onCancel={() => setFailModalData({ visible: false })} />
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				updateData={updateData}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
		</>
	)
}

export default AdjustPrice
