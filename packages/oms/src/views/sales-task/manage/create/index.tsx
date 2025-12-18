import React, { useImperativeHandle, useMemo, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn, useSetState } from 'ahooks'
import { Button, Divider, Modal, Popconfirm, Space, Steps, Typography } from 'antd'
import { actions, ACTIONS, items } from './config'
import { CRef, Location, State } from './interface'
import { eventBus } from '@/utils'
import ScrollBar from '@/components/scroll-bar'
import Template from '@/components/template'
import style from './style.module.scss'
import { ExclamationCircleOutlined } from '@ant-design/icons'

const Index = React.forwardRef<Partial<CRef>, { action: ACTIONS }>((props, ref) => {
	const contentRef = useRef<CRef>(null)
	const { action = ACTIONS.CREATE } = props
	const { state: History } = useLocation() as Location
	const { current = 0 } = History ?? {}
	const [state, setState] = useSetState<State>({ current: 0, actions: {} })

	const Content = useMemo(() => {
		return items[current].component
	}, [current])

	const prev = useMemo(() => current !== 0, [current])
	const next = useMemo(() => current !== items.length - 1, [current])
	const done = useMemo(() => current === items.length - 1, [current])

	const onCancel = useMemoizedFn(() => {
		setState({ actions: { cancel: true } })
	})

	const onCancelConfirm = useMemoizedFn(() => {
		eventBus.$emit('closeCurrentPage')
	})

	const onPrev = useMemoizedFn(() => {
		eventBus.$emit('update-sub-menu', { ...History, current: current - 1 })
	})

	const onNext = useMemoizedFn(() => {
		setState({ actions: { next: true } })
		contentRef.current
			?.submit()
			.then(() => {
				eventBus.$emit('update-sub-menu', { ...History, current: current + 1 })
			})
			.finally(() => {
				setState({ actions: { next: false } })
			})
	})

	const onSave = useMemoizedFn(() => {
		setState({ actions: { save: true } })
	})

	const onRelease = useMemoizedFn(() => {
		setState({ actions: { release: true } })
	})

	useImperativeHandle(ref, () => contentRef.current!)

	return (
		<div className={style.container}>
			<Steps current={current} size={'small'} labelPlacement="vertical" items={items} style={{ width: 360 }} />
			<ScrollBar className={style.scroll}>
				<Content ref={contentRef} />
			</ScrollBar>
			<Divider size={'middle'} />
			<Space size={'middle'}>
				<Button onClick={onCancel}>取消</Button>
				<Template open={prev}>
					<Button
						type="primary"
						ghost
						disabled={state.actions.save || state.actions.release}
						onClick={onPrev}
					>
						上一步
					</Button>
				</Template>
				<Template open={next}>
					<Button type="primary" loading={state.actions.next} onClick={onNext}>
						下一步
					</Button>
				</Template>
				<Template open={done}>
					<Button
						type="primary"
						loading={state.actions.save}
						disabled={state.actions.release}
						onClick={onSave}
					>
						保存
					</Button>
				</Template>
				<Template open={done}>
					<Button
						type="primary"
						loading={state.actions.release}
						disabled={state.actions.save}
						onClick={onRelease}
					>
						下发
					</Button>
				</Template>
			</Space>
			<Modal
				title="操作确认"
				open={state.actions.cancel}
				width={380}
				onCancel={() => setState({ actions: { cancel: false } })}
				onOk={onCancelConfirm}
			>
				<Space direction="vertical" size="small">
					<Typography.Text style={{ paddingLeft: 22 }}>取消{actions[action]}</Typography.Text>
					<Typography.Text type="danger">
						<Space size="small">
							<ExclamationCircleOutlined />
							取消后，填写的信息将不会保存，是否继续？
						</Space>
					</Typography.Text>
				</Space>
			</Modal>
		</div>
	)
})

export type { Location, CRef }

export { ACTIONS }

export default React.memo(Index)
