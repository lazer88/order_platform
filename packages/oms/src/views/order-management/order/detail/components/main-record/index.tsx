import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
import modules from './record.module.scss'

type props = {
	trendData: any
}
export default function index(props: props) {
	const { trendData } = props

	return (
		<div className={modules['main-record']}>
			<div className={modules.body}>
				{trendData?.map((item: any, index: number) => {
					return (
						<div className={modules.item} key={index}>
							{index !== 0 && <span className={modules.line}></span>}
							{item?.trajectoryContent?.includes('取消') || item?.trajectoryContent?.includes('拒单') ? (
								<CloseOutlined className={modules.dot} style={{ backgroundColor: '#f03c3c', padding: '2px', fontSize: '10px' }} />
							) : (
								<CheckOutlined
									className={index < trendData.length - 1 ? modules.dot : modules.last}
									style={{
										padding: '3px',
										transform: index < trendData.length - 1 ? 'scale(0.7)' : 'scale(0.6)'
									}}
								/>
							)}
							<span className={modules.txt}>{item.trajectoryContent}</span>
						</div>
					)
				})}
			</div>
		</div>
	)
}
