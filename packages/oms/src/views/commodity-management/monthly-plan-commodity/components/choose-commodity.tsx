import React, { useState, useEffect } from '@shared/deps/react'
import { Modal, Button, Table, Space, Descriptions, message } from '@shared/deps/antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import {
	addedChannelList,
	addedProductionList,
	comMonthlyCreate
} from '@/api/commodity-management/monthly-plan-commodity'
import lodash from '@shared/deps/lodash'

interface Props {
	title: string
	activePane: string | number
	visible: boolean
	onClose: Function
	headerSchema: Schema
	type: 'checkbox' | 'radio'
	getData: Function
}

type state = {
	brand?: string
	categoryIdList?: number[][]
	code?: string
	model?: string
	size: number
	page: number
}

export interface CommodityItem {
	id: number
	brand?: string
	category?: string
	code: string
	model: string
	unit?: string
	productPrice?: number
	categoryId: number
	price?: number | string
	relationId?: number
	categoryPathName?: string
	failMsg?: string
}

const ChooseCommodity = (props: Props) => {
	const { title, visible, headerSchema, activePane, getData, onClose, type } = props
	const [failInfoVOList, setFailInfoVOList] = useState<null | any[]>(null)
	const [addedRowKey, setAddedRowKey] = useState<React.Key[]>([])
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [submitLoading, setSubmitLoading] = useState<boolean>(false)
	const [state, setState, resetState] = useResetState<state>({ size: 10, page: 1 })
	const [tableData, setTableData] = useSetState<{ data: CommodityItem[]; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})

	const columns = [
		{
			title: '序号',
			with: 70,
			render: (text: string, record: CommodityItem, index: number) => <>{index + 1}</>
		},
		{ title: '类目', dataIndex: 'category', width: 300 },
		{ title: '品牌', dataIndex: 'brand' , width: 100},
		{ title: '型号', dataIndex: 'model', width: 220 },
		{ title: '商品编码', dataIndex: 'code', width: 170 },
		{ title: '单位', dataIndex: 'unit' , width: 70}
	]
	const fileColumns = [
		{
			title: '序号',
			render: (text: string, record: CommodityItem, index: number) => <>{index + 1}</>
		},
		{ title: '商品类目', dataIndex: 'categoryPathName' },
		{ title: '型号', dataIndex: 'model' },
		{ title: '商品编码', dataIndex: 'code' },
		{ title: '失败原因', dataIndex: 'failMsg' }
	]

	useEffect(() => {
		if (visible) {
			resetState()
			setSelectedRowKey([])
			setFailInfoVOList(null)
			getAddedList()
		}
	}, [visible])
	const getAddedList = () => {
		if (activePane == 1) {
			addedChannelList().then((res: any) => {
				setAddedRowKey(res.data)
			})
		} else {
			addedProductionList().then((res: any) => {
				setAddedRowKey(res.data)
			})
		}
	}

	useEffect(() => {
		getListData()
	}, [state])

	const getListData = () => {
		setTableData({ loading: true })
		const newParams = lodash.cloneDeep(state)
		if (newParams?.categoryIdList && newParams?.categoryIdList.length > 0) {
			newParams.categoryIdList = newParams.categoryIdList?.map((i: any) => {
				return i[i.length - 1]
			})
		}
		getData(newParams)
			.then((res: any) => {
				setTableData({ data: res.data.records, total: res.data.total, loading: false })
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	}

	const onSelectedRowChange = (selectedRowKeys: React.Key[], selectedRows: CommodityItem[]) => {
		setSelectedRowKey(selectedRowKeys) //更新数据
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: onSelectedRowChange,
		getCheckboxProps: (record: CommodityItem) => ({
			disabled: addedRowKey.includes(record.id) // Column configuration not to be checked
		})
	}
	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: type == 'checkbox' && !failInfoVOList ? 'space-between' : 'end',
				alignItems: 'center'
			}}
		>
			{type == 'checkbox' && !failInfoVOList && <span>已选择{selectedRowKey.length}项</span>}
			<Space>
				{!failInfoVOList && (
					<Button type="primary" ghost onClick={() => onCancel()}>
						取消
					</Button>
				)}
				<Button type="primary" disabled={selectedRowKey.length == 0} loading={submitLoading} onClick={onOk}>
					确定
				</Button>
			</Space>
		</div>
	)
	const onCancel = (update?: boolean) => {
		onClose(update)
	}
	const onOk = () => {
		if (failInfoVOList) {
			onCancel()
			return
		}
		setSubmitLoading(true)
		comMonthlyCreate({ commodityIdList: selectedRowKey, type: activePane })
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setSubmitLoading(false)

					const { result, failInfoVOList } = data
					if (result) {
						message.success('新增月计划机型成功')
						onCancel(true)
					} else {
						setFailInfoVOList(failInfoVOList)
					}
				}
			})
			.finally(() => {
				setSubmitLoading(false)
			})
	}

	const reset = () => {
		resetState()
		setSelectedRowKey([])
	}

	const submit = (e: state) => {
		setState(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	}

	const sizeChangeHandle = (page: number, size: number) => {
		setState((state: state) => ({
			...state,
			page,
			size
		}))
	}

	const pageChangeHandler = (page: number, pageSize: number) => {
		setState((state: state) => ({
			...state,
			page
		}))
	}

	return (
		<>
			<Modal
				title={failInfoVOList ? '新增失败' : title}
				open={visible}
				width={1000}
				onCancel={() => onCancel()}
				footer={<Footer />}
			>
				{failInfoVOList ? (
					<>
						<div style={{ color: '#F03C3C', marginLeft: 16 }}>
							<Descriptions title="新增月计划机型"></Descriptions>
						</div>
						<div style={{ color: '#F03C3C', marginBottom: 8 }}>
							<ExclamationCircleOutlined /> <span>以下商品新增失败，请检查。</span>
						</div>
						<Table columns={fileColumns} dataSource={failInfoVOList} rowKey="id" pagination={false}></Table>
					</>
				) : (
					<>
						<HeaderForm schema={headerSchema} submit={(e: state) => submit(e)} reset={reset} />
						<Table
							columns={columns}
							dataSource={tableData.data}
							loading={tableData.loading}
							rowKey="id"
							rowSelection={{
								type: type,
								...rowSelection
							}}
							scroll={{ y: 420 }}
							pagination={{
								disabled: tableData.loading,
								showQuickJumper: true,
								showSizeChanger: true,
								pageSize: state.size,
								current: state.page,
								total: tableData.total,
								showTotal: () => `共 ${tableData.total} 条记录`,
								pageSizeOptions: [10, 20, 30, 50, 100],
								onShowSizeChange: sizeChangeHandle,
								onChange: pageChangeHandler
							}}
						></Table>
					</>
				)}
			</Modal>
		</>
	)
}

export default ChooseCommodity
