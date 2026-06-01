import { batchDisable, batchDisableContract, batchEnable, batchEnableContract, getCategoryTreeWithinUserProductLinePermissions, priceListForDisable, priceListForDisableContract, priceListForEnable, priceListForEnableContract } from "@/api/finance/price-apply"
import FormRender, { FormInstance, Schema } from "@/components/form-render"
import ResultModal, { IProps } from "@/components/result-modal"
import { IResponseData } from "@/interface/api"
import { storageKey } from '@/const'
import { useLocalStorageState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, Modal, Space, Table } from '@shared/deps/antd'
import { useEffect, useRef, useState } from '@shared/deps/react'

interface props {
	onClose: Function
	visible: boolean
	type: string
}

interface ItemColumn {
	orderInfoCode: string
}
export default (props: props) => {
	const { onClose, visible, type } = props
	const formRef = useRef<FormInstance>(null)
	const [customePageSize, setCustomePageSize] = useLocalStorageState<number | undefined>(storageKey('CustomePageSize'))

	const [tableData, setTableData] = useSetState<{
		data: any[]
		loading: boolean
		footerLoading: boolean
		total: number
		page: number
		size: number
		param: any
	}>({
		data: [],
		loading: false,
		footerLoading: false,
		total: 0,
		page: 1,
		size: customePageSize ?? 10,
		param: {}
	})
	const TableColumns = [
		{
			title: '序号',
			width: 80,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '价格编号',
			width: 200,
			dataIndex: 'priceCode',
			render: (text: string, record: ItemColumn) => text ? text : '--'
		},
		{
			title: '关联订单',
			width: 150,
			dataIndex: 'orderCode',
			render: (text: string, record: ItemColumn) => text ? text : '--'
		},
		{
			title: '商品型号',
			width: 200,
			dataIndex: 'commodityModel',
			render: (text: string, record: ItemColumn) => text ? text : '--'
		},
		{
			title: '商品编码',
			width: 150,
			dataIndex: 'commodityCode',
			render: (text: string, record: ItemColumn) => text ? text : '--'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string, record: ItemColumn) => text ? text : '--'
		},
	]
	const [categoryOptions, setCategoryOptions] = useState()
	const [resultData, setResultData] = useState<Omit<IProps, 'onOk'>>({
		visible: false,
		single: true,
		tableColumns: [
			...TableColumns,
			{
				title: '失败原因',
				dataIndex: 'failReason',
				render: (text: string) => text ? text : '--'
			},
		],
		title: '批量操作结果'
	})
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<any>([])
	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setSelectedRowKey(selectedRowKeys)
			setSelectedRows(selectedRows)
		},
	}
	const onQueryChange = () => {
		setSelectedRows([])
		setSelectedRowKey([])
	}

	const FormFooter = useMemoizedFn(() => (
		<div style={{ width: '100%' }}>
			<Space
				size={16}
				style={{
					display: 'flex',
					justifyContent: 'end',
					alignItems: 'center'
				}}
			>
				<Button
					type="primary"
					ghost
					onClick={() => {
						formRef.current?.resetFields()
						getPageList({ page: 1, size: tableData.size })
						onQueryChange()
					}}
				>
					重置
				</Button>
				<Button
					type="primary"
					onClick={() => {
						const param = formRef.current?.getValues()
						getPageList({
							...param,
							page: 1,
							size: tableData.size
						})
						onQueryChange()
					}}
				>
					查询
				</Button>
			</Space>
		</div>
	))
	const formList: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 90,
		displayType: 'row',
		properties: {
			categoryIdList: {
				type: 'array',
				title: '商品类目',
				placeholder: '请选择商品类目',
				widget: 'cascader',
				cellSpan: 2,
				labelWidth: '80px',
				props: {
					style: {
						width: '475px'
					},
					allowClear: true,
					multiple: true,
					fieldNames: {
						label: 'name',
						value: 'id',
						children: 'children'
					},
					options: categoryOptions,
					showSearch: true,
					showCheckedStrategy: 'SHOW_CHILD',
					maxTagCount: 1
				}
			},
			commodityModelAllLike: {
				type: 'string',
				title: '商品型号',
				widget: 'input',
				placeholder: '请输入商品型号',
				props: {
					maxLength: 100
				}
			},
			footer: {
				cellSpan: 3,
				widget: 'FormFooter',
			}
		}
	}
	const Footer = useMemoizedFn(() => (
		<div
			style={{
				display: 'flex',
				justifyContent: 'space-between',
			}}
		>
			<div style={{ fontWeight: 'bold' }}>
				<span>已选择 </span>
				<span style={{ color: '#503FA6' }}>{selectedRowKey.length}</span>
				<span> 项</span>
			</div>
			<Space size={16}>
				<Button type="primary" ghost onClick={() => onClose()}>
					取消
				</Button>
				<Button
					type="primary"
					loading={tableData.footerLoading}
					disabled={selectedRowKey.length === 0}
					onClick={() => {
						setTableData({ footerLoading: true })
						batchBtnFn[type]?.(selectedRows).then(({ data }) => {
							const { successNum = 0, failNum = 0, failCommodityList } = data
							onClose()
							setResultData({
								...resultData,
								visible: true,
								successCount: Number(successNum),
								failureCount: Number(failNum),
								failList: failCommodityList
							})
						}).finally(() => {
							setTableData({ footerLoading: false })

						})
					}}
				>
					{type.includes('Disable') ? '批量禁用' : '批量启用'}
				</Button>
			</Space>
		</div>
	))

	const pageListFn: Record<string, (data: object) => Promise<IResponseData<any>>> = {
		pricesDisable: priceListForDisable,
		pricesEnable: priceListForEnable,
		contractDisable: priceListForDisableContract,
		contractEnable: priceListForEnableContract,
	}

	const getPageList = useMemoizedFn((data: any) => {
		setTableData({ loading: true })
		const getParam = {
			...data,
			categoryIdList: data.categoryIdList?.map((i: number[]) => i?.[i.length - 1] ?? null),
		}

		pageListFn[type]?.(getParam).then(res => {
			setTableData({
				data: res.data.records,
				page: res.data.current,
				size: res.data.size,
				total: res.data.total,
				param: data
			})
		})
			.finally(() => {
				setTableData({ loading: false })
			})
	})

	const batchBtnFn: Record<string, (data: any) => Promise<IResponseData<any>>> = {
		pricesDisable: batchDisable,
		pricesEnable: batchEnable,
		contractDisable: batchDisableContract,
		contractEnable: batchEnableContract,
	}

	const init = useMemoizedFn(async () => {
		formRef.current?.resetFields()
		setSelectedRowKey([])
		setTableData({ data: [], loading: false, footerLoading: false })
		if (visible) {
			// 获取商品类目
			getPageList({ page: 1, size: tableData.size })
			await getCategoryTreeWithinUserProductLinePermissions().then(({ data }) => {
				setCategoryOptions(data)
			})
		}
	})

	useEffect(() => {
		init()
	}, [visible])

	return (
		<>
			{visible &&
				<Modal
					title={type.includes('Disable') ? '批量禁用-价格清单商品' : '批量启用-价格清单商品'}
					open={visible}
					width={1100}
					onCancel={() => onClose()}
					footer={<Footer />}
				>
					<FormRender
						// className={modules.content}
						style={{ width: '100%' }}
						ref={formRef}
						colon={false}
						schema={formList}
						widgets={{ FormFooter }}
					/>
					<Divider style={{margin: '0 0 16px 0'}}></Divider>
					<Table
						columns={TableColumns}
						dataSource={tableData.data}
						loading={tableData.loading}
						rowKey={'id'}
						rowSelection={rowSelection}
						scroll={{ y: window.innerHeight - 455 }}
						pagination={{
							disabled: tableData.loading,
							showQuickJumper: true,
							showSizeChanger: true,
							pageSize: tableData.size,
							current: tableData.page,
							total: tableData.total,
							showTotal: () => `共 ${tableData.total} 条记录`,
							pageSizeOptions: [10, 20, 30, 50, 100],
							onChange: (page, size) => {
								setCustomePageSize(size)
								getPageList({
									...tableData.param,
									page,
									size
								})
							}
						}}
					></Table>
				</Modal>
			}
			{
				resultData.visible &&
				<ResultModal
					{...resultData}
					onOk={() => {
						setTableData({ footerLoading: false })
						setResultData({ ...resultData, visible: false })
					}}
				/>
			}
		</>
	)
}
