import React, { useEffect, useState } from 'react'
import { Button, Badge } from 'antd'
import { BellOutlined } from '@ant-design/icons'
import { useMemoizedFn } from 'ahooks'
import { getNoticeUnreadCount } from '@/api/notice'
import { getMessageUnreadCount } from '@/api/notice/message'
import { useNavigate } from 'react-router-dom'

const Index: React.FC = () => {
	const navigate = useNavigate()
	const [count, setCount] = useState(0)
	const init = useMemoizedFn(() => {
		const list = [getMessageUnreadCount(), getNoticeUnreadCount()]
		setTimeout(init, 1000 * 60 * 10)
		Promise.all(list).then(list => {
			const [message, notice] = list.map(({ data }) => data)
			const count = (message ?? 0) + (notice ?? 0)
			setCount(count)
		})
	})

	useEffect(init, [])

	return (
		<Badge size="small" count={count}>
			<Button
				type="text"
				size="small"
				icon={<BellOutlined />}
				style={{ color: 'white' }}
				onClick={() => navigate('/admin/notice')}
			>
				消息/公告
			</Button>
		</Badge>
	)
}

export default React.memo(Index)
