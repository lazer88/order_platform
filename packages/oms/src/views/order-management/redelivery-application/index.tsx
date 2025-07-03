import React, { useMemo } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getApplicationPage } from '@/api/order-management/redelivery-application'
import { properties, columns } from './config'
import TableRender, { TableRest } from '@/components/table-render'
import Progress from '@/views/approval/components/progress'

const Index: React.FC = () => {
	const [state, setState] = useSetState({ total: 0 })
	const [progress, setProgress] = useSetState<Partial<{ open: boolean; processInstanceId: string }>>({})

	const onProgress = useMemoizedFn((id?: string) => {
		setProgress({ open: true, processInstanceId: id })
	})

	const columnsMerge = useMemo(() => {
		return columns({ onProgress })
	}, [state.total])

	const onRequest = useMemoizedFn((formData: Partial<{ createdTime: string[] }>) => {
		return new Promise<TableRest>((resolve, reject) => {
			const { createdTime, ...rest } = formData ?? {}
			const [timeStart, timeEnd] = createdTime ?? []
			const params = {
				...rest,
				createTimeStart: timeStart ? new Date(timeStart) : null,
				createTimeEnd: timeEnd ? new Date(timeEnd) : null
			}
			getApplicationPage(params)
				.then(({ data }) => {
					const { total } = data ?? {}
					setState({ total })
					resolve(data)
				})
				.catch(reject)
		})
	})

	return (
		<>
			<TableRender query={{ properties }} columns={columnsMerge} onRequest={onRequest} scroll={{ x: 3600 }} />
			<Progress
				open={progress.open}
				processInstanceId={progress.processInstanceId}
				onClose={() => setProgress({ open: false })}
			/>
		</>
	)
}

export default Index
