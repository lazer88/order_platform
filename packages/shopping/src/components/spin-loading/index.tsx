import { Spin } from '@shared/deps/antd'
import modules from './index.module.scss'

interface props {
	style?: any
}
const Index = (props: props) => {
	return (
		<div className={modules.spin}>
			<Spin size="large" />
		</div>
	)
}
export default Index
