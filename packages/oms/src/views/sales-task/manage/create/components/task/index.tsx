import React, { useRef, useImperativeHandle, useMemo } from '@shared/deps/react'
import { Location, CRef, CFCP } from '../../interface'
import { useLocation } from 'react-router-dom'
import { schema } from './config'
import { useMemoizedFn } from '@shared/deps/ahooks'
import FormRender, { FormInstance, WatchProperties } from '@/components/form-render'
import widgets from './widgets'
import { STEP } from '../../config'
import { eventBus } from '@/utils'

const Index = React.forwardRef<Partial<CRef>, CFCP>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Location

	const watch: WatchProperties = useMemo(() => {
		return {
			'#': formData => {
				eventBus.$emit('update-sub-menu', {
					...History,
					formData: { ...History?.formData, [STEP.TASK]: formData }
				})
			}
		}
	}, [History?.formData])

	const submit = useMemoizedFn(async () => {})

	const init = useMemoizedFn(() => {
		const { name, productionCategoryId, salesYear, timeRange } = History?.formData?.[STEP.BASE] ?? {}
		const formData = History?.formData?.[STEP.TASK] ?? {}
		const value = {
			...formData,
			name,
			productionCategoryId,
			salesYear,
			timeRange
		}
		form.current?.setValues(value)
	})

	useImperativeHandle(ref, () => ({ submit }))

	return <FormRender ref={form} schema={schema} watch={watch} widgets={widgets} onMount={init} />
})

export default React.memo(Index)
