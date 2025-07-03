import React, { useState, useRef, useEffect, useMemo } from '@shared/deps/react'
import { Table, Button, Typography, Tabs, Descriptions, Row, Col, Space, Dropdown, Spin } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import modules from './adjust-record.module.scss'
import dayjs from '@shared/deps/dayjs'
import AdjustPrice from '../../../components/adjust-price/adjust-price'
import { pagePriceAdjustCommodityPriceConfigs, getListForStandardPrice } from '@/api/finance/price-list'
import { ADJUST_STATUS_COLOR } from '../../../../config'
import { useNavigate } from 'react-router-dom'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getBtnJurisdiction } from '@/utils'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import AdjustCoefficient from '../../../components/adjust-coefficient'
import { UpOutlined, DownOutlined } from '@ant-design/icons'
import { useBoolean } from '@/hooks'
import {
	IAdjustCoefficientTable,
	IAdjustCustomerTable,
	IAdjustRecordTable,
	IAdjustTime,
	IPriceConfigList
} from './interface'
import {
	getAddCommodityCustomerColumns,
	getAdjustCoeffcientColumns,
	getAdjustCustomerColumns,
	getAdjustPriceColumns
} from './config'
import AdjustCustomer from '../../../components/adjust-customer'
import CustomerViewPrice from '../customer-scope/components/customer-view-price'

interface Props {
	id: number
	dict: Record<string, any>
	priceStatus: number
	businessClassification: number
	productLineValue: number
}

