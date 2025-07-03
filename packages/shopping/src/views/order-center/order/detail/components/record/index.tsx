import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { Timeline } from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'
import recordIcon from '@/assets/images/icons/recordIcon.png'
import modules from './record.module.scss'
import dayjs from '@shared/deps/dayjs'

type props = {
	trendData: any
}
export default function index(props: props) {
	const { trendData } = props
	console.log('trendData', trendData)

	return (
		<div className={modules.record}>
			<div className={modules.title}>
				<img src={recordIcon} className={modules.pic} />
				<span className={modules.txt}>订单轨迹</span>
			</div>
			<div className={modules.body}>
				<Timeline mode={'left'} className={modules.myTimeLine}>
					{trendData.map((item: any, index: number) => {
						return (
							<Timeline.Item
								key={index}
								label={
									<span style={{ width: '130px' }}>
										{dayjs(item.createdTime).format('YYYY-MM-DD HH:mm:ss')}
									</span>
								}
								dot={
									// <CheckCircleFilled  />
									item.trajectoryContent == '已拒单' ? (
										<CloseOutlined
											className={modules.dot}
											style={{
												backgroundColor: '#f03c3c',
												padding: '5px',
												transform: item.trajectoryType != 1 ? 'scale(0.7)' : 'scale(1)'
											}}
										/>
									) : (
										<CheckOutlined
											className={modules.dot}
											style={{
												padding: '5px',
												transform: item.trajectoryType != 1 ? 'scale(0.7)' : 'scale(1)'
											}}
										/>
									)
								}
							>
								<div style={{ fontWeight: 600, color: '#666' }}> {item.trajectoryContent}</div>
								<p style={{ color: '#666' }}> {item?.nodeDescription}</p>
							</Timeline.Item>
						)
					})}
				</Timeline>
			</div>
		</div>
	)
}
