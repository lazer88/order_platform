import { listRefundPriceForOrderDelivery } from '@/api/send-out-goods/send-order/add'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Button, message, Modal, Space, Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { FC, useEffect, useState } from '@shared/deps/react'
import { IInEffectRebatePageItem } from '../interface'
import { Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'

interface IProps {
	open: boolean
	channelOutletsId: number
	commodityKeyList: { commodityId: number; productionCodeId: number }[]
	batchNum: number
	onClose: () => void
	onConfirm: (data: IInEffectRebatePageItem[]) => void
	supplierOutletsId: number
	existIsCustomize: boolean
	orderType: number
}

interface IHeaderState {
	size: number
	page: number
	nameAllLike?: string
}

const PriceListModal: FC<IProps> = ({
	open,
	commodityKeyList,
	batchNum,
	onClose,
	onConfirm,
	existIsCustomize,
}) => {
	const [tableData, setTableData] = useSetState<{ data: IInEffectRebatePageItem[]; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [headerState, setHeaderState, resetHeaderState] = useResetState<IHeaderState>({
		size: 10,
		page: 1
	})
	const closeModal = () => {
		setSelectedRowKey([])
		onClose()
	}

	const onOkBatch = () => {
		if (selectedRowKey.length === 0) return message.warning('请选择价格表')
		const chooseData = tableData.data.filter(i => selectedRowKey.includes(i.id))
		onConfirm(chooseData)
		closeModal()
	}

	useEffect(() => {
		if (open) getList()
	}, [open, headerState])

	const getList = () => {
		if (!existIsCustomize) {
			//  定制商品没有价格表
			setTableData({ loading: true })
			const params = {
				...headerState,
				commodityKeyList: commodityKeyList,
			}
			listRefundPriceForOrderDelivery(params)
				.then(({ data }) => {
					setTableData({ data: data.records, total: data.total })
				})
				.finally(() => {
					setTableData({ loading: false })
				})
		}
	}

	// 分页变化处理函数
	const onPaginationChange = (page: number, size: number) => {
		setHeaderState(prev => ({
			...prev,
			page,
			size
		}))
	}

	const schema: Schema = {
		nameAllLike: {
			type: 'string',
			title: '价格表名称',
			max: 100,
			cellSpan: 1.5,
			placeholder: '请输入价格表名称',
			props: {
				allowClear: true
			}
		}
	}

	const columns: ColumnsType<IInEffectRebatePageItem> = [
		{
			title: '序号',
			render: (text: string, record, index: number) => <>{(headerState.page - 1) * headerState.size + index + 1}</>
		},
		{
			title: '价格表名称',
			dataIndex: 'name'
		}
	]

	//  提交列表表单
	const submit = (e: IHeaderState) => {
		setHeaderState(prev => ({
			...prev,
			...e,
			page: 1 // 搜索时重置到第一页
		}))
	}

	//  重置列表表单
	const reset = () => {
		resetHeaderState()
	}

	return (
		<Modal
			open={open}
			title="批量-使用价格表"
			width={900}
			onCancel={closeModal}
			footer={
				<Space>
					<Button onClick={closeModal} type="primary" ghost>
						取消
					</Button>
					<Button type="primary" onClick={onOkBatch}>
						批量关联
					</Button>
				</Space>
			}
		>
			<div style={{ marginLeft: '32px', marginBottom: '16px' }}>
				<div
					style={{
						display: 'flex',
						justifyContent: 'space-between',
						marginRight: '16px',
						marginLeft: '18px'
					}}
				>
					<span style={{ fontWeight: 600 }}>选择返利价格表</span>
					<span>已选{batchNum}项</span>
				</div>
				<div style={{ marginLeft: '18px' }}>已勾选商品将关联以下选择的价格表，</div>
				<div
					style={{
						position: 'relative',
						color: '#FF5F67',
						fontSize: '12px'
					}}
				>
					<ExclamationCircleTwoTone twoToneColor="#FF5F67" style={{ marginRight: '6px' }} />
					请确认，是否继续？
				</div>
			</div>
			<HeaderForm
				schema={schema}
				submit={(e: IHeaderState) => {
					submit(e)
				}}
				reset={reset}
			/>
			<Table
				columns={columns}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey={'id'}
				rowSelection={{
					type: 'radio',
					selectedRowKeys: selectedRowKey,
					onChange: (selectedRowKeys: React.Key[], selectedRows: IInEffectRebatePageItem[]) => {
						setSelectedRowKey(selectedRowKeys)
					}
				}}
				pagination={{
					current: headerState.page,
					pageSize: headerState.size,
					total: tableData.total,
					showSizeChanger: true,
					showQuickJumper: true,
					showTotal: (total) => `共 ${total} 条记录`,
					pageSizeOptions: ['10', '20', '50', '100'],
					onChange: onPaginationChange,
					onShowSizeChange: onPaginationChange
				}}
			/>
		</Modal>
	)
}

export default PriceListModal
