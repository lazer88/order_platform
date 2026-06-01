import useLocation from '@/hooks/use-location'
import React, { useRef, useImperativeHandle } from '@shared/deps/react'
import { App } from '@shared/deps/antd'
import { schema } from './config'
import { useMemo } from 'react'

import { eventBus } from '@/utils/common'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { Location, CRef, CFCP } from '../../interface'
import { STEP } from '../../config'
import { TASK_TYPE } from '../task/widgets/detail/config'
import { CATEGORY_MAP } from '@/views/sales-task/category/config'
import { getSalesTaskOnly } from '@/api/sales-task/manage'
import { TASK_TEMPLATE_TYPE } from '../../../view/config'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import widgets from './widgets'
import dayjs from 'dayjs'

const Index = React.forwardRef<Partial<CRef>, CFCP>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Location
	const { modal } = App.useApp()
	const { id, formData } = History ?? {}

	const onHistory = useMemoizedFn((history: Location['state']) => {
		eventBus.$emit('update-sub-menu', { ...History, ...history })
	})

	const onCategoryChangeCancel = useMemoizedFn((productionCategoryId: number) => {
		onHistory({ formData: { ...formData, [STEP.BASE]: { ...formData?.[STEP.BASE], productionCategoryId } } })
		form.current?.setValueByPath('productionCategoryId', productionCategoryId)
	})

	const onCategoryChangeConfirm = useMemoizedFn(() => {
		onHistory({ formData: { ...formData, [STEP.TASK]: { ...formData?.[STEP.TASK], detail: void 0 } } })
	})

	const onProductionCategoryIdChange = useMemoizedFn((id: number) => {
		const { productionCategoryId = 0 } = formData?.[STEP.BASE] ?? {}
		const { detail = {} } = formData?.[STEP.TASK] ?? {}
		const { type: taskTemplateType = TASK_TEMPLATE_TYPE.PERIODICITY } = CATEGORY_MAP.get(productionCategoryId) ?? {}
		const { type } = CATEGORY_MAP.get(id) ?? {}
		if (
			taskTemplateType !== type &&
			Object.values(detail)
				.filter(Boolean)
				.some(list => list.length)
		) {
			// 弹窗确认
			modal.confirm({
				title: '提示',
				content: '当前任务品类与已导入的任务模版不符，是否更换任务品类？确认后，已导入的任务模版将会被清空',
				onCancel: () => onCategoryChangeCancel(productionCategoryId),
				onOk: onCategoryChangeConfirm
			})
		}
	})

	const onChannelChangeCancel = useMemoizedFn((selectedChannelCodeList: string[]) => {
		onHistory({ formData: { ...formData, [STEP.BASE]: { ...formData?.[STEP.BASE], selectedChannelCodeList } } })
		form.current?.setValueByPath('selectedChannelCodeList', selectedChannelCodeList)
	})

	const onChannelChangeConfirm = useMemoizedFn((channel: string[]) => {
		const { detail = {} } = formData?.[STEP.TASK] ?? {}
		const info = Object.keys(detail).reduce<typeof detail>((acc, key) => {
			const path = key as unknown as TASK_TYPE
			acc[path] = detail[path]?.filter(({ channelCode = '' }) => {
				return channel?.includes(channelCode)
			})
			return acc
		}, {})
		onHistory({ formData: { ...formData, [STEP.TASK]: { ...formData?.[STEP.TASK], detail: info } } })
	})

	const onChannelChange = useMemoizedFn((channel: string[]) => {
		const { selectedChannelCodeList = [] } = formData?.[STEP.BASE] ?? {}
		const { detail = {} } = formData?.[STEP.TASK] ?? {}
		const task = Object.values(detail).filter(Boolean)
		if (task.some(list => list.some(({ channelCode = '' }) => !channel?.includes(channelCode)))) {
			modal.confirm({
				title: '提示',
				content: `当前任务模版中存在所选销售公司范围外的任务，确认后、已导入的任务模版不在所选销售公司范围内的数据将会被清空`,
				onCancel: () => onChannelChangeCancel(selectedChannelCodeList),
				onOk: () => onChannelChangeConfirm(channel)
			})
		}
	})

	const watch: WatchProperties = useMemo(
		() => ({
			'#': value => onHistory({ formData: { ...formData, [STEP.BASE]: value } }),
			productionCategoryId: onProductionCategoryIdChange,
			selectedChannelCodeList: onChannelChange
		}),
		[formData]
	)

	const submit = useMemoizedFn(async () => {
		return new Promise<void>((resolve, reject) => {
			form.current
				?.validateFields()
				.then(formData => {
					const { productionCategoryId, timeRange, selectedChannelCodeList } = formData
					const [taskStartDate, taskEndDate] = timeRange
					const params = {
						taskId: id,
						productionCategoryId,
						taskStartDate: new Date(dayjs(taskStartDate).format('YYYY-MM-DD HH:mm:ss')).getTime(),
						taskEndDate: new Date(dayjs(taskEndDate).format('YYYY-MM-DD 23:59:59')).getTime(),
						selectedChannelCodeList
					}
					getSalesTaskOnly(params)
						.then(({ data }) => {
							const { passed, conflictSalesQuota } = data
							if (passed) {
								resolve()
							} else {
								const { name } = CATEGORY_MAP.get(productionCategoryId) ?? {}
								const message = `任务时间范围内，以下销售公司已存在${name}任务`
								reject({ message, channel: conflictSalesQuota })
							}
						})
						.catch(reject)
				})
				.catch(err => {
					const [{ name } = {}] = err?.errorFields ?? {}
					const e = document.getElementById(`${name.join('_')}_help`)
					e?.scrollIntoView({ behavior: 'smooth', block: 'end' })
					reject(err)
				})
		})
	})

	const init = useMemoizedFn(() => {
		const formData = History?.formData?.[STEP.BASE] ?? {}
		form.current?.setValues(formData)
	})

	useImperativeHandle(ref, () => ({ submit, setValues: form.current?.setValues }))

	return (
		<FormRender
			ref={form}
			schema={schema}
			widgets={widgets}
			watch={watch}
			scrollToFirstError={{ behavior: 'instant', block: 'end', focus: true }}
			onMount={init}
			style={{ width: 420, margin: '0 auto' }}
		/>
	)
})

export default React.memo(Index)
