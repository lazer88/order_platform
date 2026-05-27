import { getPriceApplication, getPriceListForDelivery } from '@/api/send-out-goods/send-order/add'
import HeaderForm from '@/components/header-form'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Space, Table, message } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { useEffect, useState } from '@shared/deps/react'

export interface IPriceApplyItem {
	code: string
	priceCode: string
	specialApprovalFlag: boolean
	sceneType: string
	status: number
	availableQuantity: number
	id: number
	approvedUnitPrice: string //  正式单价（批复单价）
	priceListId: number
	estimatedUnitPrice: string //  预估单价
	priceApplicationNature: number //  价格申请单性质，1：正式，2：预估
	commodityId?: number
	productionCodeId?: number
	no: string
	estimatedUnitPriceTmp: string
	approvedUnitPriceTmp: string
	changeApplyVersion?: string
}

interface IHeaderState {
	size: number
	page: number
	codeAllLike?: number
	priceCodeAllLike?: number
}

interface Props {
	open: boolean
	customerSource: number
	channelOutletsId: number
	customerArchivesId: number
	onClose: () => void
	dict: Record<string, any>
	receiverCompanyId: number
	selectedIds: number[]
	excludeDeliveryId: number
	batchNum: number
	orderInfoLineIdList: number[]
	onBatchConfirm: (data: IPriceApplyItem[]) => void
	commodityKeyList?: { commodityId: number; productionCodeId: number }[]
	opptyProjectId: number
	orderType: number
}

const PriceApplyModal = (props: Props) => {
	const {
		open,
		onClose,
		customerSource,
		channelOutletsId,
		customerArchivesId,
		dict,
		receiverCompanyId,
		excludeDeliveryId,
		selectedIds,
		orderInfoLineIdList,
		batchNum,
		commodityKeyList,
		onBatchConfirm,
		opptyProjectId,
		orderType
	} = props
	const [headerState, setHeaderState, resetHeaderState] = useResetState<IHeaderState>({
		size: 10,
		page: 1
	})
	const [tableData, setTableData] = useSetState<{ data: IPriceApplyItem[]; total: number; loading: boolean }>({
		data: [],
		total: 0,
		loading: false
	})
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])

	useEffect(() => {
		if (open) getData()
	}, [open, headerState])

	const getData = () => {
		setTableData({ loading: true })
		const params = {
			...headerState,
			status: 70,
			receiverCompanyId: receiverCompanyId,
			projectId: opptyProjectId,
			orderInfoLineIdList: orderInfoLineIdList,
			excludeDeliveryId: excludeDeliveryId,
			applicantId: customerSource === 1 ? channelOutletsId : customerArchivesId,
			applicantType: customerSource === 1 ? 1 : 2,
			isBatchAssociate: true,
			orderType: orderType
		}
		getPriceApplication(params)
			.then(({ data }) => {
				console.log(data)
				setTableData({ data: data.records, total: data.total, loading: false })
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	const schema: Schema = {
		codeAllLike: {
			type: 'string',
			title: '价格单号',
			max: 100
		},
		priceCodeAllLike: {
			type: 'string',
			title: '价格编号',
			max: 100
		}
	}

	const columns: ColumnsType<IPriceApplyItem> = [
		{
			title: '序号',
			render: (text: string, record: IPriceApplyItem, index: number) => <>{index + 1}</>
		},
		{
			title: '价格单号',
			dataIndex: 'code'
		},
		{
			title: '价格编号',
			dataIndex: 'priceCode'
		},
		{
			title: '特批',
			dataIndex: 'specialApprovalFlag',
			render: (text: boolean) => <>{text ? '是' : '否'}</>
		},
		{
			title: '场景类型',
			dataIndex: 'sceneType',
			render: (text: string) => <>{dict.finance_price_application_scene_type?.[text]}</>
		},
		{
			title: '状态',
			dataIndex: 'status',
			render: (text: string) => <>{dict.finance_price_application_status?.[text]}</>
		},
		...(!batchNum
			? [
					{
						title: '可用数量',
						dataIndex: 'availableQuantity'
					}
			  ]
			: [])
	]

	//  分页
	const sizeChangeHandle = (page: number, size: number) => {
		setHeaderState((state: IHeaderState) => ({
			...state,
			page,
			size
		}))
	}

	//  分页
	const pageChangeHandler = (page: number, pageSize: number) => {
		setHeaderState((state: IHeaderState) => ({
			...state,
			page
		}))
	}

	//  提交列表表单
	const submit = (e: IHeaderState) => {
		setHeaderState(prev => ({
			...prev,
			...e,
			page: 1,
			size: 10
		}))
	}

	//  重置列表表单
	const reset = () => {
		resetHeaderState()
	}

	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		onChange: (selectedRowKeys: React.Key[], selectedRows: IPriceApplyItem[]) => {
			setSelectedRowKey(selectedRowKeys)
		},
		getCheckboxProps: (record: IPriceApplyItem) => ({
			disabled: selectedIds && selectedIds.includes(record.priceListId)
		})
	}

	const closeModal = () => {
		onClose()
		setTableData({ data: [] })
		setSelectedRowKey([])
	}

	const onOkBatch = () => {
		if (selectedRowKey.length === 0) return message.error('请选择价格申请单')
		const params = {
			commodityKeyList: commodityKeyList,
			excludeDeliveryId: excludeDeliveryId,
			priceApplicationId: selectedRowKey[0]
		}
		getPriceListForDelivery(params).then(({ data }) => {
			if (data) {
				onBatchConfirm(data)
				closeModal()
			}
		})
	}

	return (
		<>
			<Modal
				open={open}
				width={1200}
				title={'批量-关联价格申请单'}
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
				{batchNum > 0 && (
					<div style={{ marginLeft: '32px', marginBottom: '16px' }}>
						<div
							style={{
								display: 'flex',
								justifyContent: 'space-between',
								marginRight: '16px',
								marginLeft: '18px'
							}}
						>
							<span style={{ fontWeight: 600 }}>选择价格申请单</span>
							<span>已选{batchNum}项</span>
						</div>
						<div style={{ marginLeft: '18px' }}>已勾选商品将关联以下选择的价格申请单，</div>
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
				)}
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
					rowKey={batchNum > 0 ? 'id' : 'priceListId'}
					rowSelection={{ type: 'radio', ...rowSelection }}
					pagination={{
						disabled: tableData.loading,
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: headerState.size,
						current: headerState.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: sizeChangeHandle,
						onChange: pageChangeHandler
					}}
				></Table>
			</Modal>
		</>
	)
}

export default PriceApplyModal
