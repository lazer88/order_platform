import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect } from 'react'

import { useMemoizedFn, useSetState } from 'ahooks'
import { App, Divider, Form, Input, Pagination, Popover, Select, Space, Spin, Typography } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { State } from './interface'
import { getNoticePage, setAllNoticeRead } from '@/api/notice'
import { pagination as defaultPagination } from '@/const'
import { Location } from '../../interface'
import { ACTION, CleanUpIcon } from '../../config'
import Template from '@/components/template'
import ScrollBar from '@/components/scroll-bar'
import Empty from '@/components/empty'
import eventBus from '@/utils/react-bus'
import style from './style.module.scss'
import dayjs from 'dayjs'
import cx from 'classnames'

const NOTICE_COUNT_CHANGE: Record<string, (() => void)[]> = {}
const $on = (name: string, fn: () => void) => {
	if (!NOTICE_COUNT_CHANGE[name]) {
		NOTICE_COUNT_CHANGE[name] = []
	}
	NOTICE_COUNT_CHANGE[name].push(fn)
}

const $emit = (name: string) => {
	if (NOTICE_COUNT_CHANGE[name]) {
		NOTICE_COUNT_CHANGE[name].forEach(fn => fn())
	}
}

const $off = (name: string, fn: () => void) => {
	NOTICE_COUNT_CHANGE[name] = NOTICE_COUNT_CHANGE[name].filter(item => item !== fn)
}

const Index: React.FC<Partial<{ type: string; onCountChange: () => void }>> = props => {
	const navigate = useNavigate()
	const { type } = props
	const [form] = Form.useForm()
	const { pathname, state: History } = useLocation() as Location
	const { tabs = {} } = History?.[ACTION.NOTICE] ?? {}
	const { message } = App.useApp()
	const [state, setState] = useSetState<Partial<State>>({})

	const onAllRead = useMemoizedFn(() => {
		if (state.disabled) {
			message.error('请勿重复点击')
		} else {
			setState({ disabled: true })
			const params = {
				platform: 3,
				type
			}
			setAllNoticeRead(params)
				.then(() => {
					$emit('notice:count:change')
					eventBus.$emit('notice:count:change')
					props.onCountChange?.()
				})
				.finally(() => setState({ disabled: false }))
		}
	})

	const onChange = useMemoizedFn((history: object = {}) => {
		eventBus.$emit('update-sub-menu', {
			...History,
			[ACTION.NOTICE]: { ...History?.[ACTION.NOTICE], tabs: { ...tabs, [type ?? '']: history } }
		})
	})

	const onFormChange = useMemoizedFn((changedValues, formData: object) => {
		onChange({ ...tabs[type ?? ''], formData })
	})

	const onQuery = useMemoizedFn((value: object, state: Partial<State>, history: object = {}) => {
		const params = { ...value, platform: 3, type }
		setState({ ...state, loading: true })
		onChange(history)
		getNoticePage(params)
			.then(({ data }) => {
				const { records, total } = data ?? {}
				setState({ records, total })
			})
			.finally(() => setState({ loading: false }))
	})

	const onSearch = useMemoizedFn(() => {
		form.validateFields().then(({ filed, value }) => {
			const pagination = defaultPagination
			const params = { [filed]: value, ...pagination }
			const history = { ...tabs[type ?? ''], pagination, params }
			onQuery(params, { pagination }, history)
		})
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const pagination = { page: state.pagination?.size === size ? page : 1, size }
		const params = { ...tabs[type ?? ''].params, ...pagination }
		const history = { ...tabs[type ?? ''], pagination, params }
		onQuery(params, { pagination }, history)
	})

	const onCountChange = useMemoizedFn(() => {
		const { formData, pagination = defaultPagination, params = pagination } = tabs[type ?? ''] ?? {}
		form.setFieldsValue(formData)
		onQuery(params, { pagination }, tabs[type ?? ''])
	})

	const init = useMemoizedFn(() => {
		const { formData, pagination = defaultPagination, params = pagination } = tabs[type ?? ''] ?? {}
		form.setFieldsValue(formData)
		$on('notice:count:change', onCountChange)
		onQuery(params, { pagination }, tabs[type ?? ''])
		return () => $off('notice:count:change', onCountChange)
	})

	useEffect(init, [])

	return (
		<Spin wrapperClassName={style.container} spinning={state.loading}>
			<div className={style.wrapper}>
				<div className={style.header}>
					<Typography.Link onClick={onAllRead}>
						<Space size={8}>
							<CleanUpIcon />
							全部已读
						</Space>
					</Typography.Link>
					<Form form={form} onValuesChange={onFormChange}>
						<Space.Compact>
							<Form.Item name={'filed'} initialValue={'titleAllLike'} noStyle>
								<Select
									options={[
										{ label: '公告标题', value: 'titleAllLike' },
										{ label: '公告内容', value: 'contentTextAllLike' }
									]}
								/>
							</Form.Item>
							<Form.Item name={'value'} noStyle>
								<Input
									placeholder="请输入"
									allowClear
									suffix={<SearchOutlined onClick={onSearch} />}
									onClear={onSearch}
								/>
							</Form.Item>
						</Space.Compact>
						<button type="submit" hidden onClick={onSearch} />
					</Form>
				</div>
				<Divider style={{ margin: 0 }} />
				<ScrollBar className={style.scroll}>
					<Template open={!!state.records?.length} fillers={<Empty className={style.empty} />}>
						<ul className={style.list}>
							{state.records?.map((item, index) => {
								const { id = 0, isUnread, releaseTime, title, status, brief = '' } = item
								return (
									<li className={style.item} key={index}>
										<Typography.Text
											className={cx(style.time, { [style.unread]: !!isUnread })}
											type="secondary"
										>
											{dayjs(releaseTime).format('YYYY-MM-DD')}
										</Typography.Text>
										<div
											className={style.content}
											onClick={() => navigate(`${pathname}/view`, { state: { id, status } })}
										>
											<div className={style.title}>
												<Popover
													content={title}
													placement="topLeft"
													styles={{ body: { maxWidth: 360, overflowWrap: 'break-word' } }}
												>
													<div className={style.name}>{title}</div>
												</Popover>
											</div>
											<div className={style.text} dangerouslySetInnerHTML={{ __html: brief }} />
										</div>
									</li>
								)
							})}
						</ul>
					</Template>
				</ScrollBar>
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
		</Spin>
	)
}

export default React.memo(Index)
