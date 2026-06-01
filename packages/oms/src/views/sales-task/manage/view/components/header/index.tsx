import useLocation from '@/hooks/use-location'
import React from 'react'
import { Space, Tag, Typography } from 'antd'
import { info, SALES_TASK_STATUS, SALES_TASK_STATUS_TYPE } from './config'
import { dict } from '../../config'

import { Columns } from '../../../interface'
import style from './style.module.scss'

const Index: React.FC = () => {
	const { state: History } = useLocation()
	const { name, status = SALES_TASK_STATUS.NOT_ISSUED } = (History as Partial<Columns>) ?? {}
	return (
		<Space className={style.header} size="middle" direction="vertical">
			<Space size="middle">
				<Typography.Text className={style.title}>{name}</Typography.Text>
				<Tag color={SALES_TASK_STATUS_TYPE[status]}>{dict.sales_quota_status?.[status]}</Tag>
			</Space>
			<div className={style.info}>
				{info.map((item, index) => {
					const { title, key, render } = item
					const value = History?.[key as keyof Columns]
					return (
						<Space className={style.item} size="middle" direction="vertical" key={index}>
							<Typography.Text className={style.item_title} type="secondary">
								{title}
							</Typography.Text>
							<Typography.Text className={style.item_content}>
								{render?.(value, History) ?? value}
							</Typography.Text>
						</Space>
					)
				})}
			</div>
		</Space>
	)
}

export default React.memo(Index)
