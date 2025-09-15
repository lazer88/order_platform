import { ReactNode, Key, CSSProperties } from '@shared/deps/react'
import { Row, Col, Tooltip } from '@shared/deps/antd'
import modules from './index.module.scss'

export type FormDatasColumns = {
	label: string
	value: string
	span?: number
	render?: (value: any, state: { [key: string]: any }) => ReactNode
	hidden?: boolean
	highlight?: boolean
	click?: Function
}[]

const FormDetail = ({
	columns,
	datas,
	labelStyle,
	valueStyle
}: {
	columns: FormDatasColumns
	datas?: Record<string, ReactNode>
	labelStyle?: CSSProperties
	valueStyle?: CSSProperties
}) => {
	return (
		<div className={modules.approve}>
			<Row className="form-content">
				{datas &&
					columns
						?.filter(e => (e.render ? e.render(datas?.[e.value], datas) : datas?.[e.value]) && !e.hidden)
						?.map(({ label, value, span, render, click, highlight }, index) => {
							return (
								<Col className="form-item" xl={span || 12} xxl={span || 8} key={index} style={{ backgroundColor: highlight ? '#fdebeb' : '' }}>
									<span className="item-label" style={labelStyle}>
										{label}
									</span>
									<div className="item-value" style={{ ...valueStyle }} onClick={() => click && click()}>
										{datas && (render ? render(datas[value], datas) : datas[value])}
									</div>
								</Col>
							)
						})}
			</Row>
		</div>
	)
}
export { FormDetail }