const adjustRecord = (props: Props) => {
	const { id, dict, priceStatus, businessClassification, productLineValue } = props
	const [openDrawer, setOpenDrawer] = useSetState<{
		open: boolean
		id: number
		productLineValue: number
		businessClassification: number
		priceAdjustId?: number
	}>({
		open: false,
		id: 0,
		productLineValue: 0,
		businessClassification: 0
	})
	const [recordData, setRecordData] = useState([])
	const navigate = useNavigate()
	const [expandedRows, setExpandedRows] = useState<number[]>([])
	const [openAdjustCoeffcient, setOpenAdjustCoefficent] = useSetState<{
		open: boolean
		id: number
		priceAdjustId?: number
	}>({
		open: false,
		id: 0
	})
	const [openAdjustCustomer, setOpenAdjustCustomer] = useSetState<{
		open: boolean
		id: number
		priceAdjustId?: number
	}>({
		open: false,
		id: 0
	})
	const { administrativeCode } = useSelector((store: StoreState) => store.counter)
	const PROVINCE_DATA =
		administrativeCode?.options.map(i => {
			return { value: i.value, label: i.label }
		}) ?? []
	const [isShowOrigin, setIsShowOrigin] = useBoolean(false)
	const [viewPrice, setViewPrice] = useSetState<{
		open: boolean
		channelOutletsName: string
		adjustDetailId: number
		channelOutletsId: number
	}>({ open: false, channelOutletsName: '', adjustDetailId: 0, channelOutletsId: 0 })
	const [loading, setLoading] = useState(false)

	const openExpandRows = useMemoizedFn((id: number) => {
		if (expandedRows.includes(id)) {
			const filterExpandedRows = expandedRows.filter(i => i !== id)
			setExpandedRows(filterExpandedRows)
		} else {
			setExpandedRows([...expandedRows, id])
		}
	})

	useEffect(() => {
		getData()
	}, [])

	//  获取数据
	const getData = () => {
		setLoading(true)
		getListForStandardPrice({ priceId: id })
			.then(({ data }) => {
				const handleData = data.map((i: { detailVOList: []; id: number; customerInfoList: [] }) => {
					let adjustTimeList: IAdjustRecordTable[] = [] //  调整结束时间列表数据
					let adjustPriceList: IAdjustRecordTable[] = [] //  调整价格列表数据
					let adjustCoeffcientBeforeList: IAdjustCoefficientTable[] = [] //  调整前价格系数列表数据
					let adjustCoeffcientAfterList: IAdjustCoefficientTable[] = [] //  调整后价格系数列表数据
					let adjustCustomerList: IAdjustCustomerTable[] = [] //  调整客户列表数据
					let adjustTimeObj: IAdjustTime = { beforeEndTime: '', afterEndTime: '' } //  调整结束时间数据
					i.detailVOList.forEach((j: any) => {
						const {
							afterModifyCommodityInfo,
							beforeModifyCommodityInfo,
							deletedCommodityInfo,
							addCommodityInfo,
							afterModifyRegionPriceCoeffList,
							beforeModifyRegionPriceCoeffList,
							deletedCustomerInfo,
							modifyCustomerInfo,
							addCustomerInfo,
							beforeEndTime,
							afterEndTime
						} = j
						if (j?.type === 3) {
							//  调整时间
							adjustTimeObj.beforeEndTime = beforeEndTime
							adjustTimeObj.afterEndTime = afterEndTime
						} else if (j?.type === 11) {
							//  修改商品
							const obj = {
								...j,
								...afterModifyCommodityInfo,
								children: [{ ...beforeModifyCommodityInfo, isOrigin: true }]
							}
							adjustPriceList.push(obj)
						} else if (j?.type === 2) {
							//  删除商品
							const obj = { ...j, ...deletedCommodityInfo }
							adjustPriceList.push(obj)
						} else if (j?.type === 10) {
							//  新增商品
							const obj = { ...j, ...addCommodityInfo }
							adjustPriceList.push(obj)
						} else if (j?.type === 9) {
							//  调整价格系数
							adjustCoeffcientBeforeList = adjustCoeffcientBeforeList.concat(
								beforeModifyRegionPriceCoeffList
							)
							adjustCoeffcientAfterList = adjustCoeffcientAfterList.concat(
								afterModifyRegionPriceCoeffList
							)
						} else if (j?.type === 7) {
							//  删除客户
							const obj = { ...deletedCustomerInfo, type: 7, adjustDetailId: j.id } //  需要存入调整单明细id，查看价格时需要使用
							adjustCustomerList.push(obj)
						} else if (j?.type === 12) {
							//  修改客户价格
							const obj = { ...modifyCustomerInfo, type: 12, adjustDetailId: j.id }
							adjustCustomerList.push(obj)
						} else if (j?.type === 6) {
							//  新增客户
							const obj = { ...addCustomerInfo, type: 6, adjustDetailId: j.id }
							adjustCustomerList.push(obj)
						}
					})
					return {
						...i,
						adjustTimeList,
						adjustPriceList,
						adjustCoeffcientBeforeList,
						adjustCoeffcientAfterList,
						adjustCustomerList,
						adjustTimeObj,
						customerInfoList: i.customerInfoList?.map((j: any) => {
							const addAdjustData = i.detailVOList?.find(
								(k: { type: number; id: number }) => k?.type === 10
							) ?? { id: 0 }
							return { ...j, adjustDetailId: addAdjustData?.id } //  需要存入调整单明细id，查看价格时需要使用
						})
					}
				})
				setRecordData(handleData)
			})
			.finally(() => {
				setLoading(false)
			})
	}

	const handleAdjustClickDropMenu = useMemoizedFn((key: string) => {
		switch (key) {
			case '1':
				setOpenDrawer({ open: true, id, productLineValue, businessClassification })
				break
			case '2':
				setOpenAdjustCoefficent({ open: true, id })
				break
			case '3':
				setOpenAdjustCustomer({ open: true, id })
				break
			default:
				break
		}
	})

	//  编辑调整单
	const editAdjust = useMemoizedFn((priceAdjustId: number, type: number) => {
		if ([6, 7, 12].includes(type)) {
			//调整客户
			setOpenAdjustCustomer({ open: true, priceAdjustId })
		} else if (type === 9) {
			//  调整价格系数
			setOpenAdjustCoefficent({ open: true, priceAdjustId })
		} else {
			//  调整商品，调整结束时间
			setOpenDrawer({ open: true, priceAdjustId })
		}
	})

	//  是否存在审批中或已驳回状态调整单
	const exsitStatus = useMemo(() => {
		const exsitApproval = recordData.some((i: { status: number }) => i.status === 22) //  审批中
		const exsitReject = recordData.some((i: { status: number }) => i.status === 23) //  已驳回
		return exsitApproval || exsitReject
	}, [recordData])

	//  根据类型获取不同的菜单权限
	const getAdjustEditDisplay = useMemoizedFn((type: number) => {
		let display = false
		if (type === 9 && getBtnJurisdiction(`/finance/price-list/basc-price/adjust-coefficient`)) {
			display = true
		} else if ([6, 7, 12].includes(type) && getBtnJurisdiction(`/finance/price-list/basc-price/adjust-customer`)) {
			display = true
		} else if (getBtnJurisdiction(`/finance/price-list/basc-price/adjust-price`)) {
			display = true
		}
		return display
	})

	return (
		<>
			<Spin spinning={loading}>
				{[67, 68, 69, 70].includes(priceStatus) &&
					!exsitStatus &&
					(getBtnJurisdiction(`/finance/price-list/basc-price/adjust-price`) ||
						getBtnJurisdiction(`/finance/price-list/basc-price/adjust-coefficient`) ||
						getBtnJurisdiction(`/finance/price-list/basc-price/adjust-customer`)) && (
						<Dropdown
							menu={{
								items: [
									...(getBtnJurisdiction(`/finance/price-list/basc-price/adjust-price`)
										? [{ label: '调整-商品价格', key: '1' }]
										: []),
									...(getBtnJurisdiction(`/finance/price-list/basc-price/adjust-coefficient`) &&
									businessClassification === 2
										? [{ label: '调整-收货地价格系数', key: '2' }]
										: []),
									...(getBtnJurisdiction(`/finance/price-list/basc-price/adjust-customer`)
										? [{ label: '调整-客户范围', key: '3' }]
										: [])
								],
								onClick: v => handleAdjustClickDropMenu?.(v.key)
							}}
						>
							<Button icon={<PlusOutlined />} type="primary" style={{ marginBottom: '16px' }}>
								新增调整
							</Button>
						</Dropdown>
					)}
				{recordData.map((i: any) => {
					return (
						<div className={modules.record}>
							<Descriptions column={6} style={{ marginLeft: '18px' }}>
								<Descriptions.Item
									label="创建人"
									styles={{ label: { color: '#9d9d9d', fontWeight: 600 } }}
								>
									{i.createdByName}
								</Descriptions.Item>
								<Descriptions.Item
									label="创建时间"
									styles={{ label: { color: '#9d9d9d', fontWeight: 600 } }}
								>
									{dayjs(i.createdTime).format('YYYY-MM-DD HH:mm:ss')}
								</Descriptions.Item>
								<Descriptions.Item
									label="状态"
									styles={{
										content: {
											fontWeight: 600,
											color: i.status ? ADJUST_STATUS_COLOR[i.status] : '#503FA6'
										},
										label: { fontWeight: 600 }
									}}
								>
									<span>{dict.commodity_price_adjust_status[i.status]}</span>
									{i.processInstanceName && <span>{`(${i.processInstanceName})`}</span>}
								</Descriptions.Item>
								<Descriptions.Item style={{ display: 'flex', justifyContent: 'end', marginRight: 32 }}>
									{
										<Space size={16}>
											{i.statusActionList.includes('编辑') &&
												getAdjustEditDisplay(i.detailVOList?.[0]?.type) && (
													<Typography.Link
														onClick={() => editAdjust(i.id, i?.detailVOList?.[0]?.type)}
													>
														编辑
													</Typography.Link>
												)}
											{i.statusActionList.includes('审批单') &&
												getBtnJurisdiction(`/finance/price-list/basc-price/approve`) && (
													<Typography.Link
														onClick={() => {
															navigate('/admin/finance/price-list/basc-price/approve', {
																state: {
																	businessKey: i.id, // 调整单id
																	processInstanceId: i.processInstanceId,
																	path: '/finance/price-list',
																	processKey: 'commodity_price_commercial_adjust'
																}
															})
														}}
													>
														审批单
													</Typography.Link>
												)}
										</Space>
									}
								</Descriptions.Item>
							</Descriptions>
							<div style={{ padding: '17px' }} className={modules['record-single']}>
								{i.adjustTimeObj?.afterEndTime && (
									<Row style={{ marginBottom: '8px' }}>
										<Col span={4}>
											<span style={{ color: '#9D9D9D', fontWeight: 600 }}>结束时间调整</span>
										</Col>
										<Col span={4}>
											<span style={{ color: '#9D9D9D', fontWeight: 600 }}>调整前时间：</span>
											<span>{i.adjustTimeObj.beforeEndTime}</span>
										</Col>
										<Col span={4}>
											<span style={{ color: '#9D9D9D', fontWeight: 600 }}>调整后时间：</span>
											<span style={{ color: '#503FA6', fontWeight: 600 }}>
												{i.adjustTimeObj.afterEndTime}
											</span>
										</Col>
									</Row>
								)}
								{i.adjustPriceList?.length > 0 && (
									// 调整商品价格
									<>
										<Table
											columns={getAdjustPriceColumns(
												openExpandRows,
												expandedRows,
												businessClassification
											)}
											rowKey={'id'}
											dataSource={i.adjustPriceList}
											scroll={{ y: 400 }}
											virtual
											pagination={false}
											expandable={{
												expandedRowKeys: expandedRows,
												rowExpandable: record => (record.children?.length ?? 0) > 0,
												expandIconColumnIndex: -1
											}}
										></Table>
										{i.customerInfoList?.length > 0 && (
											//  【新增商品】的【客户范围】【设置价格】情况：
											<>
												<div style={{ marginTop: '16px', marginBottom: '16px' }}>
													【新增商品】的【客户范围】【设置价格】情况：
												</div>
												<Table
													columns={getAddCommodityCustomerColumns(setViewPrice)}
													dataSource={i.customerInfoList}
													pagination={false}
													scroll={{ y: 400 }}
													rowKey={'id'}
												></Table>
											</>
										)}
									</>
								)}
								{i.adjustCoeffcientBeforeList?.length > 0 && (
									//  调整收货地价格系数
									<>
										<Table
											columns={getAdjustCoeffcientColumns(PROVINCE_DATA)}
											dataSource={i.adjustCoeffcientAfterList}
											pagination={false}
											scroll={{ y: 400 }}
											rowKey={'id'}
										></Table>
										<div style={{ marginBottom: '16px', marginTop: '16px' }}>
											<span
												style={{
													color: '#503FA6',
													backgroundColor: '#edebf6',
													paddingLeft: '4px',
													paddingRight: '4px',
													border: '1px solid #503FA6',
													marginRight: '6px'
												}}
											>
												原数据
											</span>
											<span
												onClick={() => setIsShowOrigin.toggle()}
												style={{ cursor: 'pointer', color: '#503FA6' }}
											>
												{isShowOrigin ? <UpOutlined /> : <DownOutlined />}
											</span>
										</div>
										{isShowOrigin && (
											<Table
												columns={getAdjustCoeffcientColumns(PROVINCE_DATA)}
												dataSource={i.adjustCoeffcientBeforeList}
												pagination={false}
												scroll={{ y: 400 }}
												rowKey={'id'}
												showHeader={false}
											></Table>
										)}
									</>
								)}
								{i.adjustCustomerList?.length > 0 && (
									//  调整客户
									<Table
										columns={getAdjustCustomerColumns(setViewPrice)}
										dataSource={i.adjustCustomerList}
										pagination={false}
										scroll={{ y: 400 }}
										rowKey={'id'}
									></Table>
								)}
							</div>
						</div>
					)
				})}
			</Spin>
			<AdjustPrice
				openDrawer={openDrawer.open}
				priceAdjustId={openDrawer.priceAdjustId}
				onClose={() => setOpenDrawer({ open: false, priceAdjustId: 0 })}
				dict={dict}
				id={id}
				updateData={getData}
				businessClassification={businessClassification}
				productLineValue={productLineValue}
			/>
			<AdjustCoefficient
				openDrawer={openAdjustCoeffcient.open}
				onClose={() => setOpenAdjustCoefficent({ open: false })}
				id={id}
				updateData={getData}
				priceAdjustId={openAdjustCoeffcient.priceAdjustId}
			/>
			<AdjustCustomer
				openDrawer={openAdjustCustomer.open}
				onClose={() => setOpenAdjustCustomer({ open: false })}
				priceId={id}
				updateData={getData}
				priceAdjustId={openAdjustCustomer.priceAdjustId}
			/>
			<CustomerViewPrice
				open={viewPrice.open}
				onClose={() => setViewPrice({ open: false })}
				channelOutletsName={viewPrice.channelOutletsName}
				hasVersion={false}
				adjustDetailId={viewPrice.adjustDetailId}
				channelOutletsId={viewPrice.channelOutletsId}
				getConfigData={pagePriceAdjustCommodityPriceConfigs}
			/>
		</>
	)
}

export default adjustRecord
