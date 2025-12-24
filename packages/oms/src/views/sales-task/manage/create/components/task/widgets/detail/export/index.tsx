import React, { useCallback, useMemo, useRef } from '@shared/deps/react'
import { CRef, FCP, State } from './interface'
import { Button, Modal, ModalProps, Steps } from '@shared/deps/antd'
import { CATEGORY_MAP } from '@/views/sales-task/category/config'
import { items } from './config'
import { useMemoizedFn, useSetState } from 'ahooks'
import { TASK_TYPE } from '../config'
import Template from '@/components/template'

const Index: React.FC<Partial<FCP>> = props => {
	const contentRef = useRef<Partial<CRef>>(null)
	const { templateType, selectedChannelCodes, category = 0 } = props
	const [state, setState] = useSetState<State>({ current: 0, submit: false, result: {} })

	const Content = useMemo(() => {
		return items[state.current].component
	}, [state.current])

	const prev = useMemo(() => state.current !== 0, [state.current])
	const next = useMemo(() => state.current !== items.length - 1, [state.current])
	const done = useMemo(() => state.current === items.length - 1, [state.current])

	const onPrev = useCallback(() => {
		setState({ current: state.current - 1 })
	}, [state.current])

	const onNext = useCallback(() => {
		setState({ submit: true })
		contentRef.current
			?.submit?.()
			.then(result => {
				setState({ current: state.current + 1, result })
			})
			.finally(() => {
				setState({ submit: false })
			})
	}, [state.current])

	const footer: ModalProps['footer'] = useCallback(
		(originNode, extra) => {
			const { CancelBtn, OkBtn } = extra
			return (
				<>
					<CancelBtn />
					<Template open={prev}>
						<Button type="primary" ghost onClick={onPrev}>
							上一步
						</Button>
					</Template>
					<Template open={next}>
						<Button type="primary" loading={state.submit} onClick={onNext}>
							下一步
						</Button>
					</Template>
					<Template open={done}>
						<OkBtn />
					</Template>
				</>
			)
		},
		[prev, next, done, state.submit, onPrev, onNext]
	)

	const onCancel = useCallback(() => {
		contentRef.current?.reset?.()
		props.onCancel?.()
		setState({ current: 0, result: {}, submit: false })
	}, [])

	const onSubmit = useCallback(() => {
		setState({ submit: true })
		contentRef.current?.submit?.().then(data => {
			const { basePeriodTaskList, challengePeriodTaskList, multiIndicatorTaskList } = data
			const params = {
				[TASK_TYPE.BASE]: basePeriodTaskList,
				[TASK_TYPE.CHALLENGE]: challengePeriodTaskList,
				[TASK_TYPE.INDICATORS]: multiIndicatorTaskList
			}
			props.onOk?.(params)
			setState({ current: 0, result: {}, submit: false })
		})
	}, [state.result])

	return (
		<Modal
			title={`导入--${CATEGORY_MAP.get(category)?.name}`}
			open={props.open}
			footer={footer}
			okText={'导入'}
			onCancel={onCancel}
			okButtonProps={{ loading: state.submit, disabled: state.result.successNum === 0 }}
			onOk={onSubmit}
		>
			<Steps
				current={state.current}
				size="small"
				labelPlacement="vertical"
				items={items}
				style={{ width: 320, margin: '0 auto 32px' }}
			/>
			<Content
				ref={contentRef}
				category={category}
				templateType={templateType}
				selectedChannelCodes={selectedChannelCodes}
				result={state.result}
			/>
		</Modal>
	)
}

export default React.memo(Index)
