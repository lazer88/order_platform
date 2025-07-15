import { Row, Col, Space } from '@shared/deps/antd'
import modules from '../plan/detail/index.module.scss'

interface Props {
	baseConf: ConfItem[]
	headData: any
	span?: number
}
interface ConfItem {
	value: string
	title: string
	render: (e: any) => void
}
const Index = (props: Props) => {
	const { baseConf, headData } = props
	return (
		<Row className={modules['header-cont']}>
			{baseConf.map(({ value, title, render }, index) => (
				<Col
					span={props?.span || (title == '客户名称' ? 5 : title == '创建时间' ? 4 : 3)}
					key={index}
					className={`${modules.item} ${index == baseConf.length - 1 ? '' : modules.line}`}
				>
					<div className={modules.title}>{title}</div>
					<div className={modules.cont}>
						{headData && (render ? render(headData[value]) : headData[value])}
					</div>
				</Col>
			))}
		</Row>
	)
}
export default Index
