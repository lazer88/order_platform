import dayjs from 'dayjs'
import modules from './record.module.scss'
import { useEffect, useState } from 'react'
import _ from 'lodash'
interface RecordItem {
	stage: number
	completeTime?: number
	style: number | string
    processInstanceId?: string

}
export default ({
	dict,
    id,
    processInstanceId,
    getReplyRecord,
    getTaskFieldsPermission
}: {
    dict: any[]
    id: number
    processInstanceId?: string
    getReplyRecord: (payload?: any) => Promise<any>;
    getTaskFieldsPermission: (payload?: any) => Promise<any>;
}) => {
    const [recordList, setRecordList] = useState<RecordItem[][] | []>([])
	const permissionConfig: { [key: string]: number } = {
		materialDetailList: 2,
		financeDeptRepliedPrice: 3,
		businessDeptFinanceRepliedPrice: 4,
		businessDeptBusinessRepliedPrice: 5
	}
	useEffect(() => {
		if (processInstanceId) {
			getReplyRecord({
				consultOrderPriceId: id
			}).then(res => {
				const record = res.data
				getTaskFieldsPermission(processInstanceId).then(res => {
					const taskFields = res.data
					const currentStage: [string, number] | undefined = taskFields
						? Object.entries(permissionConfig)
								.filter(i => taskFields?.includes(i[0]))
								.pop()
						: undefined
					const listObject = _.groupBy(record, ({ processInstanceId }) => processInstanceId)
					const fn = (list: RecordItem[]) => {
						if (list[list.length - 1]?.stage != 7) {
							const restList: RecordItem[] = Array.from(
								[1, 2, 3, 4, 5, 6].filter(i => i > list[list.length - 1]?.stage),
								x => ({ stage: x, style: x <= Number(currentStage?.[1]) ? 1 : 'gray' })
							)
							return list.concat(restList)
						} else {
							return list
						}
					}
					setRecordList(Object.values(listObject).map(i => fn(i)))
				})
			})
		}
	}, [processInstanceId, id])
	return recordList?.length > 0 ? (
		<>
			{recordList.map((record, idx) => (
				<div className={modules.record} key={idx+'s'}>
					{record?.map((o, index) => (
						<div
							key={o.stage}
							className={`${o.style == 'gray' ? modules['record-item-gray'] : modules['record-item']} ${
								o.style == 1 ? modules['record-item-active'] : ''
							} ${o.stage == 7 ? modules['record-item-danger'] : ''}`}
						>
							{index > 0 && <div className={modules.line}></div>}
							<div
								className={`${o.stage == 7 ? modules['status-danger'] : ''} ${
									o.style == 'gray' ? modules['status-gray'] : modules['status']
								} `}
							></div>
							<div>
								<div className={modules['record-title']}>
									{dict?.find(i => i.value == o.stage)?.label}
								</div>
								<div>{o.completeTime && dayjs(o.completeTime).format('YYYY-MM-DD HH:mm:ss')}</div>
							</div>
						</div>
					))}
				</div>
			))}
		</>
	) : (
		<></>
	)
}
