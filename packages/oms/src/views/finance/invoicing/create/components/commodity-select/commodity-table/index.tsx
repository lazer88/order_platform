import useLocation from '@/hooks/use-location'
import React, { useEffect, useMemo } from 'react'
import { useMemoizedFn } from 'ahooks'
import { Divider, Form, Typography } from 'antd'
import { TableRowSelection } from 'antd/lib/table/interface'
import { Columns } from './interface'
import { eventBus } from '@/utils/common'
import { Location, CommoditySelect } from '../../../interface'

import { getCheckboxProps } from './util'
import { columns } from './config'
import TableConfig from '@/components/table-config'
import style from './style.module.scss'
import { WidgetProps } from '@shared/deps/form-render'

const Index: React.FC<WidgetProps> = props => {
	const channelOutletsId = Form.useWatch('channelOutletsId')
	const { state: History } = useLocation() as Location
	const { commoditySelect } = History ?? {}
	const { selectedRows = [] } = commoditySelect ?? {}
	const { loading, records, total, pagination, onQuery, onPaginationChange } = props.addons?.globalProps ?? {}

	const selectedRowKeys = useMemo(() => selectedRows?.map(({ id = 0 }) => id), [selectedRows])

	const rowSelection: TableRowSelection<Partial<Columns>> = useMemo(
		() => ({
			type: 'checkbox',
			selectedRowKeys,
			preserveSelectedRowKeys: true,
			getCheckboxProps: record => getCheckboxProps(record, selectedRows),
			onChange(selectedRowKeys, rows) {
				if (selectedRows.length) {
					onHistoryChange({ selectedRows: rows })
				} else if (rows.length) {
					const [{ customerName, productLine, supplier }] = rows
					const selectedRows = rows.filter(item => {
						return (
							item.customerName === customerName &&
							item.productLine === productLine &&
							item.supplier === supplier
						)
					})
					onHistoryChange({ selectedRows })
				}
			}
		}),
		[selectedRowKeys]
	)

	const onHistoryChange = useMemoizedFn((data: Partial<CommoditySelect>) => {
		eventBus.$emit('update-sub-menu', { ...History, commoditySelect: { ...History?.commoditySelect, ...data } })
	})

	const init = useMemoizedFn(() => {
		if (channelOutletsId) {
			const { id = '', addons } = props
			addons?.validateFields().then(data => {
				const { channelOutletsId } = data
				const defaultParams = { ...props.pagination, channelOutletsId }
				const { pagination = props.pagination, params = defaultParams } = commoditySelect ?? {}
				onQuery({ ...params, channelOutletsId }, { pagination }, { pagination, params })
			})
		}
	})

	useEffect(init, [channelOutletsId])

	return (
		<div className={style.commodity_table}>
			<Divider size={'middle'} style={{ marginTop: 0 }} />
			<div style={{ marginBottom: 16, textAlign: 'right' }}>
				已选择 <Typography.Link strong>{selectedRowKeys.length ?? 0}</Typography.Link> 项
			</div>
			<TableConfig
				rowKey={'id'}
				tableId="commodity-select"
				rowSelection={rowSelection}
				columns={columns}
				dataSource={records}
				loading={loading}
				pagination={{
					current: pagination?.page,
					pageSize: pagination?.size,
					total,
					showQuickJumper: true,
					showSizeChanger: true,
					showTotal: (total: number) => `共 ${total} 条`,
					onChange: onPaginationChange
				}}
				scroll={{ x: 5000 }}
			/>
		</div>
	)
}

export default React.memo(Index)
