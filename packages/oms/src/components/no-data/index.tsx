import noData from '@/assets/images/icons/noData.png'
import modules from './index.module.scss'
import { CSSProperties } from '@shared/deps/react'

interface props {
	style?: any
	tips?: string
	tipsStyle?: CSSProperties
}
const Index = ({ style, tips = '暂无数据', tipsStyle }: props) => {
	return (
		<div className={modules.noData} style={style}>
			<div style={{ marginBottom: '24px' }}>
				<img src={noData} />
			</div>
			<div style={{ fontSize: 16, color: '#333333', fontWeight: 'bold', ...tipsStyle }}>{tips}</div>
		</div>
	)
}

export default Index
