import React, { useRef } from '@shared/deps/react'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { Spin } from '@shared/deps/antd'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { eventBus } from '@/utils'
import { STEP } from '../create/config'
import { TASK_TYPE } from '../create/components/task/widgets/task/config'
import { Indicators, Periodicity } from '../create/components/task/widgets/task/interface'
import Create, { ACTIONS, Location, CRef } from '../create'

const Index: React.FC = () => {
	const createRef = useRef<CRef>(null)
	const { state: History } = useLocation() as Location
	const [loading, { setTrue, setFalse }] = useBoolean(false)
	const init = useMemoizedFn(() => {
		if (!History?.formData) {
			setTrue()
			setTimeout(() => {
				const base = {
					salesYear: '2025',
					name: '测试',
					productionCategoryId: 2,
					taskTemplateType: 1,
					timeRange: ['2025-01-01', '2025-12-31']
				}
				const periodicityBase: Partial<Periodicity>[] = Array.from({ length: 32 }).map((_, index) => ({
					id: index,
					channelCode: '1',
					yearTask: Math.floor(Math.random() * 9999999),
					monthTaskJan: Math.floor(Math.random() * 9999999),
					monthTaskFeb: Math.floor(Math.random() * 9999999),
					monthTaskMar: Math.floor(Math.random() * 9999999),
					monthTaskApr: Math.floor(Math.random() * 9999999),
					monthTaskMay: Math.floor(Math.random() * 9999999),
					monthTaskJun: Math.floor(Math.random() * 9999999),
					monthTaskJul: Math.floor(Math.random() * 9999999),
					monthTaskAug: Math.floor(Math.random() * 9999999),
					monthTaskSep: Math.floor(Math.random() * 9999999),
					monthTaskOct: Math.floor(Math.random() * 9999999),
					monthTaskNov: Math.floor(Math.random() * 9999999),
					monthTaskDec: Math.floor(Math.random() * 9999999),
					q1Task: Math.floor(Math.random() * 9999999),
					q2Task: Math.floor(Math.random() * 9999999),
					q3Task: Math.floor(Math.random() * 9999999),
					q4Task: Math.floor(Math.random() * 9999999)
				}))
				const periodicityChallenge: Partial<Periodicity>[] = Array.from({ length: 32 }).map((_, index) => ({
					id: index,
					channelCode: '1',
					yearTask: Math.floor(Math.random() * 9999999),
					monthTaskJan: Math.floor(Math.random() * 9999999),
					monthTaskFeb: Math.floor(Math.random() * 9999999),
					monthTaskMar: Math.floor(Math.random() * 9999999),
					monthTaskApr: Math.floor(Math.random() * 9999999),
					monthTaskMay: Math.floor(Math.random() * 9999999),
					monthTaskJun: Math.floor(Math.random() * 9999999),
					monthTaskJul: Math.floor(Math.random() * 9999999),
					monthTaskAug: Math.floor(Math.random() * 9999999),
					monthTaskSep: Math.floor(Math.random() * 9999999),
					monthTaskOct: Math.floor(Math.random() * 9999999),
					monthTaskNov: Math.floor(Math.random() * 9999999),
					monthTaskDec: Math.floor(Math.random() * 9999999),
					q1Task: Math.floor(Math.random() * 9999999),
					q2Task: Math.floor(Math.random() * 9999999),
					q3Task: Math.floor(Math.random() * 9999999),
					q4Task: Math.floor(Math.random() * 9999999)
				}))
				const indicators: Partial<Indicators>[] = Array.from({ length: 32 }).map((_, index) => ({
					id: index,
					channelCode: 'test',
					taskSummaryMoney: Math.floor(Math.random() * 9999999),
					taskSummaryNum: Math.floor(Math.random() * 9999999),
					taskColdNum: Math.floor(Math.random() * 9999999)
				}))
				eventBus.$emit('update-sub-menu', {
					...History,
					formData: {
						[STEP.BASE]: base,
						[STEP.TASK]: {
							task: {
								[TASK_TYPE.BASE]: periodicityBase,
								[TASK_TYPE.CHALLENGE]: periodicityChallenge
							}
						}
					}
				})
				setFalse()
				createRef.current?.setValues(base)
			}, 1000)
		}
	})

	useEffect(init, [])

	return (
		<Spin spinning={loading}>
			<Create ref={createRef} action={ACTIONS.UPDATE} />
		</Spin>
	)
}

export default React.memo(Index)
