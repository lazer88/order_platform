import React, { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Space, Typography, Pagination, Spin, App } from 'antd'
import { useMemoizedFn, useSetState } from 'ahooks'
import { getMessagePage, setMessageReadById, setAllMessageRead } from '@/api/notice/message'
import { ACTION, CleanUpIcon } from '../../config'
import { pagination as defaultPagination, ADMIN_BASE_PATH } from '@/const'
import { Location } from '../../interface'
import { Columns, State } from './interface'
import Template from '@/components/template'
import Empty from '@/components/empty'
import style from './style.module.scss'
import ScrollBar from '@/components/scroll-bar'
import eventBus from '@/utils/react-bus'
import dayjs from 'dayjs'
import cx from 'classnames'

const Index: React.FC<Partial<{ onCountChange: () => void }>> = props => {
	const navigate = useNavigate()
	const { state: History } = useLocation() as Location
	const { message } = App.useApp()
	const [state, setState] = useSetState<Partial<State>>({})

	const onAllRead = useMemoizedFn(() => {
		if (state.disabled?.all) {
			message.error('请勿重复点击')
		} else {
			setState({ disabled: { ...state.disabled, all: true } })
			setAllMessageRead()
				.then(() => {
					init()
					eventBus.$emit('notice:count:change')
					props.onCountChange?.()
				})
				.finally(() => setState({ disabled: { ...state.disabled, all: false } }))
		}
	})

	const onView = useMemoizedFn((record: Partial<Columns>) => {
		const { id = 0, url = '', paramValue = '{}' } = record
		if (state.disabled?.[id]) {
			message.error('请勿重复点击')
		} else {
			setState({ disabled: { ...state.disabled, [id]: true } })
			setMessageReadById(id)
				.then(() => {
					if (url === '/approval') {
						const params = JSON.parse(paramValue)
						const { myCreated, businessSector } = params
						const state = {
							formData: {
								businessSector,
								tabs: myCreated === 'true' ? 'create' : 'approval'
							}
						}
						navigate(`${ADMIN_BASE_PATH}${url}`, { state })
					} else {
						const state = JSON.parse(paramValue)
						if (state instanceof Object) {
							navigate(`${ADMIN_BASE_PATH}${url}`, { state })
						}
					}
				})
				.finally(() => setState({ disabled: { ...state.disabled, [id]: false } }))
		}
	})

	const onQuery = useMemoizedFn((params: object, state: Partial<State>, history: object = {}) => {
		setState({ ...state, loading: true })
		getMessagePage(params)
			.then(({ data }) => {
				const { records, total } = data ?? {}
				// setState({ records, total })
			})
			.finally(() => setState({ loading: false }))
		eventBus.$emit('update-sub-menu', { ...History, [ACTION.MESSAGE]: history })
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const pagination = { page: state.pagination?.size === size ? page : 1, size }
		const params = pagination
		onQuery(params, { pagination }, { pagination, params })
	})

	const init = useMemoizedFn(() => {
		const { pagination = defaultPagination, params = pagination } = History?.[ACTION.MESSAGE] ?? {}
		onQuery(params, { pagination }, History?.[ACTION.MESSAGE])
		props.onCountChange?.()
	})

	useEffect(init, [])

	return (
		<Spin wrapperClassName={style.container} spinning={state.loading}>
			<Template
				open={!!state.records?.length}
				fillers={
					<div className={style.empty}>
						<Empty />
					</div>
				}
			>
				<div className={style.wrapper}>
					<div className={style.content}>
						<Typography.Link onClick={onAllRead}>
							<Space size={8}>
								<CleanUpIcon />
								全部已读
							</Space>
						</Typography.Link>
						<ScrollBar className={style.scroll}>
							<ul className={style.list}>
								{state.records?.map((item, index) => {
									const { isUnread, createdTime, messageTitle, messageContent } = item
									return (
										<li className={style.item} key={index}>
											<Typography.Text
												className={cx(style.time, { [style.unread]: isUnread })}
												type="secondary"
											>
												{dayjs(createdTime).format('YYYY-MM-DD')}
											</Typography.Text>
											<div className={style.content} onClick={() => onView(item)}>
												<div className={style.title}>{messageTitle}</div>
												<div className={style.text}>{messageContent}</div>
											</div>
										</li>
									)
								})}
							</ul>
						</ScrollBar>
					</div>
					<Pagination
						className={style.pagination}
						current={state.pagination?.page}
						pageSize={state.pagination?.size}
						total={state.total}
						showQuickJumper
						showTotal={total => `共 ${total} 条`}
						onChange={onPaginationChange}
					/>
				</div>
			</Template>
		</Spin>
	)
}

export default React.memo(Index)
