import useLocation from '@/hooks/use-location'
import React, { useRef } from '@shared/deps/react'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { Spin } from '@shared/deps/antd'
import { useEffect } from 'react'

import { eventBus } from '@/utils/common'
import { STEP } from '../create/config'
import { TASK_TYPE } from '../create/components/task/widgets/detail/config'
import { getSalesTaskDetail } from '@/api/sales-task/manage'
import { Result } from './interface'
import Create, { ACTIONS, Location, CRef } from '../create'
import dayjs from 'dayjs'

const Index: React.FC = () => {
	const createRef = useRef<CRef>(null)
	const { state: History } = useLocation() as Location
	const [loading, { setTrue, setFalse }] = useBoolean(false)
	const init = useMemoizedFn(() => {
		const { id = 0, formData } = History ?? {}
		if (!formData) {
			setTrue()
			getSalesTaskDetail<Partial<Result>>(id).then(({ data }) => {
				const {
					deptName,
					name,
					salesYear,
					productionCategoryId,
					taskStartDate,
					taskEndDate,
					selectedChannelVOList,
					multiIndicatorTaskVOList,
					periodTaskBaseVOList,
					periodTaskChallengeVOList
				} = data ?? {}
				const base = {
					deptName,
					name,
					salesYear: salesYear?.toString(),
					productionCategoryId,
					timeRange: [dayjs(taskStartDate).format('YYYY-MM-DD'), dayjs(taskEndDate).format('YYYY-MM-DD')],
					selectedChannelCodeList: selectedChannelVOList?.map(({ channelCode }) => channelCode)
				}
				const task = {
					name,
					productionCategoryId,
					salesYear,
					timeRange: [dayjs(taskStartDate).format('YYYY-MM-DD'), dayjs(taskEndDate).format('YYYY-MM-DD')],
					detail: {
						[TASK_TYPE.INDICATORS]: multiIndicatorTaskVOList,
						[TASK_TYPE.BASE]: periodTaskBaseVOList,
						[TASK_TYPE.CHALLENGE]: periodTaskChallengeVOList
					}
				}
				eventBus.$emit('update-sub-menu', {
					...History,
					formData: {
						[STEP.BASE]: base,
						[STEP.TASK]: task
					}
				})
				setFalse()
				createRef.current?.setValues(base)
			})
			setTimeout(() => {}, 1000)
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
