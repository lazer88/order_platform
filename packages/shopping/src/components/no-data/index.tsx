import noData from '@/assets/images/nodata.png'
import modules from './index.module.scss'
interface props {
	style?: any
}
const Index = (props: props) => {
	return (
		<div className={modules.noData} style={props?.style}>
			<div style={{ marginBottom: '24px' }}>
				<img src={noData} style={{ width: '100%', transform: 'scale(0.8)', height: props?.style?.height }} />
			</div>
			<div style={{ fontSize: 16, color: '#333333', fontWeight: 'bold' }}>暂无数据</div>
		</div>
	)
}

export default Index
