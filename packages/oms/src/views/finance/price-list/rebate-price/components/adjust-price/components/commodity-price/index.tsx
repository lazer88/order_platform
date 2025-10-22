import { PRICE_TYPE_ENUM } from '@/views/finance/price-list/config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Alert, Button, Dropdown, Form, Space, Table } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useState } from '@shared/deps/react'
import { getColumns } from '../../config'
import RelateCommodity from '../../../relate-commodity'
import PriceListImport from '@/views/finance/price-list/components/price-list-import'
import { getListCommodityKey } from '@/api/finance/price-list'
import TitleBar from '@/components/title-bar'
import React from '@shared/deps/react'
import { COMMODITY_ADJUST_ENUM, IBasicAdjustTableItem, IBasicCommodityItem, ICustomerData } from '../../../../interface'
import ChooseCommodity from '@/views/finance/price-list/basc-price/components/choose-commodity'
import warningIcon from '@/assets/images/icons/warning.png'

interface IProps {
	businessClassification: number
	loading: boolean
	id: number
	productLineValue: number
	openDrawer: boolean
	numConfig: number
	dict: any
}

const CommodityPrice: FC<IProps> = (props: IProps) => {
	const { businessClassification, numConfig, loading, id, productLineValue, openDrawer, dict } = props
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
				setImportModal({ open: true, importType: 6, priceType: PRICE_TYPE_ENUM.REDATE })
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

	const columns = useMemo(() => {
		return getColumns(delFn, numConfig, page)
	}, [delFn, numConfig, page])

	//  选择商品
	const confirmCommodity = (data: any) => {
		const currentData = form.getFieldValue('commodityAdjust') ?? []
		const chooseData = data.map((i: any) => {
			return {
				...i,
				commodityId: i.id, //  接口字段名不同导致要转换
				initPrice: i.rebateUnitPrice, //  初始价格
				initNum: i.rebateNum, //  初始数量
				type: chooseVisible.type === COMMODITY_ADJUST_ENUM.EDIT ? 11 : 2
			}
		})
		const newData = [...currentData, ...chooseData]
		form.setFieldsValue({ commodityAdjust: newData })
	}

	const selectedIds = useMemo(() => {
		//  监听form中commodityAdjust数组变化即可，因为新增调整商品不能修改调整类型
		const commodityAdjust = form.getFieldValue('commodityAdjust')
		const addData = commodityAdjust?.filter((i: { type: number }) => i?.type === 10) ?? []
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
		<>
			<TitleBar style={{ marginTop: '64px' }} label="商品价格" />
			<Alert
				banner
				type="error"
				showIcon
				icon={<img src={warningIcon} style={{ marginRight: '5px' }} height={14} width={14} />}
				message={<span style={{ color: '#ff5f67'}}>本次【商品价格】调整，将对【客户范围】所有客户生效</span>}
				style={{ marginBottom: '16px', padding: '2px 12px' }}
			/>
			<div style={{ marginBottom: 16 }}>
				<span style={{ marginRight: 16 }}>
					<span style={{ color: '#9d9d9d', fontWeight: 600 }}>返利数量：</span>
					<span >{dict.commodity_price_num_config[numConfig]}</span>
				</span>
			</div>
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
								{ label: '修改商品价格/数量', key: '3' },
								{ label: '删除商品', key: '4' }
							],
							onClick: v => handleClickDropMenu(v.key)
						}}
						placement="bottom" 
						arrow={{ pointAtCenter: true }}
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
					return `${i.commodityId}-${i.productionCodeId ?? ''}`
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
				type={PRICE_TYPE_ENUM.REDATE}
			/>
			<PriceListImport
				{...importModal}
				onClose={() => setImportModal({ open: false })}
				productLineValue={productLineValue}
				priceId={id}
				importData={importData}
			/>
		</>
	)
}

export default React.memo(CommodityPrice)
