import React, { useCallback, useMemo } from 'react'
import { Columns, FCP } from './interface'
import { Button, Modal, Space, Typography } from 'antd'
import { getColumns } from './config'
import TableConfig from '@/components/table-config'
import Template from '@/components/template'
import { ColumnsType, TableRowSelection } from '@shared/deps/antd'
import { toPrice } from '@/utils'
import _ from 'lodash'
import { getOnePlusTaxRate } from '@/utils/finance'
import { SummaryProps } from '@/components/table-config/interface'
import { useBoolean, useMemoizedFn } from 'ahooks'
import { ExclamationCircleFilled } from '@ant-design/icons'

const Index: React.FC<Partial<FCP>> = props => {
	const { id, value = [], addons, onChange } = props

	const { selectedRowKeys = [], onSelectChange } = addons?.globalProps ?? {}
	const [open, { setTrue, setFalse }] = useBoolean(false)

	const rowSelection: TableRowSelection<any> = useMemo(
		() => ({
			fixed: 'left',
			type: 'checkbox',
			selectedRowKeys,
			onChange: onSelectChange
		}),
		[selectedRowKeys, onSelectChange]
	)

	const onDelete = useMemoizedFn((id: number) => {
		const list = value.filter(item => item.id !== id)
		onChange?.(list)
	})

	const onBatch = useMemoizedFn(() => {
		const list = value.filter(item => !selectedRowKeys.includes(item.id))
		onChange?.(list)
		setFalse()
	})

	const actions = useCallback((record: Partial<Columns>) => {
		const { id = 0 } = record
		return (
			<Typography.Text type="danger" style={{ cursor: 'pointer' }} onClick={() => onDelete(id)}>
				删除
			</Typography.Text>
		)
	}, [])

	const columns = useMemo(() => getColumns({ actions }), [actions])

	const summary = useMemo(() => {
		return [
			{
				title: '序号',
				text: '合计'
			},
			{
				dataIndex: 'currentInvoiceQuantity',
				render: (data: Partial<Columns>[]) => {
					return data.reduce((prev, next) => prev + (next.currentInvoiceQuantity ?? 0), 0)
				}
			},
			{
				title: '本次申请开票金额（元）',
				align: 'right',
				render: (data: Partial<Columns>[]) => (
					<Typography.Text type="warning" strong>
						¥{' '}
						{toPrice(
							data.reduce((prev, next) => {
								const { commodityPrice = 0, currentInvoiceQuantity = 0 } = next
								return _.round(prev + commodityPrice * currentInvoiceQuantity, 2)
							}, 0)
						)}
					</Typography.Text>
				)
			},
			{
				title: '税额（元）',
				align: 'right',

				render: (data: Partial<Columns>[]) => (
					<Typography.Text type="warning" strong>
						¥{' '}
						{toPrice(
							data.reduce((prev, next) => {
								const { commodityPrice = 0, currentInvoiceQuantity = 0 } = next
								return _.round(
									prev +
										getOnePlusTaxRate({
											price: commodityPrice,
											qty: currentInvoiceQuantity
										}),
									2
								)
							}, 0)
						)}
					</Typography.Text>
				)
			}
		] as SummaryProps<Partial<Columns>>
	}, [])

	return (
		<Space direction="vertical" style={{ width: '100%' }}>
			<Template open={addons?.globalProps?.selectedRowKeys?.length}>
				<Button danger ghost onClick={setTrue}>
					批量删除
				</Button>
			</Template>
			<TableConfig
				tableId={id}
				rowKey={'id'}
				rowSelection={rowSelection}
				columns={columns}
				dataSource={value}
				pagination={false}
				scroll={{ x: 6200, y: 360 }}
				summary={summary}
			/>
			<Modal
				title="批量-删除确认"
				open={open}
				width={420}
				styles={{ footer: { borderTopWidth: 0 } }}
				cancelButtonProps={{ type: 'primary', ghost: true }}
				okButtonProps={{ danger: true, ghost: true }}
				onCancel={setFalse}
				onOk={onBatch}
			>
				<div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, paddingLeft: 32, paddingRight: 32 }}>
					<Typography.Text type="danger">
						<ExclamationCircleFilled />
					</Typography.Text>
					<Space direction="vertical" size={8} style={{ flexGrow: 1 }}>
						<Typography.Text style={{ display: 'block', textAlign: 'end' }}>
							已选择 <Typography.Link>{selectedRowKeys.length}</Typography.Link> 项
						</Typography.Text>
						<Typography.Text strong>删除商品</Typography.Text>
						<Typography.Text>删除后，数据不可恢复</Typography.Text>
						<Typography.Text type="danger">请确认，是否继续？</Typography.Text>
					</Space>
				</div>
			</Modal>
		</Space>
	)
}

export default Index
