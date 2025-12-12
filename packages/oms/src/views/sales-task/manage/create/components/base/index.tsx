import React, { useRef, useImperativeHandle } from '@shared/deps/react'
import { Alert, Modal } from '@shared/deps/antd'
import { schema } from './config'
import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { eventBus } from '@/utils'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Fail } from './interface'
import { Location, CRef, CFCP } from '../../interface'
import { STEP } from '../../config'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import widgets from './widgets'
import { TASK_TEMPLATE, TASK_TYPE } from '../task/widgets/task/config'

const getTaskTemplateTypeById = (id: number) => {
	const map = {
		[TASK_TEMPLATE.PERIODICITY]: [1, 2, 4],
		[TASK_TEMPLATE.INDICATORS]: [3, 5]
	}
	const key = Object.keys(map).find(key => map[key as unknown as TASK_TEMPLATE].includes(id))
	return Number(key) as unknown as TASK_TEMPLATE
}

const Index = React.forwardRef<Partial<CRef>, CFCP>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Location
	const [fail, setFail] = useSetState<Partial<Fail>>({})
	const [modalApi, modalContext] = Modal.useModal()

	// 品类变化时，判断是否需要清空任务模版
	const onProductionCategoryIdChange = useMemoizedFn((id: number) => {
		const { productionCategoryId, taskTemplateType } = History?.formData?.[STEP.BASE] ?? {}
		const { task = {} } = History?.formData?.[STEP.TASK] ?? {}
		const type = getTaskTemplateTypeById(id)
		const base = task?.[TASK_TYPE.BASE] ?? []
		const challenge = task?.[TASK_TYPE.CHALLENGE] ?? []
		if (taskTemplateType && taskTemplateType !== type && base.length + challenge.length > 0) {
			// 恢复数据等待用户确认修改
			eventBus.$emit('update-sub-menu', {
				...History,
				formData: {
					...History?.formData,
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
								productionCategoryId: id,
								taskTemplateType: type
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
				const { productionCategoryId, ...rest } = value
				const taskTemplateType = getTaskTemplateTypeById(productionCategoryId)
				const formData = {
					...History?.formData,
					[STEP.BASE]: { ...rest, productionCategoryId, taskTemplateType }
				}
				eventBus.$emit('update-sub-menu', { ...History, formData })
			},
			productionCategoryId: onProductionCategoryIdChange
		}),
		[History?.formData]
	)

	const submit = useMemoizedFn(async () => {
		try {
			const formData = await form.current?.validateFields()
			const { timeRange } = formData
			const { startTime, endTime } = timeRange
		} catch {
			throw new Error('校验失败')
		}
	})

	const init = useMemoizedFn(() => {
		const formData = History?.formData?.[STEP.BASE] ?? {}
		const { taskTemplateType } = formData
		form.current?.setValues(History?.formData?.[STEP.BASE])
	})

	useImperativeHandle(ref, () => ({ submit, setValues: form.current?.setValues }))

	return (
		<div>
			<FormRender
				ref={form}
				schema={schema}
				widgets={widgets}
				watch={watch}
				onMount={init}
				style={{ width: 420, margin: '0 auto' }}
			/>
			<Modal title="校验失败" open={fail.open} onCancel={() => setFail({ open: false })} okText={'剔除并继续'}>
				<Alert type="error" showIcon message={`${fail.message}任务时间范围内，以下销售公司已存在工装任务`} />
				<ul>
					{fail.company?.map(item => (
						<li key={item}>{item}</li>
					))}
				</ul>
			</Modal>
			{modalContext}
		</div>
	)
})

export default React.memo(Index)
