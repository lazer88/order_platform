import { PRICE_TYPE_ENUM } from '@/views/finance/price-list/config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Dropdown, Form, Space, Table } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useState } from '@shared/deps/react'
import { COMMODITY_ADJUST_ENUM, IBasicAdjustTableItem, IBasicCommodityItem } from '../../../../interface'
import { getColumns } from '../../config'
import RelateCommodity from '../../../relate-commodity'
import ChooseCommodity from '../../../choose-commodity'
import PriceListImport from '@/views/finance/price-list/components/price-list-import'
import { checkPricingCodeReady, getListCommodityKey } from '@/api/finance/price-list'
import TitleBar from '@/components/title-bar'
import React from '@shared/deps/react'
import { ICustomerData, ISetPriceData } from '../../../../add/components/customer-scope/interface'
import _ from 'lodash'

interface IProps {
	businessClassification: number
	loading: boolean
	id: number
	productLineValue: number
	openDrawer: boolean
}

const CommodityPrice: FC<IProps> = (props: IProps) => {
	const { businessClassification, loading, id, productLineValue, openDrawer } = props
	const [chooseVisible, setChooseVisible] = useSetState<{ open: boolean; type: COMMODITY_ADJUST_ENUM }>({
		open: false,
		type: COMMODITY_ADJUST_ENUM.EDIT
	})
	const [addVisible, setAddVisible] = useState<boolean>(false)
	const [importModal, setImportModal] = useSetState({ open: false, priceType: 0, importType: 0 })
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [existCommodityIds, setExistCommodityIds] = useSetState<{ idArr: number[]; productionCodeIdArr: number[] }>({
		idArr: [],
		productionCodeIdArr: []
	})
	const form = Form.useFormInstance()
	const [page, setPage] = useState({ page: 1, size: 10 })

	const handleClickDropMenu = useMemoizedFn((key: string) => {
		switch (key) {
			case '1':
				setAddVisible(true)
				break
			case '2':
				setImportModal({ open: true, importType: businessClassification, priceType: PRICE_TYPE_ENUM.BASIC })
				break
			case '3':
				setChooseVisible({ open: true, type: COMMODITY_ADJUST_ENUM.EDIT })
				break
			case '4':
				setChooseVisible({ open: true, type: COMMODITY_ADJUST_ENUM.DELETE })
				break
			default:
				break
		}
	})

	//  批量删除
	const batchDel = useMemoizedFn(() => {
		const { commodityAdjust = [], customerScope = [] } = form.getFieldsValue()
		const newData = commodityAdjust.filter((i: IBasicAdjustTableItem) => !selectedRowKey.includes(i.key))
		form.setFieldsValue({ commodityAdjust: newData })
		setSelectedRowKey([])
		let delAddDataIndexArr: number[] = []
		commodityAdjust?.forEach((i: IBasicAdjustTableItem, index: number) => {
			if (selectedRowKey.includes(i.key) && i.type === 10) delAddDataIndexArr.push(index)
		})
		handleChangePage(newData?.length)
		if (delAddDataIndexArr?.length > 0) {
			//  删除了新增类型的商品
			const newCustomerScope = customerScope?.map((i: ICustomerData) => {
				//  修改客户范围的价格设置
				const { priceConfigList: currentPriceConfigList = [] } = i
				let newPriceConfigList = [...currentPriceConfigList]
				delAddDataIndexArr.forEach((j: number) => {
					newPriceConfigList.splice(j, 1)
				})
				return { ...i, priceConfigList: newPriceConfigList }
			})
			form.setFieldsValue({ customerScope: newCustomerScope })
		}
	})

	//  删除
	const delFn = useMemoizedFn((currentIndex: number) => {
		const { commodityAdjust = [], customerScope = [] } = form.getFieldsValue()
		const currentData = commodityAdjust?.[currentIndex]
		const currentType = currentData?.type
		const newData = commodityAdjust.filter((i: IBasicAdjustTableItem, index: number) => currentIndex !== index)
		form.setFieldsValue({ commodityAdjust: newData })
		handleChangePage(newData?.length)
		if (currentType === 10) {
			// 删除了新增类型的商品
			const newCustomerScope = customerScope?.map((i: ICustomerData) => {
				//  修改客户范围的价格设置
				const { priceConfigList: currentPriceConfigList = [] } = i
				let newPriceConfigList = [...currentPriceConfigList]
				newPriceConfigList.splice(currentIndex, 1)
				return { ...i, priceConfigList: newPriceConfigList }
			})
			form.setFieldsValue({ customerScope: newCustomerScope })
		}
	})

	//  删除完当前页数据时处理page
	const handleChangePage = useMemoizedFn((newDataLength: number) => {
		if (newDataLength > 0) {
			const changePage = _.ceil(newDataLength / page.size)
			if (changePage < page.page) {
				console.log({ ...page, page: changePage })
				setPage({ ...page, page: changePage })
			}
		}
	})
	// 校验定价编码
	const checkPricingCode = useMemoizedFn(async (record: IBasicAdjustTableItem, key: number, value: string) => {
		let errorMsg = ''
		if (record.applicationDimension === 1 && record.productionCode !== value && value) {
			errorMsg = '与生产用编码不一致'
		}
		if (record.applicationDimension === 2 && value) {
			try {
				const res = await checkPricingCodeReady({ commodityId: record.commodityId, pricingCode: value });
				errorMsg = res?.data?.failMsg || '';
			} catch (err) {
				console.error('checkPricingCodeReady error:', err);
			}
		}
		form.setFields([
			{
				name: ['commodityAdjust', key, 'pricingCode'],
				errors: errorMsg ? [errorMsg] : [],
			},
		]);
	})
	const columns = useMemo(() => {
		return getColumns(delFn, checkPricingCode, businessClassification, page)
	}, [delFn, businessClassification, page])

	//  选择商品
	const confirmCommodity = (data: any) => {
		const currentData = form.getFieldValue('commodityAdjust') ?? []
		const chooseData = data.map((i: any) => {
			return {
				...i,
				commodityId: i.id, //  接口字段名不同导致要转换
				initPrice: i.price, //  初始商品单价
				initPurchasePrice: i.purchasePrice, //  初始采购单价
				type: chooseVisible.type === COMMODITY_ADJUST_ENUM.EDIT ? 11 : 2
			}
		})
		const newData = [...currentData, ...chooseData]
		form.setFieldsValue({ commodityAdjust: newData })
	}

	const selectedIds = useMemo(() => {
		//  监听form中commodityAdjust数组变化即可，因为新增调整商品不能修改调整类型
		const commodityAdjust = form.getFieldValue('commodityAdjust')
		const addData = commodityAdjust?.filter((i: { type: number }) => i.type === 10) ?? []
		const { idArr, productionCodeIdArr } = addData?.reduce(
			(
				acc: { idArr: number[]; productionCodeIdArr: number[] },
				curr: { commodityId?: number; productionCodeId?: number }
			) => {
				if (curr.commodityId) acc.idArr.push(curr.commodityId)
				if (curr.productionCodeId) acc.productionCodeIdArr.push(curr.productionCodeId)
				return acc
			},
			{ idArr: [], productionCodeIdArr: [] }
		)
		const obj = {
			ids: [...idArr, ...existCommodityIds.idArr],
			idsChild: [...productionCodeIdArr, ...existCommodityIds.productionCodeIdArr]
		}
		return obj
	}, [existCommodityIds, form.getFieldValue('commodityAdjust')])

	//  新增商品
	const addCommodity = useMemoizedFn((data: IBasicCommodityItem[]) => {
		const { commodityAdjust = [], customerScope = [] } = form.getFieldsValue()
		const chooseData = data.map((i: IBasicCommodityItem) => {
			return {
				...i,
				type: 10,
				commodityId: i.id //  接口字段不统一需要转换
			}
		})
		//  修改客户范围的价格设置
		const newCustomerScope = customerScope?.map((i: ICustomerData) => {
			const { priceConfigList: currentPriceConfigList = [] } = i
			return { ...i, priceConfigList: [...currentPriceConfigList, ...chooseData] }
		})
		const newData = [...commodityAdjust, ...chooseData]
		form.setFieldsValue({ commodityAdjust: newData, customerScope: newCustomerScope })
	})

	//  导入商品
	const importData = useMemoizedFn(data => {
		const { commodityAdjust = [], customerScope = [] } = form.getFieldsValue()
		const chooseData = data.map((i: any) => {
			return {
				...i,
				type: 10,
				category: i.categoryPathName,
				model: i.commodityModel,
				code: i.commodityCode,
				key: `${i.commodityId}+${i.productionCodeId}`
			}
		})
		//  修改客户范围的价格设置
		const newCustomerScope = customerScope?.map((i: ICustomerData) => {
			const { priceConfigList: currentPriceConfigList = [] } = i
			return { ...i, priceConfigList: [...currentPriceConfigList, ...chooseData] }
		})
		const newData = [...commodityAdjust, ...chooseData]
		form.setFieldsValue({ commodityAdjust: newData, customerScope: newCustomerScope })
	})

	useEffect(() => {
		if (openDrawer) {
			getPriceListExistCommodity()
		} else {
			setSelectedRowKey([])
			setExistCommodityIds({ idArr: [], productionCodeIdArr: [] })
			setPage({ page: 1, size: 10 })
		}
	}, [openDrawer])

	//  获取当前价格表已存在的商品
	const getPriceListExistCommodity = useMemoizedFn(() => {
		getListCommodityKey(id).then(({ data }) => {
			const { idArr, productionCodeIdArr } = data.reduce(
				(
					acc: { idArr: number[]; productionCodeIdArr: number[] },
					curr: { commodityId?: number; productionCodeId?: number }
				) => {
					if (curr.commodityId) acc.idArr.push(curr.commodityId)
					if (curr.productionCodeId) acc.productionCodeIdArr.push(curr.productionCodeId)
					return acc
				},
				{ idArr: [], productionCodeIdArr: [] }
			)
			setExistCommodityIds(prev => ({
				idArr: [...prev.idArr, ...idArr],
				productionCodeIdArr: [...prev.productionCodeIdArr, ...productionCodeIdArr]
			}))
		})
	})

	return (
		<div style={{ marginBottom: '16px' }}>
			<TitleBar label="商品价格" />
			<div
				style={{
					display: 'flex',
					alignItems: 'baseline',
					justifyContent: 'space-between',
					marginBottom: '16px'
				}}
			>
				<Space>
					<Dropdown
						menu={{
							items: [
								{ label: '新增商品(选择)', key: '1' },
								{ label: '新增商品(导入)', key: '2' },
								{ label: '修改商品价格', key: '3' },
								{ label: '删除商品', key: '4' }
							],
							onClick: v => handleClickDropMenu(v.key)
						}}
					>
						<Button type="primary">添加调整</Button>
					</Dropdown>
					{selectedRowKey.length > 0 && (
						<Button type="primary" ghost onClick={batchDel} danger>
							批量删除
						</Button>
					)}
				</Space>
				{selectedRowKey.length > 0 && <span>已选择{selectedRowKey.length}项</span>}
			</div>
			<Form.List name={'commodityAdjust'}>
				{() => {
					const value = form.getFieldValue('commodityAdjust')
					return (
						<Table
							rowKey={(record: IBasicAdjustTableItem) => record.key}
							dataSource={value}
							columns={columns}
							scroll={{ x: 800, y: 300 }}
							loading={loading}
							rowSelection={{
								type: 'checkbox',
								columnWidth: 50,
								selectedRowKeys: selectedRowKey,
								onChange: (selectedRowKeys: React.Key[], selectedRows: IBasicAdjustTableItem[]) => {
									setSelectedRowKey(selectedRowKeys)
								}
							}}
							pagination={{
								showQuickJumper: true,
								showSizeChanger: true,
								hideOnSinglePage: true,
								showTotal: () => `共 ${value?.length} 条记录`,
								pageSizeOptions: [10, 20, 30, 50],
								onChange: (page: number, size: number) => {
									setPage({ page, size })
								}
							}}
						/>
					)
				}}
			</Form.List>
			<RelateCommodity
				visible={chooseVisible.open}
				onClose={() => setChooseVisible({ open: false })}
				onConfirm={confirmCommodity}
				selectedIds={form.getFieldValue('commodityAdjust')?.map((i: IBasicAdjustTableItem) => {
					return i.key
				})}
				id={id}
			/>
			<ChooseCommodity
				visible={addVisible}
				onClose={() => setAddVisible(false)}
				onConfirm={addCommodity}
				selectedIds={selectedIds}
				selectedProductLine={productLineValue}
				businessClassification={businessClassification}
				productLineDisabled={true}
				type={PRICE_TYPE_ENUM.BASIC}
			/>

			<PriceListImport
				{...importModal}
				onClose={() => setImportModal({ open: false })}
				productLineValue={productLineValue}
				priceId={id}
				importData={importData}
			/>
		</div>
	)
}

export default React.memo(CommodityPrice)
