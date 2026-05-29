import React, { useState, useRef, useEffect, useMemo } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Table, Button, Typography, Tabs, Descriptions, Row, Col, Space, Spin } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import modules from './adjust-record.module.scss'
import dayjs from '@shared/deps/dayjs'
import AuthWrapper from '@/components/auth-wrapper'
import { getAdjustDetail, getAdjustDetailForPolicyPrice } from '@/api/finance/price-list'
import AdjustPrice from '../../components/adjust-price'
import { ADJUST_STATUS_COLOR } from '../../../config'
import { useNavigate } from 'react-router-dom'
import { useSetState } from '@shared/deps/ahooks'
import { getBtnJurisdiction } from '@/utils/common'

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
	const [openDrawer, setOpenDrawer] = useSetState<{ open: boolean; priceAdjustId: number }>({
		open: false,
		priceAdjustId: 0
	})
	const [recordData, setRecordData] = useState([])
	const navigate = useNavigate()
	const [loading, setLoading] = useState(false)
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
			render: (text: string, record: Item) => (
				<>{record.type == 2 ? '-' : record.type == 5 ? '-' + text + '%' : text}</>
			)
		},
		{
			title: '调整后',
			dataIndex: 'afterValue',
			width: '150px',
			render: (text: string, record: Item) => (
				<>{record.type == 2 ? '-' : record.type == 5 ? '-' + text + '%' : text}</>
			)
		}
	]

	useEffect(() => {
		getData()
	}, [])

	const getData = () => {
		setLoading(true)
		getAdjustDetailForPolicyPrice({ priceId: id })
			.then((res: any) => {
				console.log(res)
				if (res.code === '00000') {
					setRecordData(res.data)
				}
			})
			.finally(() => {
				setLoading(false)
			})
	}

	//  是否存在审批中或已驳回状态调整单
	const exsitStatus = useMemo(() => {
		const exsitApproval = recordData.some((i: { status: number }) => i.status === 22) //  审批中
		const exsitReject = recordData.some((i: { status: number }) => i.status === 23) //  已驳回
		return exsitApproval || exsitReject
	}, [recordData])

	return (
		<>
			<Spin spinning={loading}>
				{[67, 68, 69, 70].includes(priceStatus) && !exsitStatus && (
					<AuthWrapper permissionId="/finance/price-list/policy-price/adjust">
						<Button
							onClick={() => setOpenDrawer({ open: true })}
							type="primary"
							style={{ marginBottom: '16px' }}
						>
							<PlusOutlined />
							新增调整
						</Button>
					</AuthWrapper>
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
												getBtnJurisdiction(`/finance/price-list/policy-price/adjust`) && (
													<Typography.Link
														onClick={() =>
															setOpenDrawer({ open: true, priceAdjustId: i.id })
														}
													>
														编辑
													</Typography.Link>
												)}
											{i.statusActionList.includes('审批单') &&
												getBtnJurisdiction(`/finance/price-list/policy-price/approve`) && (
													<Typography.Link
														onClick={() =>
															navigate(toAdminPath('/finance/price-list/policy-price/approve'), {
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
			</Spin>
			<AdjustPrice
				open={openDrawer.open}
				priceAdjustId={openDrawer.priceAdjustId}
				onClose={() => setOpenDrawer({ open: false, priceAdjustId: 0 })}
				dict={dict}
				id={id}
				updateData={getData}
			/>
		</>
	)
}

export default adjustRecord
