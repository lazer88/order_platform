import React, { useRef, useImperativeHandle } from '@shared/deps/react'
import { Modal } from '@shared/deps/antd'
import { schema } from './config'
import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { eventBus } from '@/utils'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { Location, CRef, CFCP } from '../../interface'
import { STEP } from '../../config'
import { TASK_TYPE } from '../task/widgets/detail/config'
import { CATEGORY_MAP } from '@/views/sales-task/category/config'
import { getSalesTaskOnly } from '@/api/sales-task/manage'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import widgets from './widgets'
import dayjs from 'dayjs'

const Index = React.forwardRef<Partial<CRef>, CFCP>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Location
	const [modalApi, modalContext] = Modal.useModal()
	const { id, formData } = History ?? {}

	// 品类变化时，判断是否需要清空任务模版
	const onProductionCategoryIdChange = useMemoizedFn((id: number) => {
		const { productionCategoryId = 0 } = formData?.[STEP.BASE] ?? {}
		const { detail = {} } = formData?.[STEP.TASK] ?? {}
		const { type: taskTemplateType } = CATEGORY_MAP.get(productionCategoryId) ?? {}
		const { type } = CATEGORY_MAP.get(id) ?? {}
		const base = detail?.[TASK_TYPE.BASE] ?? []
		const challenge = detail?.[TASK_TYPE.CHALLENGE] ?? []
		if (taskTemplateType && taskTemplateType !== type && base.length + challenge.length > 0) {
			// 恢复数据等待用户确认修改
			eventBus.$emit('update-sub-menu', {
				...History,
				formData: {
					...formData,
					[STEP.BASE]: {
						...History?.formData?.[STEP.BASE],
						productionCategoryId,
						taskTemplateType
					}
				}
			})
			form.current?.setValueByPath('productionCategoryId', productionCategoryId)
			// 弹窗确认
			modalApi.confirm({
				title: '提示',
				content: '当前任务品类与已导入的任务模版不符，是否更换任务品类？确认后，已导入的任务模版将会被清空',
				onOk() {
					eventBus.$emit('update-sub-menu', {
						...History,
						formData: {
							...History?.formData,
							[STEP.BASE]: {
								...History?.formData?.[STEP.BASE],
								productionCategoryId: id
							},
							[STEP.TASK]: {
								...History?.formData?.[STEP.TASK],
								task: void 0
							}
						}
					})
					form.current?.setValueByPath('productionCategoryId', id)
				}
			})
		}
	})

	const watch: WatchProperties = useMemo(
		() => ({
			'#': value => {
				eventBus.$emit('update-sub-menu', { ...History, formData: { ...formData, [STEP.BASE]: value } })
			},
			productionCategoryId: onProductionCategoryIdChange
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
				.catch(reject)
		})
	})

	const init = useMemoizedFn(() => {
		const formData = History?.formData?.[STEP.BASE] ?? {}
		form.current?.setValues(formData)
	})

	useImperativeHandle(ref, () => ({ submit, setValues: form.current?.setValues }))

	return (
		<>
			<FormRender
				ref={form}
				schema={schema}
				widgets={widgets}
				watch={watch}
				onMount={init}
				style={{ width: 420, margin: '0 auto' }}
			/>
			{modalContext}
		</>
	)
})

export default React.memo(Index)
