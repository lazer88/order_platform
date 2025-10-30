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
	const priceConfigMap = useRef<any>({}) //  每个客户下配置的价格配置数据,单独存起来，不存在table里面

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
				const customerScopeID: any = []
				let priceConfigMapList: any = {}
				data.detailVOList.forEach((j: any) => {
					const { deletedCustomerInfo, modifyCustomerInfo, addCustomerInfo } = j
					priceConfigMapList[j.id] = j
					customerScopeID.push(j.id)
					if (j?.type === 6) {
						customerScope.push({
							...addCustomerInfo,
							type: j?.type,
							key_id: j.id
						})
					} else if (j?.type === 7) {
						//  删除客户
						customerScope.push({
							...deletedCustomerInfo,
							type: j?.type,
							key_id: j.id
						})
					} else if (j?.type === 12) {
						customerScope.push({
							...modifyCustomerInfo,
							type: j?.type,
							key_id: j.id
						})
					}
				})
				priceConfigMapList.customerScopeID = customerScopeID
				priceConfigMap.current = priceConfigMapList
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
		const priceConfigList = priceConfigMap.current
		form.validateFields().then(async () => {
			const allList: number[] = []
			const detailDTOList =
				customerScope?.map((i: IAdjustCustomerData) => {
					allList.push(i.key_id)
					const {
						type,
						businessId,
						relationId,
						channelOutletsId,
						key_id,
					} = i
					const relationIds = Number(type) === 7 ? priceConfigList?.[key_id]?.relationId || relationId : null
					return {
						type: type,
						id: key_id,
						businessId: businessId || channelOutletsId,
						relationId: relationIds,
					}
				}) ?? []
			const deleteAdjustDetailIdList = priceConfigList.customerScopeID?.filter((i: number) => !allList.includes(i))
			const params = {
				detailDTOList,
				priceId,
				type: PRICE_TYPE_ENUM.REDATE,
				...(priceAdjustId ? { priceAdjustId } : {}),
				...(deleteAdjustDetailIdList?.length > 0 ? { deleteAdjustDetailIdList } : {})
			}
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

	return (
		<Drawer
			open={openDrawer}
			title={<span style={{ fontWeight: 600 }}>调整-客户范围</span>}
			onClose={() => closeDrawer()}
			width={1000}
			footer={
				<Space size={16} style={{ display: 'flex', justifyContent: 'end' }}>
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
				<div className={styles.adjust_info_customer}>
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
				<TitleBar style={{ marginTop: '64px' }} label="客户范围" />
				{rebateInfo.customerScopeConfig === 2 && (
					<Alert
						banner
						type="error"
						showIcon
						icon={<img src={warningIcon} style={{ marginRight: '5px' }} height={14} width={14} />}
						message={<span style={{ color: '#ff5f67' }}>【新增客户】将生效该价格表设置的【商品价格】</span>}
						style={{ marginBottom: '16px', padding: '2px 12px' }}
					/>
				)}
				<div style={{ marginBottom: 16 }}>
					<span style={{ marginRight: 16 }}>
						<span style={{ color: '#9d9d9d', fontWeight: 600 }}>适用客户：</span>{dict.commodity_price_customer_scope_config[rebateInfo.customerScopeConfig]}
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
									placement="bottom" 
									arrow={{ pointAtCenter: true }}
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
										const newSelectedRowKey = selectedRowKey.filter(i => {
											return i !== id;
										})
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
			<TitleBar style={{ marginTop: 64 }} label="商品价格" />
			<div style={{ margin: '16px 0px ' }}>
				<span style={{ marginRight: 16 }}>
					<span style={{ color: '#9d9d9d', fontWeight: 600 }}>返利数量：</span>
					<span>{dict.commodity_price_num_config[rebateInfo.numConfig]}</span>
				</span>
			</div>
			<Table
				columns={getColumns(rebateInfo.numConfig)}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey="relationId"
				pagination={tableData.total > 10 ? {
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
				} : false}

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
