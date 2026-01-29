import React, { ReactNode } from '@shared/deps/react'
import { FCP, ChildrenFCP, Schema } from './interface'
import { formatTime, toPrice } from '@/utils/common'
import file from './components/file'
import modules from './style.module.scss'
import TitleBar from '../title-bar'

const Index: React.FC<FCP> = props => {
	const { span = 24, labelWidth = 110, schema, data, noDrawEmpty, widgets: widgetCustom } = props

	const title: React.FC<{ value: ReactNode; schema: Schema }> = ({ value, schema }) => (
		<TitleBar label={schema.title} style={{ marginBottom: 0 }} />
	)

	const price: React.FC<{ value: number }> = ({ value }) => <span className={modules.price}>¥ {toPrice(value)}</span>

	const date: React.FC<{ value: number }> = ({ value }) => <>{formatTime(value)}</>

	const empty: React.FC<{ value: any }> = ({ value }) => <>{value?.toString() || '--'}</>

	const defaultWidgets: Record<string, React.FC<ChildrenFCP>> = {
		title,
		file,
		price,
		date,
		empty
	}

	const widgets = { ...defaultWidgets, ...widgetCustom }

	const list = Object.keys(schema)
		.filter(key => !schema[key].hide)
		.filter(key => {
			const { widget = 'empty' } = schema[key]
			const value = data?.[key]
			return ['title'].includes(widget) || !!(value instanceof Array ? value.length : value) || !noDrawEmpty
		})

	return (
		<div className={`ant-row ${modules.descriptions}`}>
			{list.map(key => {
				const { title, widget = 'empty', render, titleHide, style } = schema[key]
				const value = data?.[key]
				const Elements = widgets[widget] || empty
				const content = render ? (
					render(value, data)
				) : (
					<Elements value={value} data={data} schema={schema[key]} />
				)
				return (
					<div className={`ant-col ant-col-${schema[key].span || span}`} style={style} key={key}>
						{titleHide ? (
							<></>
						) : (
							<label
								className="descriptions-label"
								style={{ width: schema[key].labelWidth || labelWidth }}
							>
								{title}
							</label>
						)}
						<div
							className="descriptions-content"
							style={{ width: `calc(100% - ${schema[key].labelWidth || labelWidth}px)` }}
						>
							{content}
						</div>
					</div>
				)
			})}
		</div>
	)
}

export type { FCP as TEXT_INFO_FCP }

export default Index
