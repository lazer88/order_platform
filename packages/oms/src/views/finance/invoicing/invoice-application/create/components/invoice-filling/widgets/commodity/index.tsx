import useLocation from '@/hooks/use-location'
import React, { useMemo, useState } from 'react'
import { columnsMerge, summary } from './config'
import TableConfig from '@/components/table-config'
import { useMemoizedFn } from 'ahooks'
import { Button, Modal, Space, Typography } from 'antd'
import { TableRowSelection } from 'antd/lib/table/interface'
import { Columns, FCP } from './interface'
import Template from '@/components/template'
import style from './style.module.scss'

import { CommoditySelect, Location } from '../../../../interface'
import { eventBus } from '@/utils/common'

const Index: React.FC<Partial<FCP>> = props => {
	const { state: History } = useLocation() as Location
	const { commoditySelect = {} } = History ?? {}
	const [modalApi, modalContext] = Modal.useModal()
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

	const onDeleteById = useMemoizedFn((key: React.Key) => {
		const { selectedRows = [] } = commoditySelect
		const rows = selectedRows.filter(item => item.id !== key)
		const value = props.value?.filter(item => item.id !== key)
		props.onChange?.(value)
		setSelectedRowKeys(selectedRowKeys.filter(item => item != key))
		onHistoryChange({ selectedRows: rows })
	})

	const onBatchDelete = useMemoizedFn(() => {
		modalApi.confirm({
			title: '批量删除',
			content: (
				<Space direction="vertical">
					<Typography.Text type="secondary">
						已选择<Typography.Link>{selectedRowKeys.length}</Typography.Link>条
					</Typography.Text>
					<Typography.Text>
						删除后，数据不可恢复，
						<Typography.Text type="danger">请确认，是否继续删除？</Typography.Text>
					</Typography.Text>
				</Space>
			),
			onOk: () => {
				const { selectedRows = [] } = commoditySelect
				const rows = selectedRows.filter(({ id = 0 }) => !selectedRowKeys.includes(id))
				const value = props.value?.filter(({ id = 0 }) => !selectedRowKeys.includes(id))
				props.onChange?.(value)
				setSelectedRowKeys([])
				onHistoryChange({ selectedRows: rows })
			}
		})
	})

	const onHistoryChange = useMemoizedFn((data: Partial<CommoditySelect>) => {
		eventBus.$emit('update-sub-menu', { ...History, commoditySelect: { ...History?.commoditySelect, ...data } })
	})

	const actions = useMemoizedFn((record: Partial<Columns>) => {
		const { id = 0 } = record
		return (
			<Space>
				<Typography.Link type="danger" disabled={props.value?.length === 1} onClick={() => onDeleteById(id)}>
					删除
				</Typography.Link>
			</Space>
		)
	})

	const columns = useMemo(() => {
		return columnsMerge({ actions })
	}, [actions])

	const rowSelection: TableRowSelection<Partial<Columns>> = useMemo(() => {
		return {
			type: 'checkbox',
			selectedRowKeys,
			onChange: keys => {
				setSelectedRowKeys(keys)
			}
		}
	}, [selectedRowKeys])

	const records = useMemo(() => props.value?.filter(item => item.id), [props.value])

	return (
		<div className={style.commodity_wapper}>
			{modalContext}
			<Template open={selectedRowKeys.length > 0}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<Button className={style.batch_delete} danger onClick={onBatchDelete}>
						批量删除
					</Button>
					<Typography.Text type="secondary">
						已选择 <Typography.Link>{selectedRowKeys.length}</Typography.Link> 项
					</Typography.Text>
				</div>
			</Template>
			<TableConfig
				tableId="commodity-confirm"
				rowKey={'id'}
				rowSelection={rowSelection}
				columns={columns}
				dataSource={records}
				pagination={false}
				scroll={{ x: 6200, y: 360 }}
				summary={summary}
			/>
		</div>
	)
}

export default React.memo(Index)
