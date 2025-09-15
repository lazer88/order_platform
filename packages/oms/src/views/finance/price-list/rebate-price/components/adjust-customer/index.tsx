import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Alert, Button, Col, Dropdown, Form, message, Row, Space, Table } from '@shared/deps/antd'
import Drawer from '@/components/drawer'
import { FC, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import styles from './styles.module.scss'
import { dict, PRICE_TYPE_ENUM, STATUS_COLOR } from '../../../config'
import {
	adjustBasic,
	adjustPrice,
	editAdjustPrice,
	getBasicAdjustDetail,
	getPriceAdjustDetailForRebatePrice,
	getPriceDetails,
	getPriceListCommodity,
	getPriceScope,
	getRelationList
} from '@/api/finance/price-list'
import dayjs from '@shared/deps/dayjs'
import TitleBar from '@/components/title-bar'
import { getAdjustCustomerColumns, getColumns } from './config'
import ChooseCustomer from '../../../components/choose-customer'
import { CUSTOMER_ADJUST_ENUM, IConfirmModalData, IFailModalData } from '../../../interface'
import { ICustomerTable } from '../../../components/choose-customer/interface'
import { PlusOutlined } from '@/assets/images/icons'
import CommodityFailModal from '../../../components/commodity-fail-modal'
import { ModalTypeEnum } from '../../../modal-type.enum'
import OperateModal from '../../../components/operate-modal'
import { IAdjustCustomerData, ISetPriceData } from './interface'
import warningIcon from '@/assets/images/icons/warning.png'
import { ExclamationCircleTwoTone } from '@ant-design/icons'

interface IProps {
	openDrawer: boolean
	onClose: () => void
	priceId: number
	updateData: () => void
	priceAdjustId?: number
}

const AdjustCustomer: FC<IProps> = (props: IProps) => {
	const { openDrawer, onClose, priceId, priceAdjustId, updateData } = props
	const [rebateInfo, setRebateInfo] = useSetState<{
		name: string
		type: string
		status: number
		beginTime: string
		endTime: string
		customerScopeConfig: number
		numConfig: number
	}>({ name: '', type: '', status: 0, beginTime: '', endTime: '', customerScopeConfig: 0, numConfig: 0 })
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

	const [tableData, setTableData] = useSetState<{ data: []; loading: boolean; total: number, page: number, size: number }>({
		data: [],
		loading: false,
		total: 0,
		page: 1,
		size: 10
	})
	useEffect(() => {
		if (openDrawer) {
			getCustomerData()
			getInfoDetails()
			getCommodity()
			if (priceAdjustId) getAdjustDetails(priceAdjustId)
			getListData()
		}
	}, [openDrawer])

	//  获取调整单详情
	const getAdjustDetails = useMemoizedFn((priceAdjustId: number) => {
		setLoading(true)
		getPriceAdjustDetailForRebatePrice(priceAdjustId)
			.then(({ data }) => {
				const customerScope: any = []
				data.detailVOList.forEach((j: any) => {
					const { deletedCustomerInfo, modifyCustomerInfo, addCustomerInfo } = j
					if (j?.type === 6) {
						//  新增客户
						const config = addCustomerInfo?.priceConfigList?.map((j: any) => {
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
						const config = modifyCustomerInfo?.priceConfigList?.map((j: any) => {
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
		adjustBasic({ priceId, type: PRICE_TYPE_ENUM.REDATE }).then(({ data }) => {
			const { name, type, status, beginTime, endTime, customerScopeConfig, numConfig } = data ?? {}
			setRebateInfo({
				name,
				type,
				status,
				beginTime: dayjs(beginTime).format('YYYY-MM-DD'),
				endTime: dayjs(endTime).format('YYYY-MM-DD'),
				customerScopeConfig: Number(customerScopeConfig) || 0,
				numConfig: Number(numConfig) || 0
			})
		})
	})

	//  详情页面调用接口分页
	const getListData = useMemoizedFn((values?: { page: number, size: number }) => {
		if (priceId) {
			const params = {
				...values,
				priceId: priceId,
				type: 4
			}
			getRelationList(params).then(({ code, data }) => {
				const { records, total, current = 1, size = 10 } = data ?? {}
				setTableData({
					data: records,
					total,
					page: current,
					size
				})
			})
		}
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


	const handleDropdown = useMemoizedFn((key: CUSTOMER_ADJUST_ENUM) => {
		setCustomerDrawer({ open: true, type: key })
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
						// customerAdjustDTO: [6, 12].includes(type)
						// 	? {
						// 		//  新增，修改客户
						// 		channelOutletsId: channelOutletsId,
						// 		channelOutletsName: name,
						// 		priceVisibilityStatus,
						// 		directOrderStatus,
						// 		coefficientStatus,
						// 		...(type === 12 ? { id } : { id: null }), //  修改客户要传id（应用范围id）
						// 		priceConfigAdjustList: handlePriceConfigList
						// 	}
						// 	: {
						// 		//  删除客户
						// 		id: null,
						// 		channelOutletsId: channelOutletsId,
						// 		channelOutletsName: name,
						// 		priceConfigAdjustList: null
						// 	}
					}
				}) ?? []
			const params = {
				detailDTOList,
				priceId,
				type: PRICE_TYPE_ENUM.REDATE,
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
					<Button
						type="primary"
						onClick={() => {
							if (rebateInfo.customerScopeConfig === 1) {
								closeDrawer()
							} else {
								onOk()
							}
						}}
						loading={loading}
					>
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
							<span>{rebateInfo.name}</span>
						</Col>
						<Col span={24} className={styles.col}>
							<span className={styles.label}>价格表类型:</span>
							<span>{dict.commodity_price_type[rebateInfo.type]}</span>
						</Col>
						<Col span={24} className={styles.col}>
							<span className={styles.label}>状态:</span>
							<span style={{ color: STATUS_COLOR[rebateInfo.status] }}>{dict.commodity_price_status[rebateInfo.status]}</span>
						</Col>
						<Col span={8} className={styles.col}>
							<span className={styles.label}>开始时间:</span>
							<span>{rebateInfo.beginTime}</span>
						</Col>
						<Col span={8} className={styles.col}>
							<span className={styles.label}>结束时间:</span>
							<span>{rebateInfo.endTime}</span>
						</Col>
					</Row>
				</div>
				<TitleBar label="客户范围" />
				{rebateInfo.customerScopeConfig === 2 && (
					<Alert
						type="error"
						showIcon
						icon={<img src={warningIcon} style={{ marginRight: '5px' }} height={14} width={14} />}
						message="【新增客户】将生效该价格表设置的【商品价格】"
						style={{ marginBottom: '16px' }}
					/>
				)}
				<div style={{ marginBottom: 16 }}>
					<span style={{ marginRight: 16 }}>
						适用客户：{dict.commodity_price_customer_scope_config[rebateInfo.customerScopeConfig]}
					</span>
					{rebateInfo.customerScopeConfig === 1 && (
						<>
							<ExclamationCircleTwoTone twoToneColor="#FF5F67" style={{ marginRight: 4 }} />
							<span style={{ color: '#F03C3C' }}>不支持调整客户</span>
						</>
					)}
				</div>
				{rebateInfo.customerScopeConfig === 2 && (
					<>
						<div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
							<Space>
								<Dropdown
									menu={{
										items: [
											{ label: '新增客户', key: CUSTOMER_ADJUST_ENUM.ADD },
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
							</Space>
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
											columns={getAdjustCustomerColumns(_removerData)}
											pagination={false}
											rowKey="channelOutletsId"
											scroll={{ x: 1100 }}
											loading={loading}
											// rowSelection={{
											// 	selectedRowKeys: selectedRowKey,
											// 	onChange: (selectedRowKeys: React.Key[]) => {
											// 		setSelectedRowKey(selectedRowKeys)
											// 	},
											// 	getCheckboxProps: (record: IAdjustCustomerData) => ({
											// 		disabled: record.type === 7
											// 	})
											// }}
										></Table>
										<Form.ErrorList errors={[<span style={{ color: 'red' }}>{errors}</span>]} />
									</>
								)
							}}
						</Form.List>
					</>)}
			</Form>
			<TitleBar style={{ marginTop: 16 }} label="商品价格" />
			<div style={{ margin: '16px 0px ' }}>
				<span style={{ marginRight: 16 }}>
					返利数量：<span style={{}}>{dict.commodity_price_num_config[rebateInfo.numConfig]}</span>
				</span>
			</div>
			<Table
				columns={getColumns(rebateInfo.numConfig)}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey="relationId"
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: tableData.size,
					current: tableData.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: (page, size) => {
						getListData({ page, size })
					}
				}}

			></Table>
			<ChooseCustomer
				open={customerDrawer.open}
				type={customerDrawer.type}
				selectedIds={selectedIds}
				existCustomerIds={existCustomerIds}
				onClose={() => setCustomerDrawer({ open: false })}
				onConfirm={onConfirmCustomer}
				id={priceId}
			/>
			<CommodityFailModal {...failModalData} onCancel={() => setFailModalData({ visible: false })} />
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false, operateType: '' })}
				updateData={updateData}
				priceType={PRICE_TYPE_ENUM.REDATE}
			/>
		</Drawer>
	)
}

export default AdjustCustomer
