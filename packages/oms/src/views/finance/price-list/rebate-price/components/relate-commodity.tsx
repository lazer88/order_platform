import React, { useState, useEffect, useRef, useContext } from '@shared/deps/react'
import { Modal, Button, Table, Space } from '@shared/deps/antd'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { FormInstance, Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import OperateModal from '../../components/operate-modal'
import { IConfirmModalData } from '../../interface'
import { getRelationList } from '@/api/finance/price-list'
import store from '@/store'
import { IBasicCommodityItem } from '../interface'
import { RowSelectionType } from 'antd/es/table/interface'
import { MainContext } from '@/components/layouts'
import priceModules from '../../style.module.scss'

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

export interface CommodityItem {
	id: number
	brand: string
	category: string
	code: string
	model: string
	unit: string
	productPrice?: number
	categoryId: number
	price?: number | string
	relationId?: number
	custId: string
	productionCodeId: number
}

const defaultPage = { size: 10, page: 1 }

const RelateCommodity = (props: Props) => {
	const { visible, onClose, onConfirm, id, selectedIds } = props
	const { scrollSize } = useContext(MainContext)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const { user } = store.getState().counter
	const [pagination, setPagination] = useState(defaultPage)
	const formRef = useRef<any>(null)
	const [tableData, setTableData] = useSetState<{ data: CommodityItem[]; loading: boolean; total: number }>({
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
			width: 60,
			render: (text: string, record: CommodityItem, index: number) => <>{index + 1}</>
		},
		{ title: '类目', dataIndex: 'category' },
		{ title: '品牌', dataIndex: 'brand', width: 100 },
		{ title: '型号', dataIndex: 'model' },
		{ title: '商品编码', dataIndex: 'code' },
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string) => (text === null ? '--' : text)
		},
		{ title: '单位', width: 80, dataIndex: 'unit' }
	]

	useEffect(() => {
		if (visible) {
			setSelectedRowKey([])
			getListData(defaultPage)
		}
	}, [visible])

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
	const getListData = useMemoizedFn((values?: state) => {
		setTableData({ loading: true })
		const params = {
			...values,
			priceId: id,
			type: 4
		}
		getRelationList(params)
			.then((res: any) => {
				setTableData({
					data: res.data.records.map((i: CommodityItem) => {
						return { ...i, custId: `${i.id}+${i.productionCodeId}` }
					}),
					total: res.data.total,
					loading: false
				})
				setPagination({ size: res.data.size, page: res.data.current })
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	})

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: CommodityItem[]) => {
			setSelectedRowKey(selectedRowKeys)
		},
		getCheckboxProps: (record: IBasicCommodityItem) => {
			const key = `${record.id}-${record.productionCodeId ?? ''}`
			return {
				disabled: selectedIds?.includes(key)
			}
		}
	}

	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center'
			}}
		>
			<span style={{ color: '#666666' }}>
				已选择<span style={{ color: '#503FA6', padding: '0px 2px' }}>{selectedRowKey.length}</span>项
			</span>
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

	const onOk = useMemoizedFn(() => {
		const chooseData = tableData.data.filter((item: CommodityItem) => selectedRowKey.includes(item.custId))
		onConfirm(chooseData)
		onClose()
	})

	const reset = useMemoizedFn(() => {
		setSelectedRowKey([])
		formRef.current?.current?.resetFields()
		getListData(defaultPage)
	})

	const submit = useMemoizedFn((e: state) => {
		setSelectedRowKey([])
		getListData({ ...e, ...defaultPage })
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const formData = formRef.current?.current?.getValues()
		getListData({ ...formData, size, page })
	})

	return (
		<>
			<Modal
				style={{ top: 40 }}
				title={<span style={{ fontWeight: 700 }}>选择商品</span>}
				open={visible}
				width={1200}
				onCancel={() => onClose()}
				className={priceModules['price-list-config']}
				footer={<Footer />}
			>
				<HeaderForm
					schema={schema}
					submit={(e: state) => submit(e)}
					reset={reset}
					ref={formRef}
					hasDivider={false}
					colon={false}
				/>
				<Table
					columns={columns}
					dataSource={tableData.data}
					loading={tableData.loading}
					rowKey={record => record.custId}
					rowSelection={rowSelection as any}
					scroll={{ y: (scrollSize?.height ?? 0) - 250 }}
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
			<OperateModal {...modalData} onClose={() => setModalData({ visible: false })} priceType={4} />
		</>
	)
}

export default RelateCommodity
