import React, { useEffect, useState, useMemo, useImperativeHandle } from '@shared/deps/react'
import { Table, Form, Button, Popover } from '@shared/deps/antd'
import { getContractOrderCommodity, orderSettleContract } from '@/api/home'
import { useNavigate } from 'react-router-dom'
import { toPrice, getDictDetails } from '@/utils/common'
import CustomModal from './custom-modal'
import NumberControl from '@/components/number-control'
import type { ColumnsType } from '@shared/deps/antd'
import { ObjectStructure } from '@/utils/dict.handler'
import modules from './goods.module.scss'
import { GoodsList } from '../type'
import { QuotationList } from './contract-modal'

interface Props {
	contractId: number // 合同ID
	contractName: string // 合同名称
	type: string // 1 标准商品 2 非标商品 4 二类订单
	tableList: {
		nonstandardList: GoodsList[]
		standardList: GoodsList[]
		secondClassList: GoodsList[]
	}
	setTableList: React.Dispatch<
		React.SetStateAction<{
			nonstandardList: GoodsList[]
			standardList: GoodsList[]
			secondClassList: GoodsList[]
		}>
	>
	quotationIdList: QuotationList[] // 报价单id列表
	getGoodsNum: (standard: number, nonstandard: number, secondOrder: number) => void // 商品信息tab数量
	getTableData: (e: {
		totalSelect: number
		totalPrice: string | number
		selectedRows: GoodsList[] | undefined
	}) => void
}
// 合同订单结算参数
interface CommodityList {
	priceApplicationNature: number //性质 1-正式 2-预估
	commodityId: number // 商品id
	commodityTotalQty: number // 商品总数
	deliveryPeriod: number // 供货期
	isCustomize: boolean // 是否定制
	productLine: number // 产品线
	quotationId: number // 报价单id
	quotationPriceListId: number // 报价单价格清单id
	priceApplicationId: number // 价格申请单id
	priceApplicationPriceType: string // 价格申请单的价格类型
	commodityPrice: string | null
	actualPaymentPrice: string | null
}
const Index = React.forwardRef((props: Props, ref) => {
	const {
		contractId,
		type = '1',
		quotationIdList,
		getGoodsNum,
		contractName,
		getTableData,
		tableList,
		setTableList
	} = props
	const [form] = Form.useForm()
	// const [tableLoading, setTableLoading] = useState<boolean>(false)
	const [dict, setDict] = useState<{
		commodity_attribute: Record<number, string>
		commodity_price_type: Record<number, string>
	}>()
	// 选中值key
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	// 选中值
	const [selectedRows, setSelectedRows] = useState<GoodsList[]>()
	const [customModal, setCustomModal] = useState<{
		isOpen: boolean
		id: number
		commodityModel: string
		commodityCode: string
	}>()
	const columns: Record<string, ColumnsType<GoodsList>> = {
		1: [
			{
				title: '序号',
				width: 60,
				render: (text: string, record, index) => <>{index + 1}</>
			},
			{
				title: '报价单',
				width: 140,
				dataIndex: 'quotationPriceCode',
				render: text => text ?? '--'
			},
			{
				title: '报价单版本',
				width: 140,
				dataIndex: 'quotationVersion',
				render: text => (text ? text : '--')
			},
			{
				title: '商品型号',
				width: 170,
				dataIndex: 'commodityModel'
			},
			{
				title: '商品编码',
				width: 120,
				ellipsis: { showTitle: true },
				dataIndex: 'commodityCode'
			},
			{
				title: '规格',
				width: 140,
				ellipsis: { showTitle: true },
				dataIndex: 'displayName',
				render: (displayName, record) => {
					let txt =
						record.commoditySpecifications &&
						JSON.parse(record.commoditySpecifications)
							?.map((v: { name: string; value: string }) => {
								return v.name + '：' + v.value
							})
							?.join('；')
					return (
						<div>
							{displayName ? (
								<Popover
									content={
										<div className={modules.displayName}>
											<div>{displayName}</div>
											<span>{txt}</span>
										</div>
									}
									placement="topLeft"
								>
									{displayName}
								</Popover>
							) : (
								<div>--</div>
							)}
						</div>
					)
				}
			},
			{
				title: '生产用编码',
				width: 140,
				dataIndex: 'productionCode',
				ellipsis: { showTitle: true },
				render: text =>
					text ? (
						<Popover content={text} placement="topLeft">
							{text}
						</Popover>
					) : (
						'--'
					)
			},
			{
				title: '是否标品',
				width: 90,
				dataIndex: 'attribute',
				render: (text: number) => <>{dict?.commodity_attribute[text]}</>
			},
			{
				title: '是否定制',
				width: 90,
				dataIndex: 'isCustomizable',
				render: (text: boolean) => <>{text ? '定制' : '非定制'}</>
			},
			{
				title: '供货期(天)',
				width: 100,
				dataIndex: 'deliveryPeriod',
				render: (text: number) => <>{text ? text : '--'}</>
			},
			{
				title: '价格类型',
				width: 240,
				dataIndex: 'priceType',
				render: text => text ?? '--'
			},
			{
				title: '价格(元)',
				width: 200,
				dataIndex: 'price',
				align: 'right',
				render: (text: string | null, record) => (
					<div className={modules.flex1}>
						{Number(record?.nature) === 2 ? <span className={modules.nature}>预估</span> : ''}
						{text === '' ? (
							'￥--.--'
						) : text === null ? (
							'暂无'
						) : (
							<div style={{ color: '#F1761C' }}>￥{toPrice(Number(text ? text : 0))}</div>
						)}
					</div>
				)
			},
			{
				title: '数量',
				width: 80,
				align: 'right',
				dataIndex: 'approvedQuantity'
			},
			{
				title: '可下单数量',
				width: 110,
				align: 'right',
				dataIndex: 'canOrderNum'
			},
			{
				title: '选择数量',
				width: 130,
				dataIndex: 'commodityTotalQty',
				align: 'right',
				render: (text, record, index) => (
					<>
						{selectedRowKeys.includes(record.quotationPriceListId) ? (
							<Form.Item
								name={[record.quotationPriceListId, 'num']}
								initialValue={text}
								rules={[
									({ getFieldValue }) => ({
										validator(_, value) {
											if (value <= record.canOrderNum) {
												return Promise.resolve()
											}
											return Promise.reject(new Error('不能超过可下单数量'))
										}
									})
								]}
							>
								<NumberControl
									type="list"
									value={1}
									onChange={(num: number) => {
										setTableList(prevState => {
											const newTableList = { ...prevState }
											newTableList.standardList = [...prevState.standardList]
											newTableList.standardList[index].commodityTotalQty = num
											newTableList.standardList[index].actualPaymentPrice =
												record.price === ''
													? ('￥--.--' as string)
													: record.price === null
													? null
													: String(num * Number(record.price))
											return newTableList
										})
									}}
								/>
							</Form.Item>
						) : (
							'--'
						)}
					</>
				)
			},
			{
				title: '小计金额(元)',
				width: 120,
				dataIndex: 'actualPaymentPrice',
				align: 'right',
				render: (text: number, record, index) => (
					<>
						{record.price === null || record.price === '' ? (
							'￥--.--'
						) : selectedRowKeys.includes(record.quotationPriceListId) ? (
							<div style={{ color: '#F1761C' }}>
								￥{record.commodityTotalQty === 1 ? toPrice(Number(record.price)) : toPrice(text)}
							</div>
						) : (
							'--'
						)}
					</>
				)
			}
		],
		2: [
			{
				title: '序号',
				width: 60,
				render: (text: string, record, index) => <>{index + 1}</>
			},
			{
				title: '操作',
				width: 90,
				dataIndex: 'isCustom',
				render: (text: number, record, index) => (
					<>
						{text ? (
							<Button
								type="link"
								onClick={() =>
									setCustomModal({
										isOpen: true,
										id: record.quotationPriceListId,
										commodityCode: record.commodityCode,
										commodityModel: record.commodityModel
									})
								}
							>
								定制要求
							</Button>
						) : (
							'--'
						)}
					</>
				)
			},
			{
				title: '报价单',
				width: 140,
				dataIndex: 'quotationPriceCode',
				render: text => text ?? '--'
			},
			{
				title: '报价单版本',
				width: 140,
				dataIndex: 'quotationVersion',
				render: text => (text ? text : '--')
			},
			{
				title: '商品型号',
				width: 170,
				dataIndex: 'commodityModel'
			},
			{
				title: '商品编码',
				width: 120,
				dataIndex: 'commodityCode'
			},
			{
				title: '规格',
				width: 140,
				ellipsis: { showTitle: true },
				dataIndex: 'displayName',
				render: (displayName, record) => {
					let txt =
						record.commoditySpecifications &&
						JSON.parse(record.commoditySpecifications)
							?.map((v: { name: string; value: string }) => {
								return v.name + '：' + v.value
							})
							?.join('；')
					return (
						<>
							{displayName ? (
								<Popover
									content={
										<div className={modules.displayName}>
											<div>{displayName}</div>
											<span>{txt}</span>
										</div>
									}
									placement="topLeft"
								>
									{displayName}
								</Popover>
							) : (
								<div>--</div>
							)}
						</>
					)
				}
			},
			{
				title: '生产用编码',
				width: 140,
				dataIndex: 'productionCode',
				ellipsis: { showTitle: true },
				render: text =>
					text ? (
						<Popover content={text} placement="topLeft">
							{text}
						</Popover>
					) : (
						'--'
					)
			},
			{
				title: '是否标品',
				width: 90,
				dataIndex: 'attribute',
				render: (text: number) => <>{dict?.commodity_attribute[text]}</>
			},
			{
				title: '是否定制',
				width: 90,
				dataIndex: 'isCustom',
				render: (text: number) => <>{text ? '定制' : '非定制'}</>
			},
			{
				title: '供货期(天)',
				width: 100,
				dataIndex: 'deliveryPeriod',
				render: (text: number) => <>{text ? text : '--'}</>
			},
			{
				title: '价格类型',
				width: 240,
				dataIndex: 'priceType',
				render: text => text ?? '--'
			},
			{
				title: '价格(元)',
				width: 200,
				dataIndex: 'price',
				align: 'right',
				render: (text: string | null, record) => (
					<div className={modules.flex1}>
						{Number(record?.nature) === 2 ? <span className={modules.nature}>预估</span> : ''}
						{text === '' ? (
							'￥--.--'
						) : text === null ? (
							'暂无'
						) : (
							<div style={{ color: '#F1761C' }}>￥{toPrice(Number(text ? text : 0))}</div>
						)}
					</div>
				)
			},
			{
				title: '数量',
				width: 80,
				align: 'right',
				dataIndex: 'approvedQuantity'
			},
			{
				title: '可下单数量',
				width: 110,
				align: 'right',
				dataIndex: 'canOrderNum'
			},
			{
				title: '选择数量',
				width: 130,
				dataIndex: 'commodityTotalQty',
				align: 'right',
				render: (text, record, index) => (
					<>
						{selectedRowKeys.includes(record.quotationPriceListId) ? (
							<Form.Item
								name={[record.quotationPriceListId, 'num']}
								initialValue={text}
								rules={[
									({ getFieldValue }) => ({
										validator(_, value) {
											if (value <= record.canOrderNum) {
												return Promise.resolve()
											}
											return Promise.reject(new Error('不能超过可下单数量'))
										}
									})
								]}
							>
								<NumberControl
									type="list"
									value={1}
									onChange={(num: number) => {
										setTableList(prevState => {
											const newTableList = { ...prevState }
											newTableList.nonstandardList = [...prevState.nonstandardList]
											newTableList.nonstandardList[index].commodityTotalQty = num
											newTableList.nonstandardList[index].actualPaymentPrice =
												record.price === ''
													? ('￥--.--' as string)
													: record.price === null
													? null
													: String(num * Number(record.price))
											return newTableList
										})
									}}
								/>
							</Form.Item>
						) : (
							'--'
						)}
					</>
				)
			},
			{
				title: '小计金额(元)',
				width: 120,
				dataIndex: 'actualPaymentPrice',
				align: 'right',
				render: (text: number, record, index) => (
					<>
						{record.price === null || record.price === '' ? (
							'￥--.--'
						) : selectedRowKeys.includes(record.quotationPriceListId) ? (
							<div style={{ color: '#F1761C' }}>
								￥{record.commodityTotalQty === 1 ? toPrice(Number(record.price)) : toPrice(text)}
							</div>
						) : (
							'--'
						)}
					</>
				)
			}
		],
		4: [
			{
				title: '序号',
				width: 60,
				render: (text: string, record, index) => <>{index + 1}</>
			},
			{
				title: '报价单',
				width: 140,
				dataIndex: 'quotationPriceCode',
				render: text => text ?? '--'
			},
			{
				title: '报价单版本',
				width: 140,
				dataIndex: 'quotationVersion',
				render: text => (text ? text : '--')
			},
			{
				title: '商品型号',
				width: 170,
				dataIndex: 'commodityModel'
			},
			{
				title: '商品编码',
				width: 120,
				ellipsis: { showTitle: true },
				dataIndex: 'commodityCode'
			},
			{
				title: '规格',
				width: 140,
				ellipsis: { showTitle: true },
				dataIndex: 'displayName',
				render: (displayName, record) => {
					let txt =
						record.commoditySpecifications &&
						JSON.parse(record.commoditySpecifications)
							?.map((v: { name: string; value: string }) => {
								return v.name + '：' + v.value
							})
							?.join('；')
					return (
						<div>
							{displayName ? (
								<Popover
									content={
										<div className={modules.displayName}>
											<div>{displayName}</div>
											<span>{txt}</span>
										</div>
									}
									placement="topLeft"
								>
									{displayName}
								</Popover>
							) : (
								<div>--</div>
							)}
						</div>
					)
				}
			},
			{
				title: '生产用编码',
				width: 140,
				dataIndex: 'productionCode',
				ellipsis: { showTitle: true },
				render: text =>
					text ? (
						<Popover content={text} placement="topLeft">
							{text}
						</Popover>
					) : (
						'--'
					)
			},
			{
				title: '是否标品',
				width: 90,
				dataIndex: 'attribute',
				render: (text: number) => <>{dict?.commodity_attribute[text]}</>
			},
			{
				title: '是否定制',
				width: 90,
				dataIndex: 'isCustomizable',
				render: (text: boolean) => <>{text ? '定制' : '非定制'}</>
			},
			{
				title: '供货期(天)',
				width: 100,
				dataIndex: 'deliveryPeriod',
				render: (text: number) => <>{text ? text : '--'}</>
			},
			{
				title: '价格类型',
				width: 240,
				dataIndex: 'priceType',
				render: text => text ?? '--'
			},
			{
				title: '价格(元)',
				width: 200,
				dataIndex: 'price',
				align: 'right',
				render: (text: string | null, record) => (
					<div className={modules.flex1}>
						{Number(record?.nature) === 2 ? <span className={modules.nature}>预估</span> : ''}
						{text === '' ? (
							'￥--.--'
						) : text === null ? (
							'暂无'
						) : (
							<div style={{ color: '#F1761C' }}>￥{toPrice(Number(text ? text : 0))}</div>
						)}
					</div>
				)
			},
			{
				title: '数量',
				width: 80,
				align: 'right',
				dataIndex: 'approvedQuantity'
			},
			{
				title: '可下单数量',
				width: 110,
				align: 'right',
				dataIndex: 'canOrderNum'
			},
			{
				title: '选择数量',
				width: 130,
				dataIndex: 'commodityTotalQty',
				align: 'right',
				render: (text, record, index) => (
					<>
						{selectedRowKeys.includes(record.quotationPriceListId) ? (
							<Form.Item
								name={[record.quotationPriceListId, 'num']}
								initialValue={text}
								rules={[
									({ getFieldValue }) => ({
										validator(_, value) {
											if (value <= record.canOrderNum) {
												return Promise.resolve()
											}
											return Promise.reject(new Error('不能超过可下单数量'))
										}
									})
								]}
							>
								<NumberControl
									type="list"
									value={1}
									onChange={(num: number) => {
										setTableList(prevState => {
											const newTableList = { ...prevState }
											newTableList.secondClassList = [...prevState.secondClassList]
											newTableList.secondClassList[index].commodityTotalQty = num
											newTableList.secondClassList[index].actualPaymentPrice =
												record.price === ''
													? ('￥--.--' as string)
													: record.price === null
													? null
													: String(num * Number(record.price))
											return newTableList
										})
									}}
								/>
							</Form.Item>
						) : (
							'--'
						)}
					</>
				)
			},
			{
				title: '小计金额(元)',
				width: 120,
				dataIndex: 'actualPaymentPrice',
				align: 'right',
				render: (text: number, record, index) => (
					<>
						{record.price === null || record.price === '' ? (
							'￥--.--'
						) : selectedRowKeys.includes(record.quotationPriceListId) ? (
							<div style={{ color: '#F1761C' }}>
								￥{record.commodityTotalQty === 1 ? toPrice(Number(record.price)) : toPrice(text)}
							</div>
						) : (
							'--'
						)}
					</>
				)
			}
		]
	}
	// const [tableList, setTableList] = useState<{
	// 	nonstandardList: GoodsList[]
	// 	standardList: GoodsList[]
	// 	secondClassList: GoodsList[]
	// }>({
	// 	nonstandardList: [],
	// 	standardList: [],
	// 	secondClassList: []
	// })
	useEffect(() => {
		setSelectedRowKeys([])
		setSelectedRows([])
	}, [type])

	// 获取字典
	useEffect(() => {
		getDictDetails('commodity_attribute, commodity_price_type', false, ObjectStructure).then(
			(res: { commodity_attribute: Record<number, string>; commodity_price_type: Record<number, string> }) => {
				console.log('Dict====>', res)
				setDict(res)
			}
		)
		getGoodsNum(tableList.standardList.length, tableList.nonstandardList.length, tableList.secondClassList?.length)
		// _getContractOrderCommodity()
	}, [contractId, quotationIdList, tableList])

	const rowSelection = {
		onChange: (selectedRowKeys: React.Key[], selectedRows: GoodsList[]) => {
			setSelectedRowKeys(selectedRowKeys)
			setSelectedRows(selectedRows)
			selectedRows.forEach(item => {
				if (item.commodityTotalQty === 1) item.actualPaymentPrice = item.price
			})
		}
	}
	const totalPrice = useMemo(() => {
		if (selectedRows?.length) {
			let price: number | string = 0
			if (selectedRows.some(item => item.price === '')) {
				price = '--.--'
			} else {
				price = (selectedRows as GoodsList[])
					.map(item => Number(item.actualPaymentPrice))
					.reduce((pre, cur) => pre + cur, 0)
			}
			return price
		} else {
			return 0
		}
	}, [selectedRowKeys, tableList.standardList, tableList.nonstandardList, tableList.secondClassList])
	useMemo(() => {
		console.log('tableList', tableList, selectedRows)
		getTableData({
			totalSelect: selectedRows?.length
				? (selectedRows as GoodsList[]).map(item => item.commodityTotalQty).reduce((pre, cur) => pre + cur, 0)
				: 0,
			totalPrice: totalPrice,
			selectedRows: selectedRows
		})
		// if (selectedRows?.length) {
		// 	return
		// } else {
		// 	return 0
		// }
	}, [selectedRows, tableList.standardList, tableList.nonstandardList, tableList.secondClassList])
	// useImperativeHandle(ref, () => ({
	// 	totalSelect,
	// 	totalPrice,
	// 	selectedRows,
	// 	IconSettle
	// }))
	return (
		<>
			<Form form={form}>
				<Table
					columns={columns[type]}
					rowKey={record => record.quotationPriceListId}
					rowSelection={{ type: 'checkbox', ...rowSelection }}
					// loading={tableLoading}
					dataSource={
						type === '1'
							? tableList.standardList
							: type === '2'
							? tableList.nonstandardList
							: tableList.secondClassList
					}
					scroll={{ y: 420, x: 1200 }}
					pagination={false}
					// style={{ height: '465px' }}
				/>
			</Form>
			{customModal?.isOpen && (
				<CustomModal
					id={customModal.id}
					open={customModal.isOpen}
					close={() => setCustomModal({ ...customModal, isOpen: false })}
					commodityCode={customModal.commodityCode}
					commodityModel={customModal.commodityModel}
				/>
			)}
		</>
	)
})
export default Index
