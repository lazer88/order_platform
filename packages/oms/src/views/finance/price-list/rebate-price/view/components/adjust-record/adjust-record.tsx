import React, { useState, useRef, useEffect, useMemo } from '@shared/deps/react'
import { Table, Button, Typography, Tabs, Descriptions, Row, Col, Space, Dropdown, Spin } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import modules from '@/views/finance/price-list/basc-price/view/components/adjust-record/adjust-record.module.scss'
import { ADJUST_STATUS_COLOR } from '@/views/finance/price-list/config'
import dayjs from '@shared/deps/dayjs'
import { getPriceAdjustApprovalDetailForRebatePrice, listForRebatePrice } from '@/api/finance/price-list'
import { getBtnJurisdiction, toPrice } from '@/utils'
import AdjustPrice from '../../../components/adjust-price/adjust-price'
import AdjustCustomer from '../../../components/adjust-customer/index'
import { useNavigate } from 'react-router-dom'
import { useDebounceFn, useMemoizedFn, useSetState } from 'ahooks'
import { IAdjustCustomerTable, IAdjustRecordTable, IAdjustTime } from '@/views/finance/price-list/basc-price/view/components/adjust-record/interface'
import { getAdjustCustomerColumns, getAdjustPriceColumns } from './config'
import Template from '@/components/template'
import { exportRebatePriceAdjust } from '@/views/finance/price-list/until'


interface Props {
	id: number
	dict: Record<string, any>
	priceStatus: number
	businessClassification: number
	productLineValue: number
	type?: string
}

interface Item {
	type: string | number
	model: string
	code: string
	beforeValue: string
	afterValue: string
}

