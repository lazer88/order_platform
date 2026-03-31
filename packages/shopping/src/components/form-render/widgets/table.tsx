import { Button, ButtonProps, Modal, Space, Typography } from '@shared/deps/antd'
import { WidgetProps } from '@shared/deps/form-render'
import React, { createContext } from '@shared/deps/react'
import Template from '@/components/template'
import { useMemoizedFn } from '@shared/deps/ahooks'
import TableConfig, { TableConfigProps } from '@/components/table-config'
interface FCP<T extends object = any> extends Omit<WidgetProps, 'value'>, Omit<TableConfigProps<T>, 'onChange'> {
	value?: T[]
	header?: React.ReactNode
	showDeleteBtn?: boolean
	actions?: ButtonProps[]
}

const FormTableContext = createContext<{ onDelete?: (index: number) => void }>({})

const Index: React.FC<FCP> = props => {
	let { value, style, type, schema, showDeleteBtn = true, actions, ...config } = props
	const { selectedRowKeys } = config.rowSelection ?? {}
	if (schema.type === 'object') {
		console.log(123)
		value = [value]
	}

	const onAllDelete = () => {
		if (selectedRowKeys) {
			Modal.confirm({
				title: '批量-删除确认',
				content: (
					<Space direction="vertical" style={{ width: '100%' }}>
						<div style={{ width: '100%', textAlign: 'center' }}>
							已选择 <Typography.Link>{selectedRowKeys?.length}</Typography.Link>项
						</div>
						<div>删除后，数据不可恢复， </div>
						<Typography.Text type="danger">请确认，是否继续删除？</Typography.Text>
					</Space>
				),
				cancelButtonProps: {
					type: 'primary',
					ghost: true
				},
				okText: '批量删除',
				okButtonProps: {
					ghost: true,
					danger: true
				},
				onOk: () => {
					const list = value?.filter(
						(item: any) => !selectedRowKeys.includes(item[(config.rowKey ?? 'key') as string])
					)
					props.onChange(list)
				}
			})
		}
	}

	const onDelete = useMemoizedFn((index: number) => {
		const list = value?.filter((item: any, i: number) => i !== index)
		props.onChange(list)
	})

	return (
		<Space direction="vertical" size={16} style={{ maxWidth: '100%', ...style }}>
			<Template open={(selectedRowKeys?.length ?? 0) > 0}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<Space>
						<Template open={showDeleteBtn}>
							<Button danger onClick={onAllDelete}>
								批量删除
							</Button>
						</Template>
						{actions?.map((btc, index) => {
							const { ghost, danger, disabled, type, icon, shape, loading, children, onClick } = btc
							return (
								<Button
									ghost={ghost}
									danger={danger}
									disabled={disabled}
									type={type}
									icon={icon}
									shape={shape}
									loading={loading}
									onClick={onClick}
									key={index}
								/>
							)
						})}
					</Space>
					<div>
						已选择 <Typography.Link>{selectedRowKeys?.length}</Typography.Link> 项
					</div>
				</div>
			</Template>
			<Template open={!!props.header}>
				<Typography.Text type="secondary">{props.header}</Typography.Text>
			</Template>
			<FormTableContext.Provider value={{ onDelete }}>
				<TableConfig {...config} tableId={props.id} rowKey={props.id} dataSource={value} pagination={false} />
			</FormTableContext.Provider>
		</Space>
	)
}

export { FormTableContext }

export default Index
