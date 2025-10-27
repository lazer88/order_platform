import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { Timeline } from '@shared/deps/antd'
import recordIcon from '@/assets/images/icons/recordIcon.png'
import modules from './index.module.scss'
import dayjs from '@shared/deps/dayjs'
import { IOrderDeliveryInfoCancelProgressDTOList } from '@/interface/send-out-goods/cancel-delivery'

type props = {
	progressList: IOrderDeliveryInfoCancelProgressDTOList[]
}
const CancelTimeline = (props: props) => {
	const { progressList } = props
	console.log('progressList', progressList)

	return (
		<div className={modules.record}>
			<div className={modules.body}>
				<Timeline mode={'left'} className={modules.myTimeLine}>
					{progressList.map((item, index: number) => {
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
									item.content.includes('失败') ? (
										<CloseOutlined
											className={modules.dot}
											style={{
												backgroundColor: '#f03c3c',
												padding: '5px',
												transform: 'scale(1)'
											}}
										/>
									) : (
										<CheckOutlined
											className={modules.dot}
											style={{
												padding: '5px',
												transform: 'scale(1)'
											}}
										/>
									)
								}
							>
								<div style={{ fontWeight: 600, color: '#333' }}> {item.content}</div>
								{/* <p style={{ color: '#666' }}> {item?.nodeDescription}</p> */}
							</Timeline.Item>
						)
					})}
				</Timeline>
			</div>
		</div>
	)
}

export default CancelTimeline
