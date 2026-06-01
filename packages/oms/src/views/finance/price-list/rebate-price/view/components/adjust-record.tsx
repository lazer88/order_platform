import React, { useState, useRef, useEffect, useMemo } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Table, Button, Typography, Tabs, Descriptions, Row, Col, Space, Dropdown } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import modules from './adjust-record.module.scss'
import dayjs from '@shared/deps/dayjs'
import AuthWrapper from '@/components/auth-wrapper'
import { listForRebatePrice } from '@/api/finance/price-list'
import { getBtnJurisdiction, toPrice } from '@/utils/common'
import AdjustPrice from '../../components/adjust-price/adjust-price'
import AdjustCustomer from '../../components/adjust-customer/index'
import { ADJUST_STATUS_COLOR } from '../../../config'
import { useNavigate } from 'react-router-dom'
import { useSetState } from 'ahooks'

interface Props {
	id: number
	dict: Record<string, any>
	priceStatus: number
}

interface Item {
	type: string | number
	model: string
	code: string
	beforeValue: string
	afterValue: string
}

const adjustRecord = (props: Props) => {
	const { id, dict, priceStatus } = props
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
	const [recordData, setRecordData] = useState([])
	const navigate = useNavigate()
	const adjustColumns = [
		{ title: '序号', width: '80px', render: (text: string, record: Item, index: number) => <>{index + 1}</> },
		{
			title: '调整类型',
			dataIndex: 'type',
			width: '120px',
			render: (text: string) => <>{dict.commodity_price_adjust_detail_type[text]}</>
		},
		{
			title: '调整内容',
			dataIndex: 'content'
		},
		{
			title: '调整前',
			dataIndex: 'beforeValue',
			width: '150px',
			render: (text: number, record: Item) => {
				return (
					<>
						<span>{record.type === 5 ? Number(text)?.toFixed(2) : text}</span>
						{record.type === 1 && <span>元</span>}
						{record.type === 5 && <span>%</span>}
					</>
				)
			}
		},
		{
			title: '调整后',
			dataIndex: 'afterValue',
			width: '150px',
			render: (text: number, record: Item) => {
				return (
					<>
						<span>{record.type === 5 ? Number(text)?.toFixed(2) : text}</span>
						{record.type === 1 && <span>元</span>}
						{record.type === 5 && <span>%</span>}
					</>
				)
			}
		}
	]

	useEffect(() => {
		getData()
	}, [])

	const getData = () => {
		listForRebatePrice({ priceId: id }).then((res: any) => {
			setRecordData(res.data)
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

	return (
		<>
			{[67, 68, 69, 70].includes(priceStatus) && !exsitStatus &&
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
			{recordData.map((i: any) => {
				return (
					<div className={modules.record}>
						<Descriptions column={6} style={{ marginLeft: '18px' }}>
							<Descriptions.Item label="创建人" styles={{ label: { color: '#9d9d9d', fontWeight: 600 } }}>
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
											(getBtnJurisdiction(`/finance/price-list/rebate-price/adjust-price`) || getBtnJurisdiction(`/finance/price-list/rebate-price/adjust-price/adjust-customer`)) && (
												<Typography.Link
													onClick={() => {
														const type = i?.detailVOList?.[0]?.type ?? 0
														if ([2, 10, 11].includes(type)) {
															setOpenAdjustPrice({ open: true, id, priceAdjustId: i.id })
														}
														if ([6, 7].includes(type)) {
															setOpenAdjustCustomer({ open: true, id, priceAdjustId: i.id })
														}
													}}
												>
													编辑
												</Typography.Link>
											)}
										{i.statusActionList.includes('审批单') &&
											getBtnJurisdiction(`/finance/price-list/rebate-price/approve`) && (
												<Typography.Link
													onClick={() =>
														navigate(toAdminPath('/finance/price-list/rebate-price/approve'), {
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
							{i.detailVOList.some((i: any) => i.type == 3) && (
								<Row style={{ marginBottom: '8px' }}>
									<Col span={4}>
										<span>结束时间调整</span>
									</Col>
									<Col span={4}>
										<span>
											调整前时间：{i.detailVOList.find((i: any) => i.type == 3).beforeValue}
										</span>
									</Col>
									<Col span={4}>
										<span>调整后时间：</span>
										<span style={{ color: '#503FA6', fontWeight: 600 }}>
											{i.detailVOList.find((i: any) => i.type == 3).afterValue}
										</span>
									</Col>
									{/* <Col span={12} style={{ textAlign: 'end' }}>
										<Typography.Link>查看审批单</Typography.Link>
									</Col> */}
								</Row>
							)}
							{i.detailVOList.filter((i: any) => i.type != 3)?.length > 0 && (
								<Table
									columns={adjustColumns}
									dataSource={i.detailVOList.filter((i: any) => i.type != 3)}
									pagination={false}
									scroll={{ y: 400 }}
									rowKey={'id'}
									virtual={
										i.detailVOList.filter((i: any) => i.type != 3)?.length > 250 ? true : false
									}
								></Table>
							)}
						</div>
					</div>
				)
			})}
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
