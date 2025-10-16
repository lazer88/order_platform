import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Col, Drawer, Dropdown, Form, message, Row, Space, Table } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import styles from './styles.module.scss'
import { dict, PRICE_TYPE_ENUM } from '../../../config'
import {
	adjustBasic,
	adjustPrice,
	editAdjustPrice,
	getBasicAdjustDetail,
	getPriceListCommodity,
	getPriceScope
} from '@/api/finance/price-list'
import dayjs from '@shared/deps/dayjs'
import TitleBar from '@/components/title-bar'
import { getAdjustCustomerColumns } from './config'
import ChooseCustomer from '../../../components/choose-customer'
import { CUSTOMER_ADJUST_ENUM, IConfirmModalData, IFailModalData } from '../../../interface'
import { ICustomerTable } from '../../../components/choose-customer/interface'
import SetPrice from '../../add/components/customer-scope/components/set-price'
import { PlusOutlined } from '@/assets/images/icons'
import CommodityFailModal from '../../../components/commodity-fail-modal'
import { ModalTypeEnum } from '../../../modal-type.enum'
import OperateModal from '../../../components/operate-modal'
import { IAdjustCustomerData, ISetPriceData } from './interface'

interface IProps {
	openDrawer: boolean
	onClose: () => void
	priceId: number
	updateData: () => void
	priceAdjustId?: number
}

