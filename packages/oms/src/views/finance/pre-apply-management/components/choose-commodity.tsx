import React, { useState, useEffect, useMemo } from '@shared/deps/react'
import { Modal, Button, Table, Space, Typography } from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import { useMemoizedFn, useResetState, useSetState } from '@shared/deps/ahooks'
import { Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import lodash from '@shared/deps/lodash'
import dayjs from '@shared/deps/dayjs'
import { downloadFileFromStream } from '@/utils/common'

interface Props {
	title: string
	visible: boolean
	onClose: Function
	headerSchema: Schema
	type: 'checkbox' | 'radio'
	getData: Function
	handleList: Function
	getFailRecord: Function
}

type state = {
	modelAllLike?: string
	categoryIdList?: number[][]
	size: number
	page: number
}

export interface CommodityItem {
	id: number
	commodityCode?: string
	commodityModel?: string
	consultItemCode: string
	priceCode: string
	productionCode: string
	failReason?: string
}

const ChooseCommodity = (props: Props) => {
	const { title, visible, headerSchema, getData, handleList, getFailRecord, onClose, type } = props
	const [selectedRows, setSelectedRows] = useState<CommodityItem[]>([])
	const [submitLoading, setSubmitLoading] = useState<boolean>(false)
	const [state, setState, resetState] = useResetState<state>({ size: 10, page: 1 })
	const [tableData, setTableData] = useSetState<{ data: CommodityItem[]; loading: boolean; total: number }>({
		data: [],
		loading: false,
		total: 0
	})
	const [result, setResult, resetResult] = useResetState({
		executeFailKey: null,
		failNum: 0,
		failPriceCodes: [],
		successNum: 0
	})

	const columns = [
		{
			title: '序号',
			with: 70,
			render: (text: string, record: CommodityItem, index: number) => <>{index + 1}</>
		},
		{ title: '价格编号', dataIndex: 'priceCode', width: 170, render: (text: string) => <div>{text ?? '--'}</div> },
		{
			title: '关联咨询单',
			dataIndex: 'consultItemCode',
			width: 160,
			render: (text: string) => <div>{text ?? '--'}</div>
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel',
			width: 160,
			render: (text: string) => <div>{text ?? '--'}</div>
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			width: 160,
			render: (text: string) => <div>{text ?? '--'}</div>
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: 160,
			render: (text: string) => <div>{text ?? '--'}</div>
		}
	]
	const fileColumns = [
		{
			title: '序号',
			with: 70,
			render: (text: string, record: CommodityItem, index: number) => <>{index + 1}</>
		},
		{ title: '价格编号', dataIndex: 'priceCode', width: 160, render: (text: string) => <div>{text ?? '--'}</div> },
		{
			title: '关联咨询单',
			dataIndex: 'consultItemCode',
			width: 160,
			render: (text: string) => <div>{text ?? '--'}</div>
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel',
			width: 160,
			render: (text: string) => <div>{text ?? '--'}</div>
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			width: 160,
			render: (text: string) => <div>{text ?? '--'}</div>
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: 160,
			render: (text: string) => <div>{text ?? '--'}</div>
		},
		{
			title: '失败原因',
			dataIndex: 'failReason',
			width: 160,
			render: (text: string) => <div>{text ?? '--'}</div>
		}
	]

	useEffect(() => {
		if (visible) {
			resetState()
		}
	}, [visible])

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

	const hasResult = useMemo(() => {
		return result.failNum + result.successNum > 0
	}, [result.failNum, result.successNum])

	const onSelectedRowChange = (selectedRowKeys: React.Key[], selectedRows: CommodityItem[]) => {
		setSelectedRows(selectedRows) //更新数据
	}

	const rowSelection = {
		onChange: onSelectedRowChange
	}
	const Footer = () => (
		<div
			style={{
				display: 'flex',
				justifyContent: type == 'checkbox' && !hasResult ? 'space-between' : 'end',
				alignItems: 'center'
			}}
		>
			{type == 'checkbox' && !hasResult && <span>已选择{selectedRows.length}项</span>}
			<Space>
				{!hasResult && (
					<Button type="primary" ghost onClick={() => onCancel()}>
						取消
					</Button>
				)}
				<Button
					type="primary"
					disabled={!hasResult && selectedRows.length === 0}
					loading={submitLoading}
					onClick={onOk}
				>
					{hasResult ? '确定' : `批量${title}`}
				</Button>
			</Space>
		</div>
	)
	const onCancel = (update?: boolean) => {
		onClose(update)
	}
	const onOk = () => {
		if (hasResult) {
			onCancel()
			return
		}
		setSubmitLoading(true)
		resetResult()

		handleList(selectedRows)
			.then((res: any) => {
				const { code, data } = res
				setSubmitLoading(false)
				setResult(data)
				onCancel(true)
			})
			.finally(() => {
				setSubmitLoading(false)
			})
	}
	const downloadFail = useMemoizedFn(() => {
		getFailRecord({ failKey: result.executeFailKey }).then((res: any) => {
			const { data } = res
			const nowDate = dayjs().format('YYYY-MM-DD')
			const name = `预报单-批量${title}商品-执行失败原因说明-${nowDate}.xlsx`
			downloadFileFromStream(data, name)
		})
	})
	const reset = () => {
		resetState()
		setSelectedRows([])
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
				title={hasResult ? '批量操作结果' : `批量${title}-预报清单商品`}
				open={visible}
				width={1000}
				onCancel={() => onCancel()}
				footer={<Footer />}
			>
				{hasResult ? (
					<>
						<div>
							<div>
								成功
								<Typography.Text style={{ fontWeight: 700 }} type="success">
									{result.successNum}
								</Typography.Text>
								条
							</div>
							<div style={{ display: 'flex' }}>
								<div style={{ marginRight: 16 }}>
									失败
									<Typography.Text style={{ fontWeight: 700 }} type="danger">
										{result.failNum}
									</Typography.Text>
									条
								</div>
								{result.failNum > 0 && (
									<Button type="primary" ghost onClick={downloadFail}>
										<DownloadOutlined />
										下载失败原因说明
									</Button>
								)}
							</div>
						</div>

						{result.failPriceCodes?.length > 0 && (
							<Table
								columns={fileColumns}
								dataSource={result.failPriceCodes}
								rowKey="id"
								pagination={false}
							></Table>
						)}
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
