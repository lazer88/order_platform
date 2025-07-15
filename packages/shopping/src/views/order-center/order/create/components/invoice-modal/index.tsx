import { Button, Modal, PaginationProps, Table } from '@shared/deps/antd'
import React, { useEffect, useState } from '@shared/deps/react'
// import { invoiceType, modalTabColumns, productColumns } from '../../config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getInvoiceList } from '@/api/order'
import { CounterState } from '@/store'
import { useSelector } from 'react-redux'
import themeConfigToken from '@/const/theme-config-token'
import { WidgetProps } from '@shared/deps/form-render'
import { pagination } from '@/const'
import { State } from './interface'
import { getDictDetails, ObjectMapStructure } from '@/utils/dict.handler'
import { FormDatas } from '../../../detail/components/common'
import { invoiceType } from '../../interface'
import { modalTabColumns } from '../../newConfig'
const dict = await getDictDetails(`finance_invoice_type`, false, ObjectMapStructure)
const Index: React.FC<WidgetProps> = props => {
	// console.log(props)

	const { addons, value,onChange } = props
	const { setValueByPath, dataPath } = addons??{}
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const [state, setState] = useSetState<State>({
		open: false,
		loading: false,
		dataSource: [],
		total: 0,
		pagination,
		selectedRowKeys: [],
		selectedRows: []
	})
	const rowSelection = {
		onChange: (selectedRowKeys: React.Key[], selectedRows: invoiceType[]) => {
			console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows)
			setState({ selectedRowKeys, selectedRows })
		}
	}
	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (page, size) => {
		const pagination = { page: state.pagination.size === size ? page : 1, size }
		setState({ pagination })
	}

	const getTableInfo = (params?: object, state?: object) => {
		setState({ loading: true, ...state })
		getInvoiceList(user.outletsId!).then(({ data }) => {
			setState({ dataSource: data, loading: false, total: data?.length })
		})
	}
	const onOk = () => {
		setValueByPath('invoice', state.selectedRows)
		setValueByPath('title2', state.selectedRows)
		setState({ open: false })
	}
	return (
		<div>
			<Button
				style={{
					color: themeConfigToken.colorPrimary
				}}
				type="text"
				onClick={() => getTableInfo({}, { open: true })}
			>
				选择发票
			</Button>

			<Modal
				open={state.open}
				title={'选择发票'}
				onCancel={() => setState({ open: false })}
				width={900}
				bodyStyle={{ maxHeight: 'calc(100vh - 200px)', overflowY: 'auto', overflowX: 'hidden' }}
				onOk={onOk}
			>
				<Table
					columns={modalTabColumns(dict)}
					dataSource={state?.dataSource}
					loading={state?.loading}
					rowKey={record => record.id}
					rowSelection={{
						type: 'radio',
						...rowSelection
					}}
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: state.pagination.size,
						current: state.pagination.page,
						total: state.total,
						showTotal: total => `共 ${total} 条记录`,
						onChange: onPaginationChange
					}}
				></Table>
			</Modal>
		</div>
	)
}

export default Index
