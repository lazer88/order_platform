import useLocation from '@/hooks/use-location'
import React, { useMemo } from '@shared/deps/react'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { WidgetProps } from '@shared/deps/form-render'
import { Button, Table, Tabs } from '@shared/deps/antd'
import { indicators, periodicity, TASK_TEMPLATE_TYPE, TASK_TYPE } from './config'
import { Location } from '../../../../interface'

import { STEP } from '../../../../config'
import { CATEGORY_MAP } from '@/views/sales-task/category/config'
import Export from './export'

const Index: React.FC<WidgetProps> = props => {
	const { state: History } = useLocation() as Location
	const [open, { setTrue, setFalse }] = useBoolean(false)
	const { formData = {} } = History ?? {}
	const { productionCategoryId = 0 } = formData[STEP.BASE] ?? {}

	const selectedChannelCodes = useMemo(() => {
		const { selectedChannelCodeList = [] } = formData[STEP.BASE] ?? {}
		return selectedChannelCodeList.join(',')
	}, [formData])

	const items = useMemo(() => {
		const { type = TASK_TEMPLATE_TYPE.PERIODICITY } = CATEGORY_MAP.get(productionCategoryId) ?? {}
		return {
			[TASK_TEMPLATE_TYPE.PERIODICITY]: [
				{
					label: '基准任务',
					key: 'base',
					children: (
						<Table
							rowKey={'channelCode'}
							bordered
							columns={periodicity}
							dataSource={props.value?.[TASK_TYPE.BASE]}
							scroll={{ x: 'max-content' }}
							pagination={false}
						/>
					)
				},
				{
					label: '挑战任务',
					key: 'challenge',
					children: (
						<Table
							rowKey={'channelCode'}
							bordered
							columns={periodicity}
							dataSource={props.value?.[TASK_TYPE.CHALLENGE]}
							scroll={{ x: 'max-content' }}
							pagination={false}
						/>
					)
				}
			],
			[TASK_TEMPLATE_TYPE.INDICATORS]: [
				{
					label: '基准任务',
					key: 'indicator',
					children: (
						<Table
							rowKey={'channelCode'}
							bordered
							columns={indicators}
							dataSource={props.value?.[TASK_TYPE.INDICATORS]}
							scroll={{ x: 'max-content' }}
							pagination={false}
						/>
					)
				}
			]
		}[type]
	}, [props.value])

	const onExportConfirm = useMemoizedFn((params: any) => {
		props.onChange(params)
		setFalse()
	})

	return (
		<>
			<Tabs
				items={items}
				tabBarExtraContent={{
					right: (
						<Button type="primary" onClick={setTrue}>
							导入
						</Button>
					)
				}}
				style={{ maxWidth: '100%', marginTop: 32 }}
			/>
			<Export
				open={open}
				selectedChannelCodes={selectedChannelCodes}
				category={productionCategoryId}
				onCancel={setFalse}
				onOk={onExportConfirm}
			/>
		</>
	)
}

export default Index
