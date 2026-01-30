import {
	pageForecastQuotationForPriceApplicationUsed,
} from '@/api/finance/price-apply'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Modal, Space, Table } from '@shared/deps/antd'
import { useContext, useEffect, useRef, useState } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import { getOrderStatusColor, lodashToFixed } from './const'
import { MainContext } from '@/components/layouts'
import { RowSelectionType } from 'antd/es/table/interface'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'

interface props {
	selectModal: {
		visible: boolean
		id: number
		commodityKeyList?: { [key: string]: number | string }[]
	}
	onClose: Function
	onAdd: Function
	dict: any
	summary: any
	customePageSize?: number
	setCustomePageSize?: Function
}

export default (props: props) => {
	const { selectModal, onClose, onAdd, dict, summary, customePageSize, setCustomePageSize } = props
	const { state } = useLocation()
	const { user } = useSelector((store: StoreState) => store.counter)

	const formRef = useRef<FormInstance>(null)
	const [tableData, setTableData] = useSetState<{
		data: any[]
		loading: boolean
		total: number
		page: number
		size: number
		param: any
	}>({
		data: [],
		loading: false,
		total: 0,
		page: 1,
		size: customePageSize ?? 10,
		param: {}
	})
	const [footerLoading, setFooterloading] = useState(false)
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<any>([])
	const rowSelection = {
		type: 'radio' as RowSelectionType,
		selectedRowKeys: selectedRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setSelectedRowKey(selectedRowKeys)
			setSelectedRows(selectedRows)
		},
	}

	const FormFooter = () => (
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
						getPageLeadingList({ page: 1, size: 10 })
					}}
				>
					重置
				</Button>
				<Button
					type="primary"
					onClick={() => {
						const param = formRef.current?.getValues()
						getPageLeadingList({
							...param,
							page: 1,
							size: 10
						})
					}}
				>
					查询
				</Button>
			</Space>
		</div>
	)
	const formList: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 90,
		displayType: 'row',

		properties: {
			codeAllLike: {
				type: 'string',
				title: '预报单号',
				widget: 'input',
				placeholder: '请输入预报单号',
				props: {
					maxLength: 100
				}
			},
			priceCodeAllLike: {
				type: 'string',
				title: '价格编号',
				widget: 'input',
				placeholder: '请输入价格编号',
				props: {
					maxLength: 100
				}
			},
			Footer: {
				type: 'string',
				widget: 'FormFooter'
			}
		}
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
				<Button
					type="primary"
					loading={footerLoading}
					disabled={selectedRows.length === 0}
					onClick={() => {
						setFooterloading(true)
						onAdd({ ...selectedRows[0], id: selectModal.id, keyList: selectModal.commodityKeyList?.map((item: any) => item.key) })
					}}
				>
					{'批量关联'}
				</Button>
			</Space>
		</div>
	)
	const getColumns = useMemoizedFn(() => {
		return [
			{
				title: '序号',
				render: (text: string, record: any, index: number) => <>{index + 1}</>
			},
			{ title: '预报单号', dataIndex: 'code' },
			{ title: '价格编码', dataIndex: 'priceCode' },
			{
				title: '特批',
				dataIndex: 'isSpecialApprove',
				render: (text: number) => text ? '是' : '否'
			},
			{
				title: '场景类型',
				dataIndex: 'sceneType',
				render: (text: number) => text ? dict?.finance_forecast_quotation_scene_type?.[text] : ''
			},
			{
				title: '状态',
				dataIndex: 'status',
				render: (text: number) => <span style={{ color: getOrderStatusColor(text) }}>{text ? dict.finance_forecast_quotation_status[text] : ''}</span>
			},
		]
	})
	const getPageLeadingList = useMemoizedFn((param: any) => {
		setTableData({ loading: true })
		pageForecastQuotationForPriceApplicationUsed({
			...param,
			priceApplicationSceneType: summary.sceneType,
			projectId: summary?.projectDetailState?.id ?? null,
			channelOutletsId: state?.type !== 'edit' ? user.outletsId : summary?.summary?.applicantId,
			commodityKeyList: selectModal.commodityKeyList,
			excludePriceApplicationId: summary?.summary?.id ?? null,
		})

			.then(res => {
				setTableData({
					data: res.data.records,
					page: res.data.current,
					size: res.data.size,
					total: res.data.total,
					param
				})
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	})


	const init = useMemoizedFn(() => {
		setFooterloading(false)
		if (selectModal.visible) {
			getPageLeadingList({ page: 1, size: customePageSize ?? 10 })
		} else {
			formRef.current?.resetFields()
			setSelectedRowKey([])
			setTableData({ data: [], loading: false })
		}
	})

	const { scrollSize } = useContext(MainContext)


	useEffect(init, [selectModal, customePageSize])

	return (
		<>
			<Modal
				title={'批量-关联预报单'}
				open={selectModal.visible}
				width={'calc(100vw - 240px)'}
				onCancel={() => onClose()}
				style={{ top: 60 }}
				footer={<Footer />}
			>
				<div>
					<FormRender
						// className={modules.content}
						style={{ width: '100%' }}
						ref={formRef}
						colon={false}
						schema={formList}
						widgets={{ FormFooter, }}
					/>
				</div>
				<Table
					columns={getColumns()}
					dataSource={tableData.data}
					loading={tableData.loading}
					rowKey={'forecastQuotationId'}
					rowSelection={rowSelection}
					scroll={{ y: (scrollSize?.height ?? 0) - 250 }}
					// className={modules.Table}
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
							if (size !== customePageSize) {
								setCustomePageSize && setCustomePageSize(size)
							}
							getPageLeadingList({
								...tableData.param,
								page,
								size
							})
						}
					}}
				></Table>
			</Modal>
		</>
	)
}
