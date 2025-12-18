import React, { useMemo } from '@shared/deps/react'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { WidgetProps } from '@shared/deps/form-render'
import { Button, Form, Table, Tabs } from '@shared/deps/antd'
import { indicators, periodicity, TASK_TEMPLATE, TASK_TYPE } from './config'
import { Location } from '../../../../interface'
import { useLocation } from 'react-router-dom'
import { STEP } from '../../../../config'
import Export from './export'

const Index: React.FC<WidgetProps> = props => {
	const category = Form.useWatch('productionCategoryId') as TASK_TEMPLATE
	const { state: History } = useLocation() as Location
	const [open, { setTrue, setFalse }] = useBoolean(false)
	const type = useMemo(() => {
		const { taskTemplateType = TASK_TEMPLATE.PERIODICITY } = History?.formData?.[STEP.BASE] ?? {}
		return taskTemplateType
	}, [History])

	const columns = useMemo(() => {
		const map = {
			[TASK_TEMPLATE.PERIODICITY]: periodicity,
			[TASK_TEMPLATE.INDICATORS]: indicators
		}
		return map[type]
	}, [type])

	const items = useMemo(() => {
		return [
			{
				label: '基准任务',
				key: 'base',
				children: (
					<Table
						rowKey={'id'}
						bordered
						columns={columns}
						dataSource={props.value?.[TASK_TYPE.BASE]}
						scroll={{ x: 'max-content' }}
						pagination={{
							defaultPageSize: 20,
							showSizeChanger: true,
							showTotal: total => `共 ${total} 条`
						}}
					/>
				)
			},
			{
				label: '挑战任务',
				key: 'challenge',
				children: (
					<Table
						rowKey={'id'}
						bordered
						columns={columns}
						dataSource={props.value?.[TASK_TYPE.CHALLENGE]}
						scroll={{ x: 'max-content' }}
						pagination={{
							defaultPageSize: 20,
							showSizeChanger: true,
							showTotal: total => `共 ${total} 条`
						}}
					/>
				)
			}
		]
	}, [columns, props.value])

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
				style={{ maxWidth: '100%' }}
			/>
			<Export open={open} type={type} category={category} onCancel={setFalse} onOk={onExportConfirm} />
		</>
	)
}

export default Index
