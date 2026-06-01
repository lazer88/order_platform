
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import React, { useEffect, useState } from '@shared/deps/react'
import { getNonStandardDetail } from '@/api/commodity/non-standard'
import { Button, Space, Switch, Table, Tabs, Tag } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import type { TabsProps } from '@shared/deps/antd'
import { getDictInfo, showStringByLength } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import DetailHeader from '../components/detail-header'
import { NonStandardDetail, NewNonStandardJustifyItem } from '../types'
import AuthWrapper from '@/components/auth-wrapper'
import './index.scss'

const dict = await getDictInfo(
	'commodity_nonstandard_point_status,commodity_nonstandard_point_adjust_status,commodity_nonstandard_point_adjust_detail_type',
	false,
	void 0
)
const Index = () => {
	const { state }: { state: any } = useLocation()
	const [detail, setDetail] = useState<NonStandardDetail>()
	const [justifyInfo, setJustifyInfo] = useState<NonStandardDetail>()
	const navigate = useNavigate()
	useEffect(() => {
		state?.id &&
			getNonStandardDetail(state.id).then(res => {
				setDetail(res.data)
				// setJustifyInfo(res.data.adjustInfoList.map(i => ({ ...i, detailList: i.detailList.map(o => ({...o, children: o.item.detailChildren}))}) ))
			})
	}, [])
	const colorConf = new Map([
		['已驳回', '#F03C3C'],
		['已更新', '#45AF2E'],
		['审批中', '#503FA6']
	])
	const columns = [
		{
			title: '序号',
			dataIndex: 'name',
			render: (_: string, record: any, index: number) => index + 1
		},
		{
			title: '非标点',
			dataIndex: 'name',
			key: 'name',
			width: 280
		},
		{
			title: '非标点说明',
			dataIndex: 'instruction',
			key: 'instruction'
		},
		{
			key: 'deliveryPeriod',
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			render: (_: number) => _ || '--'
		},
		{
			title: '备注',
			dataIndex: 'note',
			render: (_: string) => _ || '--'
		}
	]
	const columnsAdjust = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 100,
			render: (_: number, record: NewNonStandardJustifyItem, index: number) => index + 1
		},
		{
			title: '调整类型',
			dataIndex: 'type',
			width: 140,
			render: (_: number, record: NewNonStandardJustifyItem) =>
				dict['commodity_nonstandard_point_adjust_detail_type'].find((i: any) => i.value == _)?.label
		},
		Table.EXPAND_COLUMN,
		{
			title: '非标点',
			dataIndex: 'name',
			width: 280,
			render: (_: number, record: NewNonStandardJustifyItem, index: number) => record.item.name
		},
		{
			title: '非标点说明',
			dataIndex: 'instruction',
			width: 380,
			render: (_: number, record: NewNonStandardJustifyItem, index: number) => record.item.instruction
		},
		{
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			width: 100,
			render: (_: number, record: NewNonStandardJustifyItem, index: number) => record.item.deliveryPeriod || '--'
		},
		{
			title: '备注',
			dataIndex: 'note',
			render: (_: number, record: NewNonStandardJustifyItem, index: number) =>
				record.item.note ? showStringByLength(record.item.note, 12) : '--'
		}
	]
	const onChange = () => {}
	const renderItem = () => {
		return (
			<>
				<div className="customization-switch">
					<div className="customization-switch-text">自定义：</div>
					<Switch
						checked={Boolean(detail?.isUserCustomization)}
						disabled
						checkedChildren="允许"
						unCheckedChildren="不允许"
					/>
				</div>
				<Table columns={columns} dataSource={detail?.itemList} pagination={false} />
			</>
		)
	}
	console.log('dict', dict)
	const items: TabsProps['items'] = [
		{
			key: '1',
			label: `非标点信息`,
			children: renderItem()
		},
		...(detail && [67, 68, 95].includes(detail?.status)
			? [
					{
						key: '2',
						label: `调整记录`,
						children: (
							<>
								<AuthWrapper permissionId="/commodity/non-standard/justify">
									<Button
										type="primary"
										onClick={() =>
											navigate('/commodity/non-standard/justify', {
												state: { id: state.id }
											})
										}
									>
										<PlusOutlined />
										新增调整
									</Button>
								</AuthWrapper>
								{detail?.adjustInfoList.map(i => (
									<div style={{ marginTop: 16, marginBottom: 32 }} key={i.id}>
										<div className="flex-between">
											<Space size={'large'}>
												<div>
													<span style={{ color: '#9d9d9d' }}>创建人：</span>
													{i.createdByName}
												</div>
												<div>
													<span style={{ color: '#9d9d9d' }}>创建时间：</span>
													{dayjs(i.createdTime).format('YYYY-MM-DD hh:mm:ss')}
												</div>
												<div>
													<span style={{ color: '#9d9d9d' }}>状态：</span>
													<b
														style={{
															color: colorConf.get(
																dict['commodity_nonstandard_point_adjust_status']?.find(
																	(o: any) => o.value == i.status
																)?.label
															)
														}}
													>
														{
															dict['commodity_nonstandard_point_adjust_status']?.find(
																(o: any) => o.value == i.status
															)?.label
														}
													</b>
												</div>
											</Space>
										</div>
										<Table
											columns={columnsAdjust}
											dataSource={i.detailList}
											pagination={false}
											expandable={{
												rowExpandable: record => !!record.item.detailChildren,
												expandedRowRender: record => {
													const item = record.item.detailChildren?.[0].item
													return (
														<div
															style={{
																display: 'flex',
																alignItems: 'baseline',
																paddingLeft: 100,
																color: '#9d9d9d'
															}}
														>
															<div style={{ width: 190 }}>
																<Tag>原数据</Tag>
															</div>
															<p style={{ width: 280, paddingRight: 12 }}>{item.name}</p>
															<p style={{ width: 377, paddingRight: 12 }}>
																{item.instruction}
															</p>
															<p style={{ width: 100, paddingRight: 12 }}>
																{item.deliveryPeriod}
															</p>
															<p style={{ paddingRight: 12 }}>{item.note}</p>
														</div>
													)
												}
											}}
										/>
									</div>
								))}
							</>
						)
					}
			  ]
			: [])
	]
	return (
		<>
			{detail && <DetailHeader detail={detail} options={dict['commodity_nonstandard_point_status']} />}
			<Tabs defaultActiveKey="1" items={items} onChange={onChange} />
		</>
	)
}
export default Index
