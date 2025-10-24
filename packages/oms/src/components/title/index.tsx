import React from 'react'
import style from './style.module.scss'
import cx from 'classnames'
import { Typography } from 'antd'

interface FCP {
	className: string
	message: React.ReactNode
	addonAfter: React.ReactNode
	style: React.CSSProperties
}

const Index: React.FC<Partial<FCP>> = props => {
	return (
		<div className={cx(style.title, props.className)} style={props.style}>
			<Typography.Text strong>{props.message}</Typography.Text>
			{props.addonAfter}
		</div>
	)
}

export default React.memo(Index)
