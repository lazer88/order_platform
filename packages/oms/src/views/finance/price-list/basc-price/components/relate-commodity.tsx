import React, { useState, useEffect, useRef } from '@shared/deps/react'
import { Modal, Button, Table, Space } from '@shared/deps/antd'
import { useMount, useResetState, useSetState } from '@shared/deps/ahooks'
import { FormInstance, Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import OperateModal from '../../components/operate-modal'
import { IConfirmModalData } from '../../interface'
import { getAuthorizationCategoryTree, getRelationList } from '@/api/finance/price-list'
import store from '@/store'
import { IBasicCommodityItem } from '../interface'
import { PRICE_TYPE_ENUM } from '../../config'

interface Props {
	visible: boolean
	onClose: Function
	onConfirm: Function
	selectedIds: string[]
	id?: number //  价格单id
}

type state = {
	brand?: string
	categoryIdList?: number[][]
	code?: string
	model?: string
	size: number
	page: number
}

const RelateCommodity = (props: Props) => {
	const { visible, onClose, onConfirm, selectedIds, id } = props
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const { user } = store.getState().counter
	const [state, setState, resetState] = useResetState<state>({ size: 10, page: 1 })
	const formRef = useRef<any>(null)
	const [tableData, setTableData] = useSetState<{ data: IBasicCommodityItem[]; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})
	const [modalData, setModalData] = useSetState<IConfirmModalData>({
		visible: false,
		operateType: '',
		id: 0
	})
	const columns = [
		{
			title: '序号',
			render: (text: string, record: IBasicCommodityItem, index: number) => <>{index + 1}</>
		},
		{ title: '类目', dataIndex: 'category' },
		{ title: '品牌', dataIndex: 'brand' },
		{ title: '型号', dataIndex: 'model' },
		{ title: '商品编码', dataIndex: 'code' },
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string) => (text === null ? '--' : text)
		},
		{ title: '单位', dataIndex: 'unit' }
	]

	useEffect(() => {
		if (visible) {
			setSelectedRowKey([])
			getListData()
		}
	}, [state, visible])

	//  调整页面选择商品搜索表单
	const schema: Schema = {
		model: {
			title: '型号',
			type: 'string',
			max: 100,
			placeholder: '请输入型号'
		},
		code: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请输入商品编码'
		}
	}

	//  获取商品数据
	const getListData = () => {
		setTableData({ loading: true })
		const params = {
			...state,
			priceId: id,
			type: PRICE_TYPE_ENUM.BASIC
		}
		getRelationList(params)
			.then((res: any) => {
				setTableData({
					data: res.data.records.map((i: IBasicCommodityItem) => {
						return { ...i, key: `${i.id}+${i.productionCodeId}` }
					}),
					total: res.data.total,
					loading: false
				})
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: IBasicCommodityItem[]) => {
			setSelectedRowKey(selectedRowKeys)
		},
		getCheckboxProps: (record: any) => ({
			disabled: selectedIds && selectedIds.includes(record.key)
		})
	}

	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: 'end',
				alignItems: 'center'
			}}
		>
			<Space size={16}>
				<Button type="primary" ghost onClick={() => onClose()}>
					取消
				</Button>
				<Button type="primary" onClick={onOk} disabled={selectedRowKey.length === 0}>
					确定
				</Button>
			</Space>
		</div>
	)

	const onOk = () => {
		const chooseData = tableData.data.filter((item: IBasicCommodityItem) => selectedRowKey.includes(item.key))
		onConfirm(chooseData)
		onClose()
	}

	const reset = () => {
		setSelectedRowKey([])
		resetState()
	}

	const submit = (e: state) => {
		setSelectedRowKey([])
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
				title={<span style={{ fontWeight: 600 }}>选择商品</span>}
				open={visible}
				width={1200}
				onCancel={() => onClose()}
				footer={<Footer />}
			>
				<HeaderForm schema={schema} submit={(e: state) => submit(e)} reset={reset} />
				<Table
					columns={columns}
					dataSource={tableData.data}
					loading={tableData.loading}
					// rowKey="id"
					rowKey={record => record.key}
					rowSelection={{
						type: 'checkbox',
						...rowSelection
					}}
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
			</Modal>
			<OperateModal
				{...modalData}
				onClose={() => setModalData({ visible: false })}
				priceType={PRICE_TYPE_ENUM.BASIC}
			/>
		</>
	)
}

export default RelateCommodity
