import { ReactNode, Key, CSSProperties } from '@shared/deps/react'
import { Row, Col, Tooltip } from '@shared/deps/antd'
import modules from './index.module.scss'

export type FormDatasColumns = {
	label: string | ReactNode
	value: string
	span?: number
	render?: (value: any, state: { [key: string]: ReactNode }) => ReactNode
	click?: Function
	valueStyle?: CSSProperties
	labelStyle?: any
}[]

const FormDatas = ({ columns, datas }: { columns: FormDatasColumns; datas?: Record<string, ReactNode> }) => {
	return (
		<div className={modules.approve}>
			<Row className="form-content">
				{datas &&
					columns
						.filter(e => (e.render ? e.render(datas?.[e.value], datas) : datas?.[e.value]))
						.map(({ label, value, span, render, click, valueStyle, labelStyle }, index) => {
							return (
								<Col className="form-item" xl={span || 12} xxl={span || 8} key={index}>
									<span className="item-label" style={labelStyle}>{label}</span>
									<div className="item-value" style={valueStyle} onClick={() => click && click()}>
										{datas && (render ? render(datas[value], datas) : datas[value])}
									</div>
								</Col>
							)
						})}
			</Row>
		</div>
	)
}
export { FormDatas }
