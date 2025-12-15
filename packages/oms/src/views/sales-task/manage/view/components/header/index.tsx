import React from 'react'
import { Space, Tag, Typography } from 'antd'
import { info, SALES_TASK_STATUS, SALES_TASK_STATUS_COLOR } from './config'
import { FCP } from './interface'
import { dict } from '../../config'
import style from './style.module.scss'

const Index: React.FC<Partial<FCP>> = props => {
	const { name, status = SALES_TASK_STATUS.NOT_ISSUED } = props
	return (
		<Space className={style.header} size="middle" direction="vertical">
			<Space size="middle">
				<Typography.Text className={style.title}>{name}</Typography.Text>
				<Tag color={SALES_TASK_STATUS_COLOR[status]}>{dict.sales_task_status?.[status]}</Tag>
			</Space>
			<div className={style.info}>
				{info.map(item => {
					const { title, key, render } = item
					const value = props[key as keyof FCP]
					return (
						<Space className={style.item} size="middle" direction="vertical" key={key}>
							<Typography.Text className={style.item_title} type="secondary">
								{title}
							</Typography.Text>
							<Typography.Text className={style.item_content}>{render?.(value) ?? value}</Typography.Text>
						</Space>
					)
				})}
			</div>
		</Space>
	)
}

export default React.memo(Index)
