import React from '@shared/deps/react'
import modules from './index.module.scss'
import { Timeline } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
type props = {
	trendData: any
	hiddenDesc?: boolean
}
export default function timeline({ trendData, hiddenDesc }: props) {
	return (
		<div className={modules.body}>
			<Timeline mode={'left'} className={modules.myTimeLine}>
				{trendData?.map((item: any, index: number) => {
					return (
						<Timeline.Item
							key={index}
							label={
								<span style={{ width: '130px' }}>
									{item?.createdTime ? dayjs(item?.createdTime).format('YYYY-MM-DD HH:mm:ss') : ''}
								</span>
							}
							dot={
								// <CheckCircleFilled  />
								['已拒单', '已驳回'].includes(item?.trajectoryContent ?? '') ? (
									<CloseOutlined
										className={modules.dot}
										style={{
											backgroundColor: '#f03c3c',
											padding: '5px',
											transform: item?.trajectoryType != 1 ? 'scale(0.7)' : 'scale(1)'
										}}
									/>
								) : (
									<CheckOutlined
										className={modules.dot}
										style={{
											padding: '5px',
											transform: item?.trajectoryType != 1 ? 'scale(0.7)' : 'scale(1)'
										}}
									/>
								)
							}
						>
							<div style={{ fontWeight: 600 }}> {item?.trajectoryContent ?? ''}</div>
							{hiddenDesc ? '' : <p> {item?.nodeDescription ?? ''}</p>}
						</Timeline.Item>
					)
				})}
			</Timeline>
		</div>
	)
}
