import { WidgetProps } from '@/components/form-render'
import TableConfig from '@/components/table-config'
import { FC, useState } from 'react'
import { getCommodityColumns } from './config'
import { IOrderdeliveryPlanItem } from '@/interface/send-out-goods/cancel-delivery'
import Template from '@/components/template'
import { Button, message } from 'antd'
import { useMemoizedFn } from 'ahooks'

const CommodityList: FC<WidgetProps> = (props: WidgetProps) => {
	const { value, onChange } = props
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

	const handleRemove = useMemoizedFn((record: IOrderdeliveryPlanItem & { deliveryInfoType?: number }) => {
		if (value?.length === 1) {
			message.error('至少保留一条明细行')
			return
		}
		onChange(value.filter((item: IOrderdeliveryPlanItem) => item.id !== record.id))
		setSelectedRowKeys(selectedRowKeys.filter(key => key !== record.id))
	})

	const handleBatchRemove = useMemoizedFn(() => {
		if (selectedRowKeys.length === value?.length) {
			message.error('至少保留一条明细行')
			return
		}
		onChange(value.filter((item: IOrderdeliveryPlanItem) => !selectedRowKeys.includes(item.id)))
		setSelectedRowKeys([])
	})

	return (
		<div style={{ maxWidth: '100%', overflow: 'hidden' }}>
			<Template open={selectedRowKeys.length > 0}>
				<Button onClick={() => handleBatchRemove()} type="primary">
					移除
				</Button>
			</Template>
			<TableConfig
                rowKey={(record: IOrderdeliveryPlanItem) => record.id}
				dataSource={value}
				columns={getCommodityColumns(handleRemove)}
				scroll={{ x: 1500 }}
				rowSelection={{
					type: 'checkbox',
					selectedRowKeys,
					onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
						setSelectedRowKeys(selectedRowKeys)
					}
				}}
			/>
		</div>
	)
}

export default CommodityList
