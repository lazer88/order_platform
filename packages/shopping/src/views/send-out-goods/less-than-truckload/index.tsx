import useNavigate from '@/hooks/use-navigate'
import React, { useMemo } from '@shared/deps/react'
import { properties, columns, CREATE_BTN_HIDDEN } from './config'
import { Columns } from './interface'
import { getApplicationPage } from '@/api/send-out-goods/less-than-truckload'

import TableRender from '@/components/table-render'

const Index: React.FC = () => {
	const navigate = useNavigate()

	const actions = useMemo(() => {
		return [
			{
				type: 'primary',
				src: `${location.pathname}/create`,
				text: '新建零担改发申请',
				hidden: CREATE_BTN_HIDDEN,
				onClick: () => {
					navigate(`${location.pathname}/create`)
				}
			}
		]
	}, [])

	const onRequest = (values: Partial<{ date: string[] }>) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			const { date: createdTime, ...rest } = values
			const [timeStart, timeEnd] = createdTime ?? []
			const params = {
				...rest,
				createTimeStart: timeStart ? new Date(timeStart) : null,
				createTimeEnd: timeEnd ? new Date(timeEnd) : null
			}
			getApplicationPage(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	}

	return (
		<TableRender
			query={{ properties }}
			actions={actions}
			columns={columns}
			scroll={{ x: 2500 }}
			onRequest={onRequest}
		/>
	)
}

export default Index
