import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useMemo } from 'react'
import { BASE_PATH, toPath, stripPath } from '@/const'

import { State } from './interface'
import { useMemoizedFn, useSetState } from 'ahooks'
import { Button, Divider, Modal, Popover, Typography } from 'antd'
import { getHomePage } from '@/api/notice'
import ScrollBar from '@/components/scroll-bar'
import Template from '@/components/template'
import style from './style.module.scss'

const Index: React.FC = () => {
	const navigate = useNavigate()
	const { pathname } = useLocation()
	const [state, setState] = useSetState<Partial<State>>({})

	const record = useMemo(() => {
		const { active = 0, records = [] } = state
		return records[active] ?? {}
	}, [state.active, state.records])

	const prevName = useMemo(() => {
		const { active = 0, records = [] } = state
		const { title = '' } = records[active - 1] ?? {}
		return title
	}, [state.active, state.records])

	const nextName = useMemo(() => {
		const { active = 0, records = [] } = state
		const { title = '' } = records[active + 1] ?? {}
		return title
	}, [state.active, state.records])

	const onView = useMemoizedFn(() => {
		const { id = 0 } = record
		const params = { path: toPath('/notice/view'), options: { state: { id } } }
		const p = btoa(encodeURIComponent(JSON.stringify(params)))
		window.open(`/url-handler?p=${p}`, '_blank')
	})

	const onPrev = useMemoizedFn(() => {
		const { active = 0 } = state
		setState({ active: active - 1 })
	})

	const onNext = useMemoizedFn(() => {
		const { active = 0 } = state
		setState({ active: active + 1 })
	})

	const onAllView = useMemoizedFn(() => {
		const params = { path: toPath('/notice'), options: { state: { activeKey: 'notice' } } }
		const p = btoa(encodeURIComponent(JSON.stringify(params)))
		window.open(`/url-handler?p=${p}`, '_blank')
	})

	const init = useMemoizedFn(() => {
		if (pathname === '/') {
			const params = {
				platform: 3,
				page: 1,
				size: 10
			}
			getHomePage(params).then(({ data }) => {
				const { records = [], total = 0 } = data ?? {}
				setState({ records, open: total > 0 })
			})
		}
	})

	useEffect(init, [])

	return (
		<Modal
			open={state.open}
			title={'最新公告'}
			className={style.modal}
			width={1000}
			centered
			footer={null}
			onCancel={() => setState({ open: false })}
		>
			<div className={style.wrapper}>
				<div className={style.scroll}>
					<Popover>
						<div className={style.title}>{record.title}</div>
					</Popover>
					<Divider size={'middle'} />
					<div dangerouslySetInnerHTML={{ __html: record.content ?? '' }} />
				</div>
				<Button className={style.view} type={'primary'} onClick={onView}>
					详情
				</Button>
			</div>
			<Divider size={'middle'} />
			<div className={style.actions}>
				<div className={style.change}>
					<Template open={!!prevName}>
						<span className={style.item} onClick={onPrev}>
							上一篇：{prevName}
						</span>
					</Template>
					<Template open={!!nextName}>
						<span className={style.item} onClick={onNext}>
							下一篇：{nextName}
						</span>
					</Template>
				</div>
				<Typography.Link onClick={onAllView}>更多&gt;&gt;</Typography.Link>
			</div>
		</Modal>
	)
}

export default React.memo(Index)
