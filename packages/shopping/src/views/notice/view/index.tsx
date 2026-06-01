import useLocation from '@/hooks/use-location'
import React, { useRef, useEffect, useMemo } from 'react'
import { getUserNoticeInfo, setNoticeRead } from '@/api/notice'
import { useMemoizedFn, useSetState } from 'ahooks'

import { Location, State } from './interface'
import { App, Button, Divider, Popover, Space, Spin, Tag } from 'antd'
import { DownloadOutlined, EyeOutlined } from '@ant-design/icons'
import { dict } from '../components/notice/config'
import { MAX_PREVIEW_SIZE } from '@shared/src/components/file-preview/config'
import { FileDownloadManager } from '@/views/file-assistant'
import { STATUS, STATUS_COLOR, FileIcon } from './config'
import { getFileSize } from './util'
import { eventBus } from '@/utils/common'
import ScrollBar from '@/components/scroll-bar'
import Template from '@/components/template'
import FilePreview from '@shared/src/components/file-preview'
import Title from '@oms/components/title'
import style from './style.module.scss'
import dayjs from 'dayjs'

const Index: React.FC = () => {
	const fileDownloadManagerRef = useRef(FileDownloadManager.getInstance())
	const { state: History } = useLocation() as Location
	const { message } = App.useApp()
	const [state, setState] = useSetState<Partial<State>>({ loading: true })

	const tag = useMemo(() => {
		const { status } = state.record ?? {}
		if (status === STATUS.ENDED) {
			return <Tag color={STATUS_COLOR[status]}>{dict.notice_announcement_status?.[status]}</Tag>
		}
	}, [state.record?.status])

	const onView = useMemoizedFn(async (record: Partial<{ name: string; ossUrl: string }>) => {
		const { ossUrl } = record
		if (ossUrl) {
			setState({ preview: { ...state.preview, [ossUrl]: { disabled: true } } })
			try {
				const size = await getFileSize(ossUrl)
				if (size <= MAX_PREVIEW_SIZE) {
					setState({ preview: { ...state.preview, [ossUrl]: { open: true, size } } })
				} else {
					throw new Error('文件过大，无法预览')
				}
			} catch (err: any) {
				message.error(err.message)
				setState({ preview: { ...state.preview, [ossUrl]: void 0 } })
			}
		} else {
			message.error('附件加载错误')
		}
	})

	const onDownload = useMemoizedFn((record: Partial<{ name: string; ossUrl: string }>) => {
		const { name: fileName, ossUrl } = record
		if (ossUrl) {
			fileDownloadManagerRef.current.create([{ fileName, ossUrl }])
		} else {
			message.error('附件加载错误')
		}
	})

	const onCancel = useMemoizedFn(() => {
		eventBus.$emit('closeCurrentPage')
	})

	const init = useMemoizedFn(() => {
		const { id = 0, status } = History ?? {}
		const params = {
			announcementId: id,
			platform: 3
		}
		Promise.all([getUserNoticeInfo(params), setNoticeRead(params)])
			.then(([{ data }]) => {
				eventBus.$emit('notice:count:change')
				setState({ record: { ...data, status } })
			})
			.finally(() => setState({ loading: false }))
	})

	useEffect(init, [])

	return (
		<Spin spinning={state.loading}>
			<div className={style.wrapper}>
				<ScrollBar className={style.scroll} innerClassName={style.inner}>
					<div className={style.header}>
						<div className={style.title}>
							<Popover content={state.record?.title}>
								<span className={style.name}>{state.record?.title}</span>
							</Popover>
							{tag}
						</div>
						<div className={style.code}>{state.record?.code}</div>
					</div>
					<Divider style={{ margin: 0 }} />
					<div className={style.content} dangerouslySetInnerHTML={{ __html: state.record?.content ?? '' }} />
					<div className={style.time}>
						发布时间：{dayjs(state.record?.releaseTime).format('YYYY-MM-DD HH:mm:ss')}
					</div>
					<Template open={!!state.record?.files?.length}>
						<Divider style={{ margin: 0 }} />
						<Title message="附件下载" />
						<ul className={style.files}>
							{state.record?.files?.map((item, index) => {
								const { name = '', ossUrl = '' } = item
								return (
									<li className={style.item} key={index}>
										<div className={style.content}>
											<FileIcon />
											<span className={style.name}>{name}</span>
										</div>
										<Space size={8}>
											<Button
												type={'link'}
												size={'small'}
												disabled={state.preview?.[ossUrl]?.disabled}
												icon={<EyeOutlined />}
												onClick={() => onView(item)}
											/>
											<Button
												type={'link'}
												size={'small'}
												icon={<DownloadOutlined />}
												onClick={() => onDownload(item)}
											/>
											<FilePreview
												open={state.preview?.[ossUrl]?.open}
												fileName={name}
												ossUrl={ossUrl}
												size={state.preview?.[ossUrl]?.size}
												onCancel={() =>
													setState({ preview: { ...state.preview, [ossUrl]: void 0 } })
												}
											/>
										</Space>
									</li>
								)
							})}
						</ul>
					</Template>
				</ScrollBar>
				<Divider size={'middle'} />
				<div className={style.actions}>
					<Button type="primary" onClick={onCancel}>
						关闭
					</Button>
				</div>
			</div>
		</Spin>
	)
}

export default React.memo(Index)
