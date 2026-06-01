import useLocation from '@/hooks/use-location'
import React, { useRef, useImperativeHandle, useMemo } from '@shared/deps/react'
import { Location, CRef, CFCP } from '../../interface'

import { schema } from './config'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { STEP } from '../../config'
import { eventBus } from '@/utils/common'
import { TASK_TYPE } from './widgets/detail/config'
import { Indicators, Periodicity } from './widgets/detail/interface'
import { TASK_TEMPLATE_TYPE } from '../../../view/config'
import { CATEGORY_MAP } from '@/views/sales-task/category/config'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import widgets from './widgets'
import _ from 'lodash'

const Index = React.forwardRef<Partial<CRef>, CFCP>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Location
	const { formData } = History ?? {}

	const watch: WatchProperties = useMemo(() => {
		return {
			'#': value => {
				eventBus.$emit('update-sub-menu', {
					...History,
					formData: { ...formData, [STEP.TASK]: value }
				})
			}
		}
	}, [formData])

	const submit = useMemoizedFn(async () => {
		return new Promise<void>((resolve, reject) => {
			form.current?.validateFields().then(value => {
				const { productionCategoryId = 0, selectedChannelCodeList = [] } = formData?.[STEP.BASE] ?? {}
				const { type: taskTemplateType = TASK_TEMPLATE_TYPE.PERIODICITY } =
					CATEGORY_MAP.get(productionCategoryId) ?? {}
				const { detail = {} } = value
				const base = (detail[TASK_TYPE.BASE] as Partial<Periodicity>[]) ?? []
				const challenge = (detail[TASK_TYPE.CHALLENGE] as Partial<Periodicity>[]) ?? []
				const indicators = (detail[TASK_TYPE.INDICATORS] as Partial<Indicators>[]) ?? []
				const channelCodes = selectedChannelCodeList.sort()
				const baseCodes = base?.map(({ channelCode = '' }) => channelCode).sort()
				const challengeCodes = challenge?.map(({ channelCode = '' }) => channelCode).sort()
				const indicatorCodes = indicators?.map(({ channelCode = '' }) => channelCode).sort()
				const rules = {
					[TASK_TEMPLATE_TYPE.PERIODICITY]:
						_.isEqual(baseCodes, channelCodes) && _.isEqual(challengeCodes, channelCodes),
					[TASK_TEMPLATE_TYPE.INDICATORS]: _.isEqual(indicatorCodes, channelCodes)
				}
				if (channelCodes.length === 0) {
					reject({ message: '销售公司不能为空' })
				} else if (rules[taskTemplateType]) {
					resolve()
				} else {
					reject({ message: '所选销售公司与导入的任务明细销售公司不一致、请完成核对' })
				}
			})
		})
	})

	const init = useMemoizedFn(() => {
		const { name, productionCategoryId, salesYear, timeRange } = formData?.[STEP.BASE] ?? {}
		const task = History?.formData?.[STEP.TASK] ?? {}
		const value = {
			...task,
			name,
			productionCategoryId,
			salesYear,
			timeRange
		}
		form.current?.setValues(value)
	})

	useImperativeHandle(ref, () => ({ setValues: form.current?.setValues, submit }))

	return <FormRender ref={form} schema={schema} watch={watch} widgets={widgets} onMount={init} />
})

export default React.memo(Index)
