import useNavigate from '@/hooks/use-navigate'
import React, { useEffect, useState, useMemo, useImperativeHandle } from '@shared/deps/react'
import { Table, Form, Button, Popover } from '@shared/deps/antd'
import { getContractOrderCommodity, orderSettleContract } from '@/api/home'

import { toPrice, getDictDetails } from '@/utils/common'
import CustomModal from './custom-modal'
import NumberControl from '@/components/number-control'
import type { ColumnsType } from '@shared/deps/antd'
import modules from './goods.module.scss'
import { GoodsList } from '../type'
import { QuotationList } from './contract-modal'
import { getColumns, keyObj } from './config'

interface Props {
	contractId: number // 合同ID
	contractName: string // 合同名称
	type: string // 1 标准商品 2 非标商品 4 二类订单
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
	quotationIdList: QuotationList[] // 报价单id列表
	getGoodsNum: (
		standard: number,
		nonstandard: number,
		secondOrder: number,
		specializedToolOrder: number,
		auxiliaryMaterials: number
	) => void // 商品信息tab数量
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
	// const [dict, setDict] = useState<{
	// 	commodity_attribute: Record<number, string>
	// 	commodity_price_type: Record<number, string>
	// }>()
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

	useEffect(() => {
		setSelectedRowKeys([])
		setSelectedRows([])
	}, [type])

	useEffect(() => {
		getGoodsNum(
			tableList.standardList.length,
			tableList.nonstandardList.length,
			tableList.secondClassList?.length,
			tableList.specializedToolList?.length,
			tableList?.auxiliaryMaterialsList?.length
		)
		// _getContractOrderCommodity()
	}, [contractId, quotationIdList, tableList])

	const rowSelection = {
		selectedRowKeys,
		getCheckboxProps: (record: GoodsList) => ({
			disabled: record.canOrderNum <= 0
		}),
		onChange: (selectedRowKeys: React.Key[], selectedRows: GoodsList[]) => {
			console.log('selectedRows', selectedRows, selectedRowKeys)

			setSelectedRowKeys(selectedRowKeys)

			setSelectedRows(
				selectedRows.map(item => {
					if (item.commodityTotalQty === 1) {
						item.actualPaymentPrice = Number(item.price)
					} else if (item.price) {
						item.actualPaymentPrice = (Number(item.price) * item.commodityTotalQty)
					}
					if (item.quotationBomId) {
						item.commodityTotalQty = item.canOrderNum
					}

					return item
				})
			)
		}
	}
	const totalPrice = useMemo(() => {
		if (selectedRows?.length) {
			let price: number | string = 0
			if (selectedRows.some(item => item.price === '')) {
				price = '--.--'
			}else if(selectedRows.some(item => item.price === null)){
				price = '暂无'
			}  else {
				price = (selectedRows as GoodsList[])
					.map(item => Number(item.actualPaymentPrice))
					.reduce((pre, cur) => pre + cur, 0)
			}
			return price
		} else {
			return 0
		}
	}, [selectedRowKeys, tableList])
	useEffect(() => {
		console.log('tableList', tableList, selectedRows,totalPrice)
		getTableData({
			totalSelect: selectedRows?.length
				? (selectedRows as GoodsList[]).map(item => item.commodityTotalQty).reduce((pre, cur) => pre + cur, 0)
				: 0,
			totalPrice: totalPrice,
			selectedRows: selectedRows
		})
	}, [selectedRows, tableList])
	let keyName = keyObj?.[type as keyof typeof keyObj]

	return (
		<>
			<Form form={form}>
				<Table
					columns={getColumns({
						selectedRowKeys,
						selectedRows,
						setSelectedRows,
						setCustomModal,
						setTableList,
						type,
						tableList
					})}
					rowKey={record => record.commodityId}
					rowSelection={{ type: 'checkbox', ...rowSelection }}
					// loading={tableLoading}
					dataSource={tableList[keyName]}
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
