import { Button, ColumnsType, Form, Popover } from '@shared/deps/antd'
import { GoodsList } from '../type'
import modules from './goods.module.scss'
import { toPrice } from '@/utils/common'
import NumberControl from '@/components/number-control'
import { getDictDetails, ObjectMapStructure } from '@/utils/dict.handler'
import { deepCopy } from '@/utils'
const dict = await getDictDetails('commodity_attribute, commodity_price_type', false, ObjectMapStructure)

const keyObj = {
	'1': 'standardList',
	'2': 'nonstandardList',
	'4': 'secondClassList',
	'5': 'specializedToolList',
	'6': 'auxiliaryMaterialsList'
} as const
const getColumns = ({
	setCustomModal,
	selectedRowKeys,
	setTableList,
	tableList,
	type,
	selectedRows,
	setSelectedRows
}: {
	setCustomModal: React.Dispatch<
		React.SetStateAction<
			| {
					isOpen: boolean
					id: number
					commodityModel: string
					commodityCode: string
			  }
			| undefined
		>
	>
	selectedRowKeys: React.Key[]
	selectedRows?: GoodsList[]
	setSelectedRows: React.Dispatch<React.SetStateAction<GoodsList[] | undefined>>
	tableList: {
		nonstandardList: GoodsList[]
		standardList: GoodsList[]
		secondClassList: GoodsList[]
		specializedToolList: GoodsList[]
		auxiliaryMaterialsList: GoodsList[]
	}
	setTableList: React.Dispatch<
		React.SetStateAction<{
			nonstandardList: GoodsList[]
			standardList: GoodsList[]
			secondClassList: GoodsList[]
			specializedToolList: GoodsList[]
			auxiliaryMaterialsList: GoodsList[]
		}>
	>
	type: string
}) => {
	const columns: ColumnsType<GoodsList> = [
		{
			title: '序号',
			fixed: 'left',
			width: 60,
			render: (text: string, record, index) => <>{index + 1}</>
		},
		...(type === '2'
			? ([
					{
						title: '操作',
						fixed: 'left',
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
					}
			  ] as ColumnsType<GoodsList>)
			: []),

		{
			title: '报价单',
			fixed: 'left',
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
		// ...(['5', '6'].includes(type)
		// 	? ([
		// 			{
		// 				title: '采购编码',
		// 				width: 120,
		// 				dataIndex: 'purchaseCode',
		// 				render: text => (text ? text : '--')
		// 			}
		// 	  ] as ColumnsType<GoodsList>)
		// 	: []),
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
			render: text => (text ? text : text === null ? '暂无' : '--')
		},
		{
			title: '价格(元)',
			width: 200,
			dataIndex: 'price',
			align: 'right',
			render: (text: string | null, record) => (
				<div className={modules.flex1} style={{ color: '#f1771c', fontWeight: 'bold' }}>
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
			render: (text, record, index) => {
				let keyName = keyObj?.[type as keyof typeof keyObj]
				return (
					<>
						{selectedRowKeys.includes(record.commodityId) ? (
							<Form.Item
								name={[record.commodityId, 'num']}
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
									disabled={record.quotationBomId ? true : false}
									value={1}
									onChange={(num: number) => {
										console.log(num, type)
										let list = deepCopy(tableList)
										list[keyName][index].commodityTotalQty = num
										list[keyName][index].actualPaymentPrice =
											record.price === ''
												? ('￥--.--' as string)
												: record.price === null
												? null
												: String(num * Number(record.price))
										let rows: GoodsList[] | undefined = deepCopy(selectedRows)
										rows?.map(v => {
											if (v?.commodityId == record?.commodityId) {
												v.commodityTotalQty = num
												v.actualPaymentPrice = list[keyName][index].actualPaymentPrice
											}
											return v
										})
										setSelectedRows(rows)
										setTableList(list)
										// setTableList(prevState => {
										// 	const newTableList = { ...prevState }

										// 	newTableList[keyName] = [...prevState.nonstandardList]
										// 	newTableList[keyName][index].commodityTotalQty = num
										// 	newTableList[keyName][index].actualPaymentPrice =
										// 		record.price === ''
										// 			? ('￥--.--' as string)
										// 			: record.price === null
										// 			? null
										// 			: String(num * Number(record.price))
										// 	console.log(newTableList)

										// 	return newTableList
										// })
									}}
								/>
							</Form.Item>
						) : (
							'--'
						)}
					</>
				)
			}
		},
		{
			title: '小计金额(元)',
			width: 120,
			dataIndex: 'actualPaymentPrice',
			align: 'right',
			render: (text: number, record, index) => (
				<div style={{ color: '#f1771c', fontWeight: 'bold' }}>
					{record.price === null ? (
						'暂无'
					) : record.price === '' ? (
						'￥--.--'
					) : selectedRowKeys.includes(record.commodityId) ? (
						<div style={{ color: '#F1761C' }}>
							￥{record.commodityTotalQty === 1 ? toPrice(Number(record.price)) : toPrice(text)}
						</div>
					) : (
						'--'
					)}
				</div>
			)
		}
	]
	return columns
}
export { getColumns, keyObj }