const adjustRecord = (props: Props) => {
	const { id, dict, priceStatus, businessClassification, productLineValue, type } = props
	const navigate = useNavigate()
	const [loading, setLoading] = useState(false)
	const [exportLoading, setExportLoading] = useState<boolean>(false)

	const [openAdjustPrice, setOpenAdjustPrice] = useSetState<{
		open: boolean
		id: number,
		priceAdjustId?: number,
		productLineValue: number
		businessClassification: number
		customerScopeConfig: number
	}>({
		open: false,
		id: 0,
		productLineValue: 0,
		businessClassification: 0,
		customerScopeConfig: 0
	})
	const [openAdjustCustomer, setOpenAdjustCustomer] = useSetState<{
		open: boolean
		id: number
		priceAdjustId?: number
	}>({
		open: false,
		id: 0
	})
	const [viewPrice, setViewPrice] = useSetState<{
		open: boolean
		channelOutletsName: string
		adjustDetailId: number
		channelOutletsId: number
	}>({ open: false, channelOutletsName: '', adjustDetailId: 0, channelOutletsId: 0 })
	const [recordData, setRecordData] = useState<any>([])
	const [expandedRows, setExpandedRows] = useState<number[]>([])

	const openExpandRows = useMemoizedFn((id: number) => {
		if (expandedRows.includes(id)) {
			const filterExpandedRows = expandedRows.filter(i => i !== id)
			setExpandedRows(filterExpandedRows)
		} else {
			setExpandedRows([...expandedRows, id])
		}
	})

	const getRebatePriceData = () => {
		return new Promise((resolve, reject) => {
			if (type === 'approval') {
				getPriceAdjustApprovalDetailForRebatePrice(id).then(({ data }) => {
					const list = data.priceAdjustVO ? [data.priceAdjustVO] : []
					resolve(list)
				}).catch(err => {
					reject(err)
				})
			} else {
				listForRebatePrice({ priceId: id }).then(({ data }) => {
					resolve(data)
				}).catch(err => {
					reject(err)
				})
			}
		})
	}

	useEffect(() => {
		getData()
	}, [])

	const getData = () => {
		setLoading(true)
		getRebatePriceData().then((data: any) => {
			const handleData = data.map((i: { detailVOList: []; id: number; customerInfoList: [] }) => {
				let adjustTimeList: IAdjustRecordTable[] = [] //  调整结束时间列表数据
				let adjustPriceList: IAdjustRecordTable[] = [] //  调整价格列表数据
				let adjustCustomerList: IAdjustCustomerTable[] = [] //  调整客户列表数据
				let adjustTimeObj: IAdjustTime = { beforeEndTime: '', afterEndTime: '' } //  调整结束时间数据
				i.detailVOList.forEach((j: any) => {
					const {
						afterModifyCommodityInfo,
						beforeModifyCommodityInfo,
						deletedCommodityInfo,
						addCommodityInfo,
						deletedCustomerInfo,
						// modifyCustomerInfo,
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
							...afterModifyCommodityInfo, //333333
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
					} else if (j?.type === 7) {
						//  删除客户
						const obj = { ...deletedCustomerInfo, type: 7, adjustDetailId: j.id } //  需要存入调整单明细id，查看价格时需要使用
						adjustCustomerList.push(obj)
						// } else if (j?.type === 12) {
						// 	//  修改客户价格
						// 	const obj = { ...modifyCustomerInfo, type: 12, adjustDetailId: j.id }
						// 	adjustCustomerList.push(obj)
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
	//  是否存在审批中或已驳回状态调整单
	const exsitStatus = useMemo(() => {
		const exsitApproval = recordData?.some((i: { status: number }) => i.status === 22) //  审批中
		const exsitReject = recordData?.some((i: { status: number }) => i.status === 23) //  已驳回
		return exsitApproval || exsitReject
	}, [recordData])

	const menuItems = useMemo(() => {
		return [
			{
				key: '1',
				label: '调整-商品价格',
				hidden: !getBtnJurisdiction(`/finance/price-list/rebate-price/adjust-price`)
			},
			{
				key: '3',
				label: '调整-客户范围',
				hidden: !getBtnJurisdiction(`/finance/price-list/rebate-price/adjust-customer`)
			},
		]
	}, [])

	const { run: fnExportPriceList } = useDebounceFn(() => {
		exportRebatePriceAdjust(id, setExportLoading)
	}, { wait: 500 })

	return (
		<>
			<Spin spinning={loading}>
				{[67, 68, 69, 70].includes(priceStatus) && !exsitStatus && type !== 'approval' &&
					<Dropdown
						arrow
						trigger={['hover']}
						placement={'bottom'}
						menu={{
							items: menuItems,
							onClick: v => {
								if (v.key === '1') {
									setOpenAdjustPrice({ open: true, id, })
								} else if (v.key === '3') {
									setOpenAdjustCustomer({ open: true, id })
								}
							}
						}}
					>
						<Button
							type="primary"
							style={{ marginBottom: '16px' }}
						>
							<PlusOutlined />
							新增调整
						</Button>
					</Dropdown>
				}
				{
					type === 'approval' && recordData?.[0]?.adjustPriceList?.length > 0 &&
					<>
						<div style={{ position: 'absolute', left: 90, top: -48, }}>
							<Template
								open={getBtnJurisdiction('/finance/price-list/rebate-price/export')}
							>
								<Button
									type="primary"
									onClick={fnExportPriceList}
									loading={exportLoading}
								>
									导出
								</Button>
							</Template>
						</div>
					</>
				}
				{recordData.map((i: any) => {
					return (
						<div className={modules.record}>
							<Descriptions column={6} style={{ marginLeft: '18px', marginBottom: 0 }}>
								<Descriptions.Item label="创建人" styles={{ label: { color: '#9d9d9d', fontWeight: 600 } }}>
									{i.createdByName}
								</Descriptions.Item>
								<Descriptions.Item
									label="创建时间"
									styles={{ label: { color: '#9d9d9d', fontWeight: 600 } }}
								>
									{dayjs(i.createdTime).format('YYYY-MM-DD HH:mm:ss')}
								</Descriptions.Item>
								{
									type !== 'approval' &&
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
								}
								<Descriptions.Item style={{ display: 'flex', justifyContent: 'end', marginRight: 32 }}>
									{
										<Space size={16}>
											{i?.statusActionList?.includes('编辑') && type !== 'approval' &&
												(getBtnJurisdiction(`/finance/price-list/rebate-price/adjust-price`) ||
													getBtnJurisdiction(
														`/finance/price-list/rebate-price/adjust-price/adjust-customer`
													)) && (
													<Typography.Link
														onClick={() => {
															const type = i?.detailVOList?.[0]?.type ?? 0
															if ([2, 10, 11].includes(type)) {
																setOpenAdjustPrice({ open: true, id, priceAdjustId: i.id })
															}
															if ([6, 7].includes(type)) {
																setOpenAdjustCustomer({
																	open: true,
																	id,
																	priceAdjustId: i.id
																})
															}
														}}
													>
														编辑
													</Typography.Link>
												)}
											{i?.statusActionList?.includes('审批单') && type !== 'approval' &&
												getBtnJurisdiction(`/finance/price-list/rebate-price/approve`) && (
													<Typography.Link
														onClick={() =>
															navigate('/admin/finance/price-list/rebate-price/approve', {
																state: {
																	businessKey: i.id, //   调整单id
																	processInstanceId: i.processInstanceId,
																	path: '/finance/price-list',
																	processKey: 'commodity_price_commercial_adjust'
																}
															})
														}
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
											virtual={i.adjustPriceList?.length > 100 ? true : false}
											pagination={false}
											expandable={{
												expandedRowKeys: expandedRows,
												rowExpandable: record => (record.children?.length ?? 0) > 0,
												expandIconColumnIndex: -1
											}}
										></Table>
									</>
								)}
								{i.adjustCustomerList?.length > 0 && (
									//  调整客户
									<Table
										columns={getAdjustCustomerColumns()}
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
				openDrawer={openAdjustPrice.open}
				onClose={() => setOpenAdjustPrice({ open: false })}
				id={openAdjustPrice.id}
				priceAdjustId={openAdjustPrice.priceAdjustId}
				dict={dict}
				updateData={getData}
				businessClassification={openAdjustPrice.businessClassification}
			/>
			<AdjustCustomer
				openDrawer={openAdjustCustomer.open}
				onClose={() => setOpenAdjustCustomer({ open: false })}
				priceAdjustId={openAdjustCustomer.priceAdjustId}
				priceId={openAdjustCustomer.id}
				updateData={getData}
			/>
		</>
	)
}

export default adjustRecord
