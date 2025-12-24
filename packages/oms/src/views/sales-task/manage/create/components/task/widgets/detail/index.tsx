import React, { useMemo } from '@shared/deps/react'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { WidgetProps } from '@shared/deps/form-render'
import { Button, Form, Table, Tabs } from '@shared/deps/antd'
import { indicators, periodicity, TASK_TEMPLATE_TYPE, TASK_TYPE } from './config'
import { Location } from '../../../../interface'
import { useLocation } from 'react-router-dom'
import { STEP } from '../../../../config'
import Export from './export'
import { CATEGORY_MAP } from '@/views/sales-task/category/config'

const Index: React.FC<WidgetProps> = props => {
	const category = Form.useWatch('productionCategoryId') as TASK_TEMPLATE_TYPE
	const { state: History } = useLocation() as Location
	const [open, { setTrue, setFalse }] = useBoolean(false)
	const templateType = useMemo(() => {
		const { productionCategoryId = 0 } = History?.formData?.[STEP.BASE] ?? {}
		const { type = TASK_TEMPLATE_TYPE.PERIODICITY } = CATEGORY_MAP.get(productionCategoryId) ?? {}
		return type
	}, [History])

	const selectedChannelCodes = useMemo(() => {
		const { selectedChannelCodeList = [] } = History?.formData?.[STEP.BASE] ?? {}
		return selectedChannelCodeList.join(',')
	}, [History])

	const items = useMemo(() => {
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
		}[templateType]
	}, [templateType, props.value])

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
				templateType={templateType}
				selectedChannelCodes={selectedChannelCodes}
				category={category}
				onCancel={setFalse}
				onOk={onExportConfirm}
			/>
		</>
	)
}

export default Index
