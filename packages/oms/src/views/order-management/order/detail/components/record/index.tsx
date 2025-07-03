import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { Timeline } from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'
import timeline from '@/assets/images/icons/timeline.png'
import modules from './record.module.scss'
import dayjs from '@shared/deps/dayjs'
import { listOrderInfoTrajectory } from '@/api/order-management/order/order-detail'

type props = {
	trendData: any
}
export default function index(props: props) {
	const { trendData } = props

	return (
		<div className={modules.record}>
			{/* <div className={modules.title}>
				<img src={timeline} className={modules.pic} />
				<span className={modules.txt}>订单轨迹</span>
			</div> */}
			<div className={modules.body}>
				<Timeline mode={'left'}>
					{trendData?.map((item: any, index: number) => {
						return (
							<Timeline.Item
								key={index}
								label={
									<span style={{ width: '130px' }}>
										{dayjs(item.createdTime).format('YYYY-MM-DD HH:mm:ss')}
									</span>
								}
								dot={
									item?.trajectoryContent?.includes('取消') ||
									item?.trajectoryContent?.includes('拒单') ? (
										<CloseOutlined
											className={modules.err}
											style={{
												padding: '3px',
												transform: item.trajectoryType != 1 ? 'scale(0.7)' : 'scale(1.1)'
											}}
										/>
									) : (
										<CheckOutlined
											className={modules.dot}
											style={{
												padding: '3px',
												transform: item.trajectoryType != 1 ? 'scale(0.7)' : 'scale(1.1)'
											}}
										/>
									)
								}
							>
								<div style={{ fontWeight: 600 }}> {item.trajectoryContent}</div>
								<p style={{ width: '500px' }}> {item?.nodeDescription}</p>
							</Timeline.Item>
						)
					})}
				</Timeline>
			</div>
		</div>
	)
}
