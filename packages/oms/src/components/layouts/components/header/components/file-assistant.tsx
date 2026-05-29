import React, { useEffect, useMemo, useRef } from 'react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useNavigate } from 'react-router-dom'
import { Badge, Button } from 'antd'
import { useMemoizedFn, useSetState } from 'ahooks'
import { ACTION, FileUploadManager, FileDownloadManager } from '@/views/file-assistant'
import Icon, { CustomIconComponentProps } from '@ant-design/icons/lib/components/Icon'
import _ from 'lodash'

const FolderOpenTwoTone = (props: Partial<CustomIconComponentProps>) => {
	const component = () => (
		<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path
				d="M3 7V14C3 15.1046 3.89543 16 5 16H15C16.1046 16 17 15.1046 17 14V9C17 7.89543 16.1046 7 15 7H11M3 7V6C3 4.89543 3.89543 4 5 4H7.92963C8.59834 4 9.2228 4.3342 9.59373 4.8906L11 7M3 7H11"
				stroke="white"
				strokeWidth="1.5"
			/>
		</svg>
	)
	return <Icon component={component} {...props} />
}

const Index: React.FC = () => {
	const navigate = useNavigate()
	const fileUploadManagerRef = useRef(FileUploadManager.getInstance())
	const fileDownloadManagerRef = useRef(FileDownloadManager.getInstance())
	const [count, setCount] = useSetState<{ upload: number; download: number }>({ upload: 0, download: 0 })

	const init = useMemoizedFn(() => {
		const onUploadCountChange = _.throttle((count: number) => setCount({ upload: count }), 1000)
		const onDownloadCountChange = _.throttle((count: number) => setCount({ download: count }), 1000)
		const fileUploadManagerUnsubscribe = fileUploadManagerRef.current.subscribe({ onUploadCountChange })
		const fileDownloadManagerUnsubscribe = fileDownloadManagerRef.current.subscribe({ onDownloadCountChange })
		return () => {
			fileUploadManagerUnsubscribe()
			fileDownloadManagerUnsubscribe()
		}
	})

	useEffect(init, [])

	return (
		<Badge count={Object.values(count).reduce((a, b) => a + b, 0)} size={'small'}>
			<Button
				type="text"
				size="small"
				icon={<FolderOpenTwoTone />}
				style={{ color: 'white' }}
				onClick={() => navigate(toAdminPath('/file-assistant'))}
			>
				文件助手
			</Button>
		</Badge>
	)
}

export default React.memo(Index)
