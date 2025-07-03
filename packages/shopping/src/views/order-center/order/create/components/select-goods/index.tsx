import ChooseModal from '@/components/choose-modal'
import { useBoolean } from '@/hooks'
import { PlusOutlined } from '@ant-design/icons'
import { Button, Modal, Space, Table } from '@shared/deps/antd'
import React, { useEffect, useMemo, useState } from '@shared/deps/react'
import { getColumns, opptyType } from './config'
import { shoppingCartList } from '@/api/order/detail'
import { deepCopy, getDictDetails } from '@/utils/common'
import { productColumns } from '../../interface'
import { getCustomList } from '@/api/shopping-cart'
import { ObjectMapStructure } from '@/utils/dict.handler'
import modules from './index.module.scss'
import { useMemoizedFn, useResetState, useSafeState, useSetState } from '@shared/deps/ahooks'
import { TProduct } from '../../interface'
import { getCommodityNodesList } from '@/api/order'
import type { WidgetAddonsType } from '@shared/deps/form-render'
type Props = {
	productLine?: number
	standardOrder?: boolean
	addons: WidgetAddonsType
	supplierOutletsId?: number
	detail?: any
	onChange: (value: any) => void
}
let dict = await getDictDetails('commodity_attribute,shopping_cart_commodity_custom_type', false, ObjectMapStructure)
export default function index(props: Props) {
	let { productLine, addons, supplierOutletsId, standardOrder, detail, onChange } = props
	const [visible, setVisible] = useBoolean(false)
	const [params, setParams] = useSetState({
		productLine: productLine,
		standardOrder: standardOrder,
		supplierOutletsId: supplierOutletsId,
		page: 1,
		size: 10,
		total: 0,
		loading: false
	})
	const [cartGoods, setCartGoods] = useState([])
	const [selectedRows, setSelectedRows] = useState<any>([])
	useEffect(() => {
		if (visible) {
			getCartGoods()
		}
	}, [visible])
	const getCartGoods = async () => {
		setParams({ loading: true })

		let res: any = await shoppingCartList(params)
		setCartGoods(res.data)
		setParams({ total: res.data?.length, loading: false })
	}
	const disabledIds = useMemo(() => {
		if (visible) {
			return addons.getValueByPath('goodsList')?.map((v: TProduct) => {
				if (v.isEditCommodity && v.isCustomize) {
					return v.commodityKey
				}
				return `${v.commodityCode}${v.productionCode ? '/' + v.productionCode : ''}`
			})
		}
	}, [visible])

	const onSubmit = async (e: any) => {
		console.log(e);

		let keyList: any = []
		let commodityIds: number[] = []

		let list: TProduct[] = deepCopy(addons.getValueByPath('goodsList'))
		list.push(
			...e.map((val: any) => {
				if (val?.commodityCustomType == 2) {
					keyList.push(val.commodityKey)
				}
				return {
					...val,
					canPay: detail?.linkNodeInfo?.isNeedPayForOrder,
					commoditySpecifications: val.propertyList ? JSON.stringify(val.propertyList) : null,
					isEditCommodity: true,
					commodityAttribute: val?.attribute,
					commodityCode: val?.code,
					commodityModel: val?.model,
					commodityTotalQty: 1,
					commodityPriceType: val?.priceType,
					commodityPriceName: val?.priceName,
					commodityPrice:
						val?.commodityCustomType == 2
							? null
							: !detail?.linkNodeInfo?.isNeedPayForOrder && val.price
								? ''
								: val.price,
					// commodityPrice:val.price,
					isCustomize: val?.commodityCustomType == 2,
					showZero: !detail?.linkNodeInfo?.isNeedPayForOrder && val.price ? true : false
				}
			})
		)
		list?.map((v, index) => {
			commodityIds.push(v?.commodityId!)
			return {
				...v,
				index
			}
		})
		// lis
		list = await getNodesList(commodityIds, list)
		console.log('新commodityList', list, keyList);

		// setTableData(data)
		if (keyList?.length) {
			try {
				let res2: any = await getCustomList({ commodityKeyList: keyList })
				// let table: productColumns[] = deepCopy(tableData)
				list.map(item => {
					let key = res2.data.findIndex((v: { commodityKey: string }) => v.commodityKey == item.commodityKey)
					if (key > -1) {
						item.deliveryPeriod = res2.data[key].customVOList?.length
							? Math.max.apply(
								Math,
								res2.data[key].customVOList.map(
									(val: { deliveryPeriod: any }) => val.deliveryPeriod
								)
							)
							: null
						item.customizedFileList = res2.data[key].fileVOList
						item.customizedItemList = res2.data[key].customVOList
						item.customized = {
							isUserCustomization: res2.data[key].userCustomization,
							userCustomizationContent: res2.data[key].userCustomizationContent
						}
					}
					return item
				})
				onChange(list)
			} catch (error) {
				console.log(error)
			}
		} else {
			onChange(list)
		}
		setVisible.off()
	}
	const getNodesList = useMemoizedFn(async (commodityIds: number[], orginData: TProduct[]) => {
		let { data } = await getCommodityNodesList(commodityIds)
		let tabData: TProduct[] = []
		tabData = orginData?.map(val => {
			let key = data.findIndex((v: { commodityId: number | undefined }) => v.commodityId == val.commodityId)
			if (key > -1) {
				val.notesRequired = data[key]?.notesRequired
				val.notesPrompt = data[key]?.notesPrompt
			}
			return val
		})
		return tabData
	})
	const rowSelection = {
		onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
			setSelectedRows(selectedRows)
		},
		getCheckboxProps: (record: opptyType) => {
			// console.log(record)
			let key = ''
			if (record.commodityCustomType == 2) {
				key = record.commodityKey
			} else {
				key = record.code + `${record?.productionCode ? '/' + record?.productionCode : ''}`
			}
			return {
				disabled: disabledIds?.includes(key)
			}
		}
	}
	const pageChangeHandler = (page: number, pageSize: number) => {
		setParams((prev: any) => ({ ...prev, page: page, size: pageSize }))
	}
	const sizeChangeHandle = (page: number, pageSize: number) => {
		setParams((prev: any) => ({ ...prev, page: page, size: pageSize }))
	}
	const setRowKey = (record: opptyType) => {
		//如果是定制商品，使用购物车的key作为唯一值
		if (record.commodityCustomType == 2) {
			return record.commodityKey
		}
		return record.code + `${record?.productionCode ? '/' + record?.productionCode : ''}`
	}
	return (
		<div style={{ marginBottom: '10px', marginLeft: '8px' }}>
			<Button type="primary" onClick={setVisible.on}>
				<PlusOutlined />
				新增商品
			</Button>
			{/* <ChooseModal
				searchObj={{
					productLine: productLine,
					standardOrder: standardOrder,
					supplierOutletsId: supplierOutletsId
				}}
				disabledIds={goods?.map((v: { commodityKey: any; commodityId: number }) =>
					standardOrder ? v.commodityId.toString() : v.commodityKey.toString()
				)}
				keyName={standardOrder ? 'commodityId' : 'commodityKey'}
				getList={shoppingCartList}
				onClose={setVisible.off}
				onSubmit={onSubmit}
				visible={visible}
				title="选择商品"
				type="checkbox"
				columns={getColumns(dict)}
			></ChooseModal> */}
			<Modal
				className={modules['choose-table']}
				title={'选择商品'}
				width={1200}
				open={visible}
				onOk={() => onSubmit(selectedRows)}
				onCancel={setVisible.off}
				destroyOnHidden={true}
				footer={[
					<div>
						已选择 <span className={modules['footer-select-text']}>{selectedRows.length} </span>项
					</div>,
					<Space>
						<Button onClick={() => setVisible.off()}>取消</Button>
						<Button
							type="primary"
							disabled={selectedRows.length == 0}
							onClick={e => onSubmit(selectedRows)}
						>
							确定
						</Button>
					</Space>
				]}
			>
				<Table
					rowSelection={{
						type: 'checkbox',
						...rowSelection
					}}
					columns={getColumns(dict)}
					dataSource={cartGoods}
					rowKey={record => setRowKey(record)}
					loading={params.loading}
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: params.size,
						current: params.page,
						total: params.total,
						showTotal: () => `共 ${params.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: sizeChangeHandle,
						onChange: pageChangeHandler
					}}
				></Table>
			</Modal>
		</div>
	)
}