const AdjustCustomer: FC<IProps> = (props: IProps) => {
	const { openDrawer, onClose, priceId, priceAdjustId, updateData } = props
	const [basicInfo, setBasicInfo] = useSetState<{
		name: string
		type: string
		status: number
		beginTime: string
		endTime: string
	}>({ name: '', type: '', status: 0, beginTime: '', endTime: '' })
	const [customerDrawer, setCustomerDrawer] = useSetState({ open: false, type: CUSTOMER_ADJUST_ENUM.ADD })
	const [form] = Form.useForm()
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const closeDrawer = useMemoizedFn(() => {
		form.resetFields()
		setSelectedRowKey([])
		onClose()
	})
	const [existCustomerIds, setExistCustomerIds] = useState([])
	const [commodityData, setCommodityData] = useState([])
	const [setPriceDrawer, setSetPriceDrawer] = useSetState<{
		open: boolean
		customerNameList: string[]
		priceConfigList: ISetPriceData[]
		ids: number[]
	}>({
		open: false,
		customerNameList: [],
		priceConfigList: [],
		ids: []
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
	const customerScopeWatch = Form.useWatch('customerScope', form)
	const [loading, setLoading] = useState(false)
	const priceConfigMap = useRef<Record<number, any>>({}) //  每个客户下配置的价格配置数据,单独存起来，不存在table里面
	useEffect(() => {
		if (openDrawer) {
			getCustomerData()
			getInfoDetails()
			getCommodity()
			if (priceAdjustId) getAdjustDetails(priceAdjustId)
		}
	}, [openDrawer])

	//  获取调整单详情
	const getAdjustDetails = useMemoizedFn((priceAdjustId: number) => {
		setLoading(true)
		getBasicAdjustDetail(priceAdjustId)
			.then(({ data }) => {
				const customerScope: any = []
				data.detailVOList.forEach((j: any) => {
					const { deletedCustomerInfo, modifyCustomerInfo, addCustomerInfo } = j
					if (j?.type === 6) {
						//  新增客户
						const config = addCustomerInfo?.priceConfigList.map((j: any) => {
							return {
								...j,
								key: `${j?.commodityId}+${j?.productionCodeId}`
							}
						})
						priceConfigMap.current = {
							...priceConfigMap.current,
							[addCustomerInfo?.channelOutletsId]: config
						}
						customerScope.push({
							channelOutletsId: addCustomerInfo?.channelOutletsId,
							name: addCustomerInfo?.channelOutletsName,
							coefficientStatus: addCustomerInfo?.coefficientStatus,
							directOrderStatus: addCustomerInfo?.directOrderStatus,
							priceVisibilityStatus: addCustomerInfo?.priceVisibilityStatus,
							type: j?.type
						})
					} else if (j?.type === 7) {
						//  删除客户
						customerScope.push({
							...deletedCustomerInfo,
							name: deletedCustomerInfo?.channelOutletsName,
							type: j?.type
						})
					} else if (j?.type === 12) {
						//  修改客户
						const config = modifyCustomerInfo?.priceConfigList.map((j: any) => {
							return {
								...j,
								key: `${j?.commodityId}+${j?.productionCodeId}`
							}
						})
						priceConfigMap.current = {
							...priceConfigMap.current,
							[modifyCustomerInfo?.channelOutletsId]: config
						}
						customerScope.push({
							id: modifyCustomerInfo?.id,
							channelOutletsId: modifyCustomerInfo?.channelOutletsId,
							name: modifyCustomerInfo?.channelOutletsName,
							coefficientStatus: modifyCustomerInfo?.coefficientStatus,
							directOrderStatus: modifyCustomerInfo?.directOrderStatus,
							priceVisibilityStatus: modifyCustomerInfo?.priceVisibilityStatus,
							type: j?.type
						})
					}
				})
				form.setFieldsValue({ customerScope: customerScope })
			})
			.finally(() => {
				setLoading(false)
			})
	})

	//  获取价格表信息
	const getInfoDetails = useMemoizedFn(() => {
		adjustBasic({ priceId, type: PRICE_TYPE_ENUM.BASIC }).then(({ data }) => {
			const { name, type, status, beginTime, endTime } = data ?? {}
			setBasicInfo({
				name,
				type,
				status,
				beginTime: dayjs(beginTime).format('YYYY-MM-DD'),
				endTime: dayjs(endTime).format('YYYY-MM-DD')
			})
		})
	})

	//  获取当前价格表的客户范围
	const getCustomerData = useMemoizedFn(() => {
		getPriceScope(priceId).then(({ data }) => {
			const existIds = data.map((i: { channelOutletsId: number }) => i.channelOutletsId)
			setExistCustomerIds(existIds)
		})
	})

	//  获取当前价格表的商品数据
	const getCommodity = useMemoizedFn(() => {
		getPriceListCommodity({ priceId }).then(({ data }) => {
			const handleData = data.map((i: { id: number; productionCodeId: number }) => {
				//  key唯一标识
				return { ...i, key: `${i.id}+${i.productionCodeId}`, commodityId: i.id }
			})
			setCommodityData(handleData)
		})
	})

	//  选择客户
	const onConfirmCustomer = useMemoizedFn((data: ICustomerTable[]) => {
		const currentData = form.getFieldValue('customerScope') ?? []
		data?.forEach(i => {
			if (i?.priceConfigList) {
				priceConfigMap.current = {
					...priceConfigMap.current,
					[i.channelOutletsId]: i.priceConfigList.map((j: any) => {
						return {
							...j,
							key: `${j?.commodityId}+${j?.productionCodeId}`
						}
					})
				}
			}
		})
		form.setFieldsValue({ customerScope: [...currentData, ...data] })
	})

	//  已选客户数据
	const selectedIds = useMemo(() => {
		const ids = customerScopeWatch?.map((i: { channelOutletsId: number }) => i.channelOutletsId) ?? []
		return ids
	}, [customerScopeWatch])

	//  确认设置价格
	const confirmSetPrice = useMemoizedFn((values: ISetPriceData[]) => {
		const _handleData = (data: IAdjustCustomerData[]) => {
			const newData = data?.map((i: IAdjustCustomerData) => {
				if (setPriceDrawer.ids.includes(i.channelOutletsId)) {
					const priceVisibilityStatus = values?.every(j => j.isPriceVisible === 1) ? 1 : 2
					const directOrderStatus = values?.every(j => j.directOrder === 1) ? 1 : 2
					const coefficientStatus = values?.every(j => Number(j.coefficient) === 1) ? 1 : 2
					priceConfigMap.current = {
						...priceConfigMap.current,
						[i.channelOutletsId]: values
					}
					return {
						...i,
						priceVisibilityStatus,
						directOrderStatus,
						coefficientStatus
					}
				} else {
					return i
				}
			})
			return newData
		}
		const newFormData = _handleData(form.getFieldValue('customerScope') ?? [])
		form.setFieldsValue({ customerScope: newFormData })
		setSetPriceDrawer({ open: false, ids: [] })
	})

	//  打开设置价格弹窗
	const openSetPriceDrawer = useMemoizedFn(async (record: IAdjustCustomerData) => {
		const { name, channelOutletsId } = record
		//  如果有priceConfigList说明已经设置过了，则回显已设置数据
		//  没有priceConfigList，修改客户价格则回显当前价格表的设置数据，新增客户则回显当前价格表商品数据
		const priceConfigList = priceConfigMap.current?.[channelOutletsId]
		const list = priceConfigList ?? commodityData
		setSetPriceDrawer({
			open: true,
			customerNameList: [name],
			priceConfigList: list,
			ids: [channelOutletsId]
		})
	})

	const handleDropdown = useMemoizedFn((key: CUSTOMER_ADJUST_ENUM) => {
		setCustomerDrawer({ open: true, type: key })
	})

	//  打开批量设置弹窗
	const openBatchSet = useMemoizedFn(() => {
		if (selectedRowKey.length === 0) return message.error('请选择客户')
		let customerNameList: string[] = []
		let ids: number[] = []
		form.getFieldValue('customerScope').forEach((i: IAdjustCustomerData) => {
			if (selectedRowKey.includes(i.channelOutletsId)) {
				customerNameList.push(i.name)
				ids.push(i.channelOutletsId)
			}
		})
		setSetPriceDrawer({
			open: true,
			customerNameList: customerNameList,
			priceConfigList: commodityData, //  批量设置均回显当前价格表的商品数据
			ids: ids
		})
	})

	//  提交
	const onOk = () => {
		const customerScope = form.getFieldValue('customerScope') ?? []
		form.validateFields().then(async () => {
			const detailDTOList =
				customerScope?.map((i: IAdjustCustomerData) => {
					const {
						name,
						id,
						type,
						channelOutletsId,
						priceVisibilityStatus,
						directOrderStatus,
						coefficientStatus
					} = i
					const priceConfigList = priceConfigMap.current?.[channelOutletsId]
					const handlePriceConfigList = priceConfigList?.map((j: ISetPriceData) => {
						const {
							category,
							categoryId,
							coefficient,
							code,
							directOrder,
							isPriceVisible,
							relationId,
							productionCode,
							commodityId,
							model,
							productionCodeId
						} = j
						return {
							categoryId,
							category,
							coefficient,
							code,
							commodityId,
							model,
							directOrder,
							...(type === 12 ? { id: j?.id } : { id: null }), //  修改客户才要传
							isPriceVisible,
							productionCode,
							productionCodeId,
							relationId
						}
					})
					return {
						...([7, 12].includes(type) ? { relationId: id } : { relationId: null }), //  修改,删除客户要传relationId
						type: type,
						businessId: channelOutletsId,
						customerAdjustDTO: [6, 12].includes(type)
							? {
									//  新增，修改客户
									channelOutletsId: channelOutletsId,
									channelOutletsName: name,
									priceVisibilityStatus,
									directOrderStatus,
									coefficientStatus,
									...(type === 12 ? { id } : { id: null }), //  修改客户要传id（应用范围id）
									priceConfigAdjustList: handlePriceConfigList
							  }
							: {
									//  删除客户
									id: null,
									channelOutletsId: channelOutletsId,
									channelOutletsName: name,
									priceConfigAdjustList: null
							  }
					}
				}) ?? []
			const params = {
				detailDTOList,
				priceId,
				type: PRICE_TYPE_ENUM.BASIC,
				...(priceAdjustId ? { priceAdjustId } : {})
			}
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

	return (
		<Drawer
			open={openDrawer}
			title={<span style={{ fontWeight: 600 }}>调整-客户范围</span>}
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
				<TitleBar label="客户范围" />
				<div style={{ marginBottom: 16 }}>适用客户：{dict.commodity_price_customer_scope_config[2]}</div>
				<div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
					<Space>
						<Dropdown
							menu={{
								items: [
									{ label: '新增客户', key: CUSTOMER_ADJUST_ENUM.ADD },
									{ label: '修改客户价格', key: CUSTOMER_ADJUST_ENUM.EDIT },
									{ label: '删除客户', key: CUSTOMER_ADJUST_ENUM.DELETE }
								],
								onClick: v => handleDropdown(v.key as CUSTOMER_ADJUST_ENUM)
							}}
						>
							<Button type="primary">
								<PlusOutlined />
								添加调整
							</Button>
						</Dropdown>
						<Button type="primary" onClick={openBatchSet}>
							批量设置价格
						</Button>
					</Space>
					{selectedRowKey.length > 0 && <span>已选择{selectedRowKey.length}项</span>}
				</div>
				<Form.List
					name="customerScope"
					rules={[
						{
							async validator(_, value) {
								if (!value?.length) {
									return Promise.reject(new Error('请选择客户信息'))
								}
							}
						}
					]}
				>
					{(fields, { add, remove }, { errors }) => {
						const value = form.getFieldValue('customerScope') ?? []
						const _removerData = (index: number | number[], id: number) => {
							if (selectedRowKey.includes(id)) {
								const newSelectedRowKey = selectedRowKey.filter(i => i !== id)
								setSelectedRowKey(newSelectedRowKey)
							}
							remove(index)
						}
						return (
							<>
								<Table
									dataSource={value}
									columns={getAdjustCustomerColumns(_removerData, openSetPriceDrawer)}
									pagination={false}
									rowKey="channelOutletsId"
									scroll={{ x: 1100, y: 400 }}
									virtual={value?.length > 100 ? true : false}
									loading={loading}
									rowSelection={{
										selectedRowKeys: selectedRowKey,
										onChange: (selectedRowKeys: React.Key[]) => {
											setSelectedRowKey(selectedRowKeys)
										},
										getCheckboxProps: (record: IAdjustCustomerData) => ({
											disabled: record.type === 7
										}),
										columnWidth: 60
									}}
								></Table>
								<Form.ErrorList errors={[<span style={{ color: 'red' }}>{errors}</span>]} />
							</>
						)
					}}
				</Form.List>
			</Form>
			<ChooseCustomer
				open={customerDrawer.open}
				type={customerDrawer.type}
				selectedIds={selectedIds}
				existCustomerIds={existCustomerIds}
				onClose={() => setCustomerDrawer({ open: false })}
				onConfirm={onConfirmCustomer}
				id={priceId}
			/>
			<SetPrice
				open={setPriceDrawer.open}
				onClose={() => setSetPriceDrawer({ open: false, ids: [] })}
				customerNameList={setPriceDrawer.customerNameList}
				priceConfigList={setPriceDrawer.priceConfigList}
				confirm={confirmSetPrice}
			/>
			<CommodityFailModal {...failModalData} onCancel={() => setFailModalData({ visible: false })} />
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				updateData={updateData}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
		</Drawer>
	)
}

export default AdjustCustomer
