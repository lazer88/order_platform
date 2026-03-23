import TableRender, { TableRefProps, TableRest } from '@/components/table-render'
import React, { useMemo, useRef } from '@shared/deps/react'
import { Columns, tabColumns, properties, schemaSearch } from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, PaginationProps, Table, Tabs } from '@shared/deps/antd'
import FormRender, { FormInstance } from '@/components/form-render'
import { getBtnJurisdiction } from '@/utils'
import TableConfig from '@/components/table-config'
export default function index() {
	const formRef = useRef<FormInstance>(null)
	const [pageOption, setPageOption] = useSetState({
		loading: false,
		search: {
			orderType: '1'
		},
		tableData: [],
		page: 1,
		size: 10,
		total: 0
	})
	const getOrderList = useMemoizedFn(() => {
		return new Promise<TableRest<Partial<Columns>>>((resolve, reject) => {})
	})
	const items = useMemo(() => {
		return [
			{
				label: `零售订单`,
				key: '1',
				permission: getBtnJurisdiction('/home/wp-order/standard-order')
			},
			{
				label: `零售订单`,
				key: '2',
				permission: getBtnJurisdiction('/home/wp-order/no-standard-order')
			}
		]
	}, [])
	const formMount = useMemoizedFn(() => {})
	const onReset = useMemoizedFn(() => {})
	const onSearch = useMemoizedFn(() => {})
	const searchBtnPage = () => {
		return (
			<div style={{ width: '100%' }}>
				<div style={{ display: 'flex', justifyContent: 'flex-end' }}>
					<Button type="primary" ghost onClick={onReset}>
						重置
					</Button>
					<Button
						type="primary"
						htmlType="submit"
						loading={pageOption.loading}
						style={{ marginLeft: 16 }}
						onClick={onSearch}
					>
						查询
					</Button>
				</div>
			</div>
		)
	}
	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
		setPageOption({
			loading: true,
			size,
			page: current
		})
	}
	return (
		<div style={{ height: 'calc(100vh - 130px)' }}>
			{/* <TableRender ref={tableRef} tabs={{ items }} /> */}
			<FormRender ref={formRef} schema={schemaSearch()} onMount={formMount} widgets={{ searchBtnPage }} />
			<Tabs
				activeKey={pageOption.search.orderType}
				onChange={e => {
					console.log(e)
					setPageOption({
						search: {
							...pageOption.search,
							orderType: e
						},
						page: 1
					})
				}}
				items={items}
			/>
			<Table
				className="product-table"
				columns={tabColumns(pageOption.search.orderType ?? '')}
				dataSource={pageOption.tableData}
				// tableId={pageOption.search.orderType}
				scroll={{ x: 1600 }}
				loading={pageOption.loading}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: pageOption.size,
					current: pageOption.page,
					total: pageOption.total,
					showTotal: () => `共 ${pageOption.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: onPaginationChange
				}}
				rowKey={record => record.id!}
			/>
		</div>
	)
}
