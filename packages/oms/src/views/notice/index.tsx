import React, { useCallback, useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn, useSetState } from 'ahooks'
import { Badge, Tabs } from 'antd'
import { getNoticeUnreadCount } from '@/api/notice'
import { getMessageUnreadCount } from '@/api/notice/message'
import { Location } from './interface'
import { ACTION, title, icon } from './config'
import Message from './components/message'
import Notice from './components/notice'
import eventBus from '@/utils/react-bus'
import style from './style.module.scss'

const Index: React.FC = () => {
	const { state: History } = useLocation() as Location
	const [count, setCount] = useSetState<Partial<Record<ACTION, number>>>({})

	const getLabel = useCallback(
		(key: ACTION) => {
			return (
				<div className={style.title}>
					<Badge count={count[key]}>
						<span className={style.icon}>{React.createElement(icon[key])}</span>
					</Badge>
					<span className={style.name}>{title[key]}</span>
				</div>
			)
		},
		[count]
	)

	const onChange = useMemoizedFn((activeKey: string) => {
		eventBus.$emit('update-sub-menu', { activeKey })
	})

	const onCountChange = useMemoizedFn(() => {
		const list = [getMessageUnreadCount(), getNoticeUnreadCount()]
		Promise.all(list).then(list => {
			const [message, notice] = list.map(({ data }) => data)
			setCount({ [ACTION.MESSAGE]: message, [ACTION.NOTICE]: notice })
		})
	})

	const items = useMemo(() => {
		return [
			{
				label: getLabel(ACTION.MESSAGE),
				key: ACTION.MESSAGE,
				children: <Message onCountChange={onCountChange} />
			},
			{
				label: getLabel(ACTION.NOTICE),
				key: ACTION.NOTICE,
				children: <Notice onCountChange={onCountChange} />
			}
		]
	}, [getLabel])

	return (
		<Tabs
			activeKey={History?.activeKey}
			className={style.tabs}
			popupClassName=""
			tabPosition="left"
			items={items}
			onChange={onChange}
		/>
	)
}

export default React.memo(Index)
