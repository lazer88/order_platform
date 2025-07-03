import { WidgetProps } from '@/components/form-render'
import { Button, Form, InputNumber, Select, Space, Table, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { map } from '../../config'
import React, { useMemo } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import style from './style.module.scss'

interface FCP extends WidgetProps {}

interface Columns {
	id: number
	vehicleSpecifications: string
	qty: number
}

interface State {
	list: Partial<Columns>[]
}

const Index: React.FC<FCP> = props => {
	const [state, setState] = useSetState<Partial<State>>({ list: [{ id: Date.now() }] })

	const onRemove = useMemoizedFn((index: number) => {
		const value = [...(props.value ?? [])]
		const list = [...(state.list ?? [])]
		value.splice(index, 1)
		list.splice(index, 1)
		props.onChange(value)
		setState({ list })
	})

	const columns: ColumnsType<Partial<Columns>> = useMemo(() => {
		const options = map.order_delivery_vehicle_specifications?.filter(item => {
			return item.value !== '99'
		})
		return [
			{
				width: 180,
				title: '操作',
				render: (value, record, index) => {
					return (
						<Typography.Text type="danger" onClick={() => onRemove(index)}>
							删除
						</Typography.Text>
					)
				}
			},
			{
				width: 180,
				title: '车型规格',
				dataIndex: 'vehicleSpecifications',
				render: (value, record, index) => {
					return (
						<Form.Item
							name={[props.id, index, 'vehicleSpecifications']}
							rules={[{ required: true, message: '请选择车型规格' }]}
						>
							<Select options={options} placeholder={'请选择车型规格'} />
						</Form.Item>
					)
				}
			},
			{
				width: 180,
				title: '数量',
				dataIndex: 'qty',
				render: (value, record, index) => {
					return (
						<Form.Item name={[props.id, index, 'qty']} rules={[{ required: true, message: '请输入数量' }]}>
							<InputNumber min={1} max={1000} precision={0} placeholder={'请输入数量'} />
						</Form.Item>
					)
				}
			}
		]
	}, [])

	const onCreate = useMemoizedFn(() => {
		const list = [...(state.list ?? []), { id: Date.now() }]
		setState({ list })
	})

	return (
		<Space direction="vertical">
			<Table rowKey={'id'} className={style.table} columns={columns} dataSource={state.list} pagination={false} />
			<Button type="dashed" block onClick={onCreate}>
				新增
			</Button>
		</Space>
	)
}

export default Index
