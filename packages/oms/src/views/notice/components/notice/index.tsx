import useLocation from '@/hooks/use-location'
import React, { useEffect, useMemo } from 'react'

import { useMemoizedFn, useSetState } from 'ahooks'
import { Badge, Tabs } from 'antd'
import { dict } from './config'
import { ACTION } from '../../config'
import { Location } from '../../interface'
import Content from './content'
import eventBus from '@/utils/react-bus'
import style from './style.module.scss'
import { getNoticeTypeCount } from '@/api/notice'
import { CountColumns } from './interface'

const Index: React.FC<Partial<{ onCountChange: () => void }>> = props => {
	const { state: History } = useLocation() as Location
	const [count, setCount] = useSetState<Partial<Record<string, number>>>({})

	const onChange = useMemoizedFn((activeKey: string) => {
		eventBus.$emit('update-sub-menu', { ...History, [ACTION.NOTICE]: { ...History?.[ACTION.NOTICE], activeKey } })
	})

	const onCountChange = useMemoizedFn(() => {
		const params = {
			platform: 2
		}
		getNoticeTypeCount<Partial<CountColumns>[]>(params).then(({ data }) => {
			const { notice_announcement_type = [] } = dict.map
			const count = notice_announcement_type.reduce<Partial<Record<string, number>>>((pre, cur) => {
				const { value } = cur
				const { unreadCount = 0 } = data.find(item => item.type === value) || {}
				pre[value] = unreadCount
				return pre
			}, {})
			setCount(count)
		})
		props.onCountChange?.()
	})

	const items = useMemo(() => {
		const { notice_announcement_type = [] } = dict.map
		const total = Object.values(count).reduce((pre = 0, cur = 0) => pre + cur, 0)
		return notice_announcement_type.reduce<any>(
			(pre, cur) => {
				const { label, value } = cur
				pre.push({
					label: (
						<Badge count={count[value]} size="small">
							{label}
						</Badge>
					),
					key: value,
					children: <Content type={value as unknown as string} onCountChange={onCountChange} />
				})
				return pre
			},
			[
				{
					label: (
						<Badge count={total} size="small">
							全部
						</Badge>
					),
					key: '',
					children: <Content onCountChange={onCountChange} />
				}
			]
		)
	}, [count])

	useEffect(onCountChange, [])

	return (
		<Tabs
			activeKey={History?.[ACTION.NOTICE]?.activeKey}
			className={style.tabs}
			items={items}
			onChange={onChange}
		/>
	)
}

export default React.memo(Index)
