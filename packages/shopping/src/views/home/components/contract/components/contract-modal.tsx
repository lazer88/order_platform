import React, { ChangeEvent, useEffect, useState } from '@shared/deps/react'
import { Modal, Table, Form, Input, Button, Row, Col } from '@shared/deps/antd'
import { getContractInfoByOrderPage } from '@/api/home'
import { customRegExp, getDictDetails } from '@/utils/common'
import './modal.scss'
import { ObjectStructure } from '@/utils/dict.handler'

interface Props {
	isModalOpen: boolean
	cancel: () => void
	confirm: (info: {
		id: number
		contractName: string
		companyNo: string
		contractNo: string
		orderQuotationForOrderDTOList: QuotationList[]
	}) => void
}
interface Loading {
	btnLoading: boolean
	tableLoading: boolean
}
interface SearchParams {
	contractNameAllLike: string
	contractNoAllLike: string
	size: number
	page: number
}
interface TableData {
	current: number
	pages: number
	size: number
	total: number
	records: ContractInfo[]
}
interface ContractInfo {
	id: number // 主键
	contractName: string // 合同名称
	contractNo: string // 合同编号
	contractType: number // 合同类型
	contractStatus: number // 合同状态
	// contractQuotationIds: number[] // 合同报价单
	orderQuotationForOrderDTOList: QuotationList[] // 合同报价单
	companyNo: string // 公司编号
}
export interface QuotationList {
	financeQuotationId: number
	quotationPriceListVersion: string
}
interface Dict {
	contract_type: Record<number, string>
	contract_status: Record<number, string>
}
export default (props: Props) => {
	const { isModalOpen, cancel, confirm } = props
	const [dict, setDict] = useState<Dict>()
	const [form] = Form.useForm()
	const [loading, setLoading] = useState<Loading>({ btnLoading: false, tableLoading: false })
	const [searchParams, setSearchParams] = useState<SearchParams>({
		contractNameAllLike: '',
		contractNoAllLike: '',
		size: 10,
		page: 1
	})
	const [tableData, setTableData] = useState<TableData>()
	const [selectedRows, setSelectedRows] = useState<ContractInfo[]>([])
	// 获取合同列表接口
	const _getContractInfoByOrderPage = async (isBtn = false) => {
		try {
			setLoading({
				btnLoading: isBtn,
				tableLoading: true
			})
			const res: { data: TableData } = await getContractInfoByOrderPage(searchParams)
			setTableData(res.data)
			setLoading({
				btnLoading: isBtn,
				tableLoading: false
			})
		} catch (err) {
			setLoading({
				btnLoading: isBtn,
				tableLoading: false
			})
		}
	}
	useEffect(() => {
		// 获取字典
		getDictDetails('contract_type, contract_status', false, ObjectStructure).then((res: Dict) => {
			setDict(res)
		})
		_getContractInfoByOrderPage()
	}, [searchParams])
	// 查询按钮回调事件
	const handleSubmit = () => {
		console.log('e', form.getFieldsValue())
		setSearchParams({
			size: 10,
			page: 1,
			contractNameAllLike: form.getFieldsValue().contractNameAllLike,
			contractNoAllLike: form.getFieldsValue().contractNoAllLike
		})
	}
	const columns = [
		{
			title: '序号',
			render: (text: string, record: ContractInfo, index: number) => <>{index + 1}</>
		},
		{
			title: '合同名称',
			dataIndex: 'contractName'
		},
		{
			title: '合同编号',
			render: (text: string, record: ContractInfo) => (
				<>{record.contractNo ? record.contractNo : record.companyNo}</>
			)
		},
		{
			title: '合同类型',
			dataIndex: 'contractType',
			render: (text: number) => <>{dict?.contract_type[text]}</>
		},
		{
			title: '签约状态',
			dataIndex: 'contractStatus',
			render: (text: number) => (
				<div style={{ color: String(text) === '42' ? '#B0AEB9' : '#503FA6',fontWeight:'600' }}>
					{dict?.contract_status[text]}
				</div>
			)
		}
	]
	const rowSelection = {
		onChange: (selectedRowKeys: React.Key[], selectedRows: ContractInfo[]) => {
			console.log('selectedRows', selectedRows)
			setSelectedRows(selectedRows)
		}
	}
	const pagination = {
		showQuickJumper: true,
		showSizeChanger: true,
		pageSize: tableData?.size,
		current: tableData?.current,
		total: tableData?.total,
		showTotal: () => `共 ${tableData?.total} 条记录`,
		pageSizeOptions: [10, 20, 30, 50, 100],
		onChange: (page: number, size: number) => {
			setSearchParams({
				...searchParams,
				page,
				size
			})
		}
	}
	return (
		<Modal
			className="contract-modal"
			title="选择合同"
			width="1200px"
			open={isModalOpen}
			onCancel={cancel}
			onOk={() => confirm(selectedRows[0])}
		>
			<Form form={form}>
				<Row>
					<Col span={7} offset={1}>
						<Form.Item name="contractNameAllLike" label="合同名称">
							<Input placeholder="请输入合同名称" maxLength={100} />
						</Form.Item>
					</Col>
					<Col span={7} offset={1}>
						<Form.Item name="contractNoAllLike" label="合同编号">
							<Input placeholder="请输入合同编号" maxLength={100} />
						</Form.Item>
					</Col>
					<Col span={5} offset={3}>
						<Form.Item>
							<Button
								style={{ margin: '0 10px 0 60px' }}
								onClick={() => {
									form.resetFields()
									setSearchParams({
										contractNameAllLike: '',
										contractNoAllLike: '',
										size: 10,
										page: 1
									})
								}}
							>
								重置
							</Button>
							<Button loading={loading.btnLoading} type="primary" onClick={handleSubmit}>
								查询
							</Button>
						</Form.Item>
					</Col>
				</Row>
			</Form>
			<div className="contract-modal-table">
				<Table
					loading={loading.tableLoading}
					rowKey={record => record.id}
					rowSelection={{ type: 'radio', ...rowSelection }}
					dataSource={tableData?.records}
					columns={columns}
					pagination={pagination}
					scroll={{ y:  'calc(100vh - 440px)' }}
				/>
			</div>
		</Modal>
	)
}
