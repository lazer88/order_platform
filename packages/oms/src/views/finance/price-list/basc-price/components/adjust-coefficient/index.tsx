import ComDrawer from '@/components/drawer'
import { Button, Col, DatePicker, Form, message, Row, Space, Table, Typography } from '@shared/deps/antd'
import styles from './styles.module.scss'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { dict, PRICE_TYPE_ENUM } from '../../../config'
import { useEffect, useState } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import {
	adjustBasic,
	adjustPrice,
	editAdjustPrice,
	getBasicAdjustDetail,
	getCommodityPriceRegionPriceCoeff,
	getPriceAdjustDetail
} from '@/api/finance/price-list'
import { PlusOutlined } from '@/assets/images/icons'
import { ModalTypeEnum } from '../../../modal-type.enum'
import OperateModal from '../../../components/operate-modal'
import { IConfirmModalData, IFailModalData } from '../../../interface'
import CommodityFailModal from '../../../components/commodity-fail-modal'
import ViewPriceDetail from '../../view/components/price-coefficient/components/view-price-detail'
import { IPriceCoefficient } from './interface'
import { getPriceCoefficientColumns } from '../../add/components/set-price-coefficient/config'
interface IProps {
	openDrawer: boolean
	onClose: () => void
	id: number
	updateData: () => void
	priceAdjustId?: number
}

