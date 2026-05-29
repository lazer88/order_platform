import React, { useEffect, useState } from 'react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Button, Badge } from 'antd'
import { BellOutlined } from '@ant-design/icons'
import { useMemoizedFn } from 'ahooks'
import { getNoticeUnreadCount } from '@/api/notice'
import { getMessageUnreadCount } from '@/api/notice/message'
import { Link } from 'react-router-dom'
import { eventBus } from '@/utils'

const Index: React.FC = () => {
	const [count, setCount] = useState(0)

	const onCountChange = useMemoizedFn(() => {
		const list = [getMessageUnreadCount(), getNoticeUnreadCount()]
		setTimeout(onCountChange, 1000 * 60 * 10)
		Promise.all(list).then(list => {
			const [message, notice] = list.map(({ data }) => data)
			const count = notice ?? 0
			setCount(count)
		})
	})

	const init = useMemoizedFn(() => {
		onCountChange()
		eventBus.$on('notice:count:change', onCountChange)
	})

	useEffect(init, [])

	return (
		<Badge size="small" count={count}>
			<Link to={toPath('/notice')} target="notice">
				<Button type="link" size="small" icon={<BellOutlined />}>
					消息/公告
				</Button>
			</Link>
		</Badge>
	)
}

export default React.memo(Index)
