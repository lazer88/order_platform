import React, { ChangeEvent, useEffect, CSSProperties, useState } from '@shared/deps/react'
import { useBoolean } from '@shared/deps/ahooks'
import { Form, Input } from '@shared/deps/antd'
import { CN_RULES } from '@/const'
import { cx } from '@shared/deps'
import modules from './title-bar.module.scss'

interface FCP {
	className?: string
	label: string | JSX.Element
	name: string
	defaultSearchValue?: string
	placeholder?: string
	onSearch?: (e: string) => void
	extra?: JSX.Element
	style?: CSSProperties
	myChildren?: JSX.Element
}

const Index: React.FC<Partial<FCP>> = props => {
	const [form] = Form.useForm()

	const onSubmit = () => {
		form.validateFields()
			.then(params => {
				props.onSearch?.(params.search)
			})
			.catch(() => {})
	}

	useEffect(() => {
		form.setFieldValue('search', props.defaultSearchValue)
	}, [props])
	return (
		<div className={cx(modules.title_content, props.className)} style={props.style}>
			<div className="title-left">
				<div className="name">{props.label ?? props.name}</div>
				<span className="search-input" style={{ display: !!props.onSearch ? 'block' : 'none' }}>
					<Form form={form} component={!props.onSearch ? false : undefined}>
						<Form.Item name="search" rules={CN_RULES}>
							<Input.Search
								placeholder={props.placeholder || `查询${props.label}`}
								allowClear
								onSearch={onSubmit}
								enterButton
							/>
						</Form.Item>
					</Form>
				</span>
				<span style={{ display: !!props.myChildren ? 'block' : 'none' ,marginLeft: 8}}>{props.myChildren}</span>
			</div>
			{props.extra ? <div className="title-right">{props.extra}</div> : null}
		</div>
	)
}

export default Index