const Index: React.FC<IProps> = (props: IProps) => {
	const { openDrawer, onClose, id, updateData, priceAdjustId } = props
	const [form] = Form.useForm()
	const [basicInfo, setBasicInfo] = useSetState<{
		name: string
		type: string
		status: number
		beginTime: string
		endTime: string
	}>({ name: '', type: '', status: 0, beginTime: '', endTime: '' })
	const [selectedRowCoefficientKeys, setSelectedRowCoefficientKeys] = useState<React.Key[]>([])
	const [loading, setLoading] = useState(false)

	const closeDrawer = useMemoizedFn(() => {
		form.resetFields()
		onClose()
	})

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

	const [viewPriceModal, setViewPriceModal] = useSetState({ priceId: 0, open: false, coefficient: 0 })

	const onOk = useMemoizedFn(() => {
		form.validateFields().then(({ regionPriceCoeffList }) => {
			const regionPriceCoeffAdjustList = regionPriceCoeffList.map(
				(i: { regionCodeList: number[]; coefficient: number }) => {
					return { regionCodeList: i.regionCodeList, coefficient: i.coefficient }
				}
			)
			if (priceAdjustId) {
				const params = {
					detailDTOList: [
						{
							regionPriceCoeffAdjustList,
							type: 9
						}
					],
					priceAdjustId: priceAdjustId,
					priceId: id,
					type: PRICE_TYPE_ENUM.BASIC
				}
				setLoading(true)
				editAdjustPrice(params)
					.then(({ data }) => {
						if (data.result) {
							message.success('调整成功')
							updateData()
							closeDrawer()
						} else {
							setFailModalData({
								visible: true,
								tipTitle: '提交价格单',
								tipContext: data.failMsg,
								warnMsg: '操作失败，请检查！',
								failList: data.commodityFailList,
								type: 'commodity'
							})
						}
					})
					.catch(err => {
						if (err.response?.data?.popupType == 2) {
							setModalData({
								failData: { type: '调整', context: err.response.data.msg },
								visible: true,
								operateType: ModalTypeEnum.OPERATE_FAIL
							})
						}
					})
					.finally(() => {
						setLoading(false)
					})
			} else {
				const params = {
					priceId: id,
					type: PRICE_TYPE_ENUM.BASIC,
					detailDTOList: [
						{
							regionPriceCoeffAdjustList,
							type: 9
						}
					]
				}
				setLoading(true)
				adjustPrice(params)
					.then(({ data }) => {
						if (data.result) {
							message.success('调整成功')
							updateData()
							closeDrawer()
						} else {
							setFailModalData({
								visible: true,
								tipTitle: '提交价格单',
								tipContext: data.failMsg,
								warnMsg: '操作失败，请检查！',
								failList: data.commodityFailList,
								type: 'commodity'
							})
						}
					})
					.catch(err => {
						if (err.response?.data?.popupType == 2) {
							setModalData({
								failData: { type: '调整', context: err.response.data.msg },
								visible: true,
								operateType: ModalTypeEnum.OPERATE_FAIL
							})
						}
					})
					.finally(() => {
						setLoading(false)
					})
			}
		})
	})

	useEffect(() => {
		if (openDrawer) {
			getInfoDetails()
			if (priceAdjustId) {
				getAdjustDetails(priceAdjustId)
			} else {
				getPriceCoefficient()
			}
		}
	}, [openDrawer])

	//  获取当前价格表的收货地价格系数
	const getPriceCoefficient = useMemoizedFn(() => {
		setLoading(true)
		getCommodityPriceRegionPriceCoeff({ priceId: id })
			.then(({ data }) => {
				const echoData = data.map((i: IPriceCoefficient) => {
					return { ...i, key: Math.random() }
				})
				form.setFieldsValue({ regionPriceCoeffList: echoData })
			})
			.finally(() => {
				setLoading(false)
			})
	})

	//  获取价格表信息
	const getInfoDetails = useMemoizedFn(() => {
		adjustBasic({ priceId: id, type: PRICE_TYPE_ENUM.BASIC }).then((res: any) => {
			setBasicInfo({
				name: res.data.name,
				type: res.data.type,
				status: res.data.status,
				beginTime: dayjs(res.data.beginTime).format('YYYY-MM-DD'),
				endTime: dayjs(res.data.endTime).format('YYYY-MM-DD')
			})
		})
	})

	//  获取调整单详情
	const getAdjustDetails = useMemoizedFn((priceAdjustId: number) => {
		setLoading(true)
		getBasicAdjustDetail(priceAdjustId)
			.then(({ data }) => {
				const afterModifyRegionPriceCoeffList = data?.detailVOList?.[0]?.afterModifyRegionPriceCoeffList
				const echoData = afterModifyRegionPriceCoeffList.map((i: IPriceCoefficient) => {
					return { ...i, key: Math.random() }
				})
				form.setFieldsValue({ regionPriceCoeffList: echoData })
			})
			.finally(() => {
				setLoading(false)
			})
	})

	//  查看价格
	const viewCoefficient = useMemoizedFn((index: number) => {
		const currentCoefficient = form.getFieldValue('regionPriceCoeffList')[index]?.coefficient
		setViewPriceModal({ open: true, priceId: id, coefficient: currentCoefficient })
	})

	return (
		<ComDrawer
			open={openDrawer}
			title={<span style={{ fontWeight: 600 }}>调整-收货地价格系数</span>}
			onClose={() => closeDrawer()}
			width={1000}
			footer={
				<Space style={{ display: 'flex', justifyContent: 'end' }}>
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
					</Row>
				</div>
				<Form.List name="regionPriceCoeffList">
					{(fields, { add, remove }) => {
						const value = form.getFieldValue('regionPriceCoeffList') ?? []
						return (
							<>
								<div style={{ display: 'flex', justifyContent: 'space-between' }}>
									<Space style={{ marginBottom: '16px' }}>
										<Button type="primary" onClick={() => add({ key: Math.random() })}>
											<PlusOutlined />
											添加地区
										</Button>
										{selectedRowCoefficientKeys.length > 0 && (
											<Button
												type="primary"
												danger
												ghost
												onClick={() => {
													let removeArr: number[] = []
													value.forEach((i: { key: number }, index: number) => {
														if (selectedRowCoefficientKeys.includes(i.key)) {
															removeArr.push(index)
														}
													})
													setModalData({
														num: selectedRowCoefficientKeys.length,
														visible: true,
														operateType: ModalTypeEnum.BATCH_DEL,
														onConfirm: () => {
															remove(removeArr)
															setSelectedRowCoefficientKeys([])
															setModalData({ visible: false })
														}
													})
												}}
											>
												批量删除
											</Button>
										)}
									</Space>
									{selectedRowCoefficientKeys.length > 0 && (
										<span>已选择{selectedRowCoefficientKeys.length}项</span>
									)}
								</div>
								<Table
									columns={getPriceCoefficientColumns(remove, viewCoefficient)}
									dataSource={value}
									pagination={false}
									loading={loading}
									rowKey={record => record.key}
									rowSelection={{
										selectedRowKeys: selectedRowCoefficientKeys,
										onChange: (selectedRowKeys: React.Key[]) => {
											setSelectedRowCoefficientKeys(selectedRowKeys)
										}
									}}
								/>
							</>
						)
					}}
				</Form.List>
			</Form>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
			<CommodityFailModal {...failModalData} onCancel={() => setFailModalData({ visible: false })} />
			<ViewPriceDetail {...viewPriceModal} onClose={() => setViewPriceModal({ open: false })} />
		</ComDrawer>
	)
}

export default Index
