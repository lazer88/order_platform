import { getAddCustomer, getDelCustomer, pageApplicationScopeWithStaticInfos } from '@/api/finance/price-list'
import { Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import { CounterState } from '@/store'
import { FilterByName } from '@/utils'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Space, Table } from '@shared/deps/antd'
import { FC, useEffect, useRef, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import { ICustomerTable, IHeaderState } from './interface'
import { columns, searchSchema } from './config'
import { CUSTOMER_ADJUST_ENUM } from '../../interface'

interface Props {
	type: CUSTOMER_ADJUST_ENUM
	open: boolean
	id?: number
	selectedIds: number[]
	onClose: () => void
	onConfirm: Function
	existCustomerIds?: number[]
}

const defaultPage = { size: 10, page: 1 }

const ChooseCustomer: FC<Props> = props => {
	const { type, open, id, selectedIds, onClose, onConfirm, existCustomerIds = [] } = props
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const [tableData, setTableData] = useSetState({ data: [], loading: false, total: 0 })
	const formRef = useRef<any>(null)
	const [pagination, setPagination] = useState(defaultPage)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [selectedData, setSelectedData] = useState<ICustomerTable[]>([])

	useEffect(() => {
		if (open) {
			getData(defaultPage)
		}
	}, [open])

	const getData = (values: IHeaderState) => {
		type === CUSTOMER_ADJUST_ENUM.ADD
			? getAddData(values)
			: type === CUSTOMER_ADJUST_ENUM.DELETE
			? getDelData(values)
			: getModifyData(values)
	}

	//  获取修改客户范围
	const getModifyData = useMemoizedFn((values?: IHeaderState) => {
		setTableData({ loading: true })
		pageApplicationScopeWithStaticInfos({
			...values,
			priceId: id
		})
			.then(({ data }) => {
				const { records, total } = data
				setTableData({
					data: records.map(
						(i: {
							channelOutletsName: string
							priceConfigList: { commodityId: number; productionCodeId: number }[]
						}) => {
							const handleConfig = i.priceConfigList.map(j => {
								return { ...j, key: `${j.commodityId}+${j.productionCodeId}` } //  设置唯一值
							})
							return { ...i, type: 12, name: i.channelOutletsName, priceConfigList: handleConfig }
						}
					),
					loading: false,
					total: total
				})
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	})

	//  获取新增客户范围
	const getAddData = useMemoizedFn((values?: IHeaderState) => {
		setTableData({ loading: true })
		const params = {
			...values,
			nameAllLike: values?.channelOutletsNameAllLike,
			outletsId: user.outletsId
		}
		delete params.channelOutletsNameAllLike
		getAddCustomer(params)
			.then(({ data }) => {
				const { records, total } = data
				setTableData({
					data: records.map((i: { type: number; id: number }) => {
						return { ...i, type: 6, channelOutletsId: i.id }
					}),
					loading: false,
					total: total
				})
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	})

	//  获取删除客户范围
	const getDelData = useMemoizedFn((values?: IHeaderState) => {
		setTableData({ loading: true })
		getDelCustomer({ ...values, priceId: id })
			.then(({ data }) => {
				const { records, total } = data
				setTableData({
					data: records.map((i: { type: number; channelOutletsName: string }) => {
						//  7：删除客户
						return { ...i, type: 7, name: i.channelOutletsName }
					}),
					loading: false,
					total: total
				})
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const formData = formRef.current?.current?.getValues()
		setPagination({ size, page })
		getData({ ...formData, size, page })
	})

	//  重置列表表单
	const reset = () => {
		setSelectedRowKey([])
		setSelectedData([])
		formRef.current?.current?.resetFields()
		setPagination(defaultPage)
		getData(defaultPage)
	}

	//  提交列表表单
	const submit = (e: IHeaderState) => {
		setSelectedRowKey([])
		setSelectedData([])
		setPagination(defaultPage)
		getData({ ...e, ...defaultPage })
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		getCheckboxProps: (record: any) => ({
			disabled:
				type === CUSTOMER_ADJUST_ENUM.ADD //  调整客户时，若是新增客户，需要禁选当前价格表已存在客户
					? [...selectedIds, ...existCustomerIds].includes(record.channelOutletsId)
					: selectedIds && selectedIds.includes(record.channelOutletsId)
		}),
		onSelect: (record: ICustomerTable, selected: Boolean, selectedRows: ICustomerTable[]) => {
			let keys: React.Key[] = JSON.parse(JSON.stringify(selectedRowKey))
			let Items = JSON.parse(JSON.stringify(selectedData))
			if (selected) {
				keys.push(record.id)
				Items.push(record)
			} else {
				let key = keys.findIndex((v: React.Key) => v == record.id)
				keys.splice(key, 1)
				Items.splice(key, 1)
			}
			Items = FilterByName(Items, 'id')
			setSelectedData(Items)
			setSelectedRowKey([...new Set(keys)])
		},
		onSelectAll: (selected: Boolean, selectedRows: ICustomerTable[], changeRows: ICustomerTable[]) => {
			let keys = selectedRowKey
			let Items = selectedData

			if (selected) {
				let ids: number[] = []
				changeRows.map(v => {
					ids.push(v.id)
				})
				Items.push(...changeRows)
				keys.push(...ids)
			} else {
				let ids: number[] = []
				changeRows.map(v => ids.push(v.id))

				ids.map(v => {
					let i = keys.findIndex((val: React.Key) => val === v)
					let i2 = Items.findIndex((val: any) => val.id === v)
					if (i > -1) {
						keys.splice(i, 1)
					}
					if (i2 > -1) {
						Items.splice(i2, 1)
					}
				})
			}

			Items = FilterByName(Items, 'id')
			setSelectedData(Items)
			setSelectedRowKey([...new Set(keys)])
		}
	}

	const closeDrawer = () => {
		onClose()
		setSelectedData([])
		setSelectedRowKey([])
		reset()
	}

	const onOk = () => {
		onConfirm(
			selectedData.map((i: ICustomerTable) => {
				return {
					...i,
					businessId: type === CUSTOMER_ADJUST_ENUM.ADD ? i.id : i.channelOutletsId,
					relationId: type === CUSTOMER_ADJUST_ENUM.ADD ? '' : i.id
				}
			})
		)
		closeDrawer()
	}

	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center'
			}}
		>
			<span>已选择{selectedRowKey.length}项</span>
			<Space>
				<Button type="primary" ghost onClick={() => closeDrawer()}>
					取消
				</Button>
				<Button type="primary" onClick={onOk} disabled={selectedRowKey.length === 0}>
					确定
				</Button>
			</Space>
		</div>
	)

	return (
		<Modal open={open} onCancel={closeDrawer} title="选择客户" width={961} footer={<Footer />}>
			<HeaderForm schema={searchSchema} submit={(e: IHeaderState) => submit(e)} reset={reset} ref={formRef} />
			<Table
				columns={columns}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey="id"
				rowSelection={{
					type: 'checkbox',
					...rowSelection
				}}
				pagination={{
					disabled: tableData.loading,
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: pagination.size,
					current: pagination.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: onPaginationChange
				}}
			></Table>
		</Modal>
	)
}

export default ChooseCustomer
