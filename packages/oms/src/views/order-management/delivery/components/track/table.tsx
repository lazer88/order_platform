import { getDetailList, getDetailListFromTms, getPageCommodityModel } from '@/api/order-mangement/delivery'
import ScrollBar from 'react-custom-scrollbars'
import { useSetState } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { Table, Timeline } from '@shared/deps/antd'
import { useEffect, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import NoData from '@/components/no-data'
import { ColumnsType } from '@shared/deps/antd'
import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
import dayjs from '@shared/deps/dayjs'
import { on } from 'stream'

type TTable = {
	commodityModel: string
	commodityQty: number
}
type Props = {
	currentItem: any
}
const Index = ({ currentItem }: Props) => {
	const [pageOption, setPageOption] = useSetState({
		total: 0,
		data: [],
		loading: false,
		page: 1,
		size: 5
	})
	const [logisticsArr, setLogisticsArr] = useState([])
	const [show, onShow] = useBoolean(true)
	const columns: ColumnsType<TTable> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			render: (text: string, record: any, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '型号',
			dataIndex: 'commodityModel',
			width: '230px'
		}
	]
	useEffect(() => {
		if (currentItem?.waybillNum) getTableData(currentItem?.waybillNum!)
		getLogisticsDetail(currentItem?.waybillNum)
	}, [pageOption.page, pageOption?.size, currentItem])
	// 弹窗表格数据
	const getTableData = async (waybillNum: number) => {
		setPageOption({ loading: true })
		try {
			let res: any = await getPageCommodityModel({ waybillNum, page: pageOption?.page, size: pageOption?.size })
			setPageOption({
				total: res?.data?.total,
				loading: false,
				data: res?.data?.records
			})
		} catch (error) {
			setPageOption({ loading: false })
		}
	}
	// 弹窗右侧物流详情
	const getLogisticsDetail = async (waybillNum: number) => {
		let res: any = await getDetailListFromTms(waybillNum)
		const { data } = res?.data
		setLogisticsArr(
			data?.map((v: any) => ({
				...v,
				createdTime: v?.arriveTime ?? '',
				trajectoryContent: v?.nodeName ?? ' '
			}))
		)
	}

	return show ? (
		<div className={modules.logistics}>
			<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
				<div>
					<div className={modules.desc}>
						<span>承运商</span>
						<div className={modules.delivery}>{currentItem?.carrierName || '--'}</div>
					</div>
					<div className={modules.code}>
						<span>运单号：</span>
						{currentItem?.waybillNum ?? ''}
					</div>
				</div>
				<div className={modules.closeBtn} onClick={() => onShow.off()}>
					收起
					<div className={modules.closeIcon}></div>
				</div>
			</div>
			<div className={modules.part}>
				<div style={{ padding: '12px 12px 12px 0' }}>
					<Table
						columns={columns}
						dataSource={pageOption?.data}
						loading={pageOption?.loading}
						pagination={{
							responsive: true,
							showSizeChanger: true,
							pageSize: pageOption.size,
							current: pageOption.page,
							total: pageOption.total,
							showTotal: total => `共${pageOption.total}条`,
							onChange: (page, size) => {
								setPageOption({
									page,
									size
								})
							}
						}}
					></Table>
				</div>
				<ScrollBar autoHide style={{ width: '310px', paddingTop: '12px' }}>
					<div className={modules.timeline}>
						{logisticsArr?.length > 0 ? (
							<Timeline mode={'left'} className={modules.myTimeLine}>
								{logisticsArr?.map((item: any, index: number) => {
									return (
										<Timeline.Item
											key={index}
											dot={
												// <CheckCircleFilled  />
												['已拒单', '已驳回'].includes(item?.trajectoryContent) ? (
													<CloseOutlined
														className={modules.dot}
														style={{
															backgroundColor: '#f03c3c',
															padding: '5px',
															transform:
																item.trajectoryType != 1 ? 'scale(0.6)' : 'scale(1)'
														}}
													/>
												) : (
													<CheckOutlined
														className={modules.dot}
														style={{
															padding: '5px',
															transform:
																item.trajectoryType != 1 ? 'scale(0.6)' : 'scale(1)'
														}}
													/>
												)
											}
										>
											<div>
												<div style={{ fontWeight: 600, width: '282px' }}>
													{item?.trajectoryContent}
												</div>
												<span style={{ color: '#666' }}>
													{item?.createdTime ? dayjs(item.createdTime).format('YYYY-MM-DD HH:mm:ss') : ''}
												</span>
											</div>
										</Timeline.Item>
									)
								})}
							</Timeline>
						) : (
							<NoData style={{ height: '400px' }}></NoData>
						)}
					</div>
				</ScrollBar>
			</div>
		</div>
	) : (
		<div className={modules.logisticsBtn}>
			<b>物流信息</b>
			<div className={modules.closeBtn} onClick={() => onShow.on()}>
				展开
				<div className={modules.closeIcon}></div>
			</div>
		</div>
	)
}
export default Index
