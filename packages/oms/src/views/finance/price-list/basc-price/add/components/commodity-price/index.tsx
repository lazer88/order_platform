import useLocation from '@/hooks/use-location'
import HeaderForm from '@/components/header-form'
import { Button, Form, message, Space, Table } from '@shared/deps/antd'
import { getCommodityPriceColumns, getSelectSchema } from './config'
import { ISearchState } from './interface'
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from '@shared/deps/react'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { IBasicCommodityItem } from '../../../interface'
import { IConfirmModalData } from '@/views/finance/price-list/interface'
import { ModalTypeEnum } from '@/views/finance/price-list/modal-type.enum'
import { dict, PRICE_TYPE_ENUM } from '@/views/finance/price-list/config'

import OperateModal from '@/views/finance/price-list/components/operate-modal'
import ChooseCommodity from '../../../components/choose-commodity'
import { checkPricingCodeReady, getRelationList } from '@/api/finance/price-list'
import React from '@shared/deps/react'
import TitleBar from '@/components/title-bar'
import { ICustomerData } from '../customer-scope/interface'
import _ from 'lodash'

interface IProps {
	cateOptions: any
	productLine?: number
	businessClassification: number
}

const defaultPage = { size: 10, page: 1 }

const CommodityPrice: React.ForwardRefExoticComponent<IProps & React.RefAttributes<unknown>> = React.forwardRef(
	(props: IProps, ref) => {
		const { cateOptions, productLine = 0, businessClassification } = props
		const [chooseVisible, setChooseVisible] = useState<boolean>(false)
		const formRef = useRef<any>(null)
		const [pagination, setPagination] = useState(defaultPage)
		const { state } = useLocation()
		const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
		const [tableData, setTableData] = useSetState<{
			data: IBasicCommodityItem[]
			total: number
		}>({
			data: [],
			total: 0
		}) //  data：当前筛选的数据
		const [delIds, setDelIds] = useState<number[]>([]) //  删除过的商品id存起来，编辑时要传

		const [modalData, setModalData] = useSetState<IConfirmModalData>({
			visible: false,
			operateType: '',
			id: 0
		})
		const form = Form.useFormInstance()

		const [selectedProdect, setSelectedProdect] = useState(0)

		//  初始化获取数据
		useEffect(() => {
			if (state?.id) {
				getData() //  详情和编辑初始要调关联商品接口
			}
		}, [state?.id])

		useEffect(() => {
			if (state?.commodityData?.length > 0) {
				importData()
			}
		}, [state?.commodityData])

		const reset = useMemoizedFn(() => {
			setSelectedRowKey([])
			setPagination(defaultPage)
			getSelectedData(defaultPage)
		})

		//  导入的数据
		const importData = useMemoizedFn(() => {
			const data = state?.commodityData.map(
				(i: {
					commodityModel: string
					categoryPathName: string
					commodityCode: string
					commodityId: number
					productionCodeId: number
				}) => {
					return {
						...i,
						model: i.commodityModel,
						category: i.categoryPathName,
						code: i.commodityCode,
						id: i.commodityId,
						key: `${i.commodityId}+${i.productionCodeId}`
					}
				}
			)
			setSelectedProdect(state?.productLineValue)
			setTableData({
				data: data,
				total: data.length
			})
			form.setFieldsValue({ commodityPrice: data })
		})

		//  编辑初始化数据从接口拿
		const getData = useMemoizedFn(() => {
			const params = {
				priceId: state?.id,
				type: PRICE_TYPE_ENUM.BASIC
			}
			//  编辑页面拿到数据后，需要前端分页，所以要拿到所有数据
			getRelationList({ ...params, size: -1, page: 1 }).then((res1: any) => {
				if (res1.code == '00000') {
					const processData = res1.data.records.map((i: IBasicCommodityItem) => {
						return { ...i, key: `${i.id}+${i.productionCodeId}`, commodityId: i.id }
					})
					setTableData({
						data: processData,
						total: res1.data.records.length
					})
					form.setFieldsValue({ commodityPrice: processData })
				}
			})
		})

		//  新建和编辑的分页需前端手动筛选
		const getSelectedData = useMemoizedFn((values?: ISearchState) => {
			let filterData = form.getFieldsValue().commodityPrice ?? []
			const { categoryIdList, code, model } = values ?? {}
			if (categoryIdList && categoryIdList?.length > 0) {
				const filterIds = categoryIdList.map(i => {
					return i[i.length - 1]
				})
				filterData = filterData.filter((i: IBasicCommodityItem) => filterIds.includes(i.categoryId))
			}
			if (code) {
				filterData = filterData.filter((i: IBasicCommodityItem) => i.code.indexOf(code || '') > -1)
			}
			if (model) {
				filterData = filterData.filter((i: IBasicCommodityItem) => i.model.indexOf(model || '') > -1)
			}
			setTableData({ data: filterData, total: filterData?.length })
		})

		useImperativeHandle(ref, () => {
			return { delIds, selectedProdect }
		})

		const submit = useMemoizedFn((e: ISearchState) => {
			setSelectedRowKey([])
			setPagination(defaultPage)
			getSelectedData({ ...e })
		})

		//  打开批量删除弹窗
		const openBatch = useMemoizedFn(() => {
			setModalData({
				num: selectedRowKey.length,
				visible: true,
				operateType: ModalTypeEnum.BATCH_DEL,
				description: '删除商品',
				onConfirm: () => batchDel()
			})
		})

		//  批量删除
		const batchDel = useMemoizedFn(() => {
			const { commodityPrice = [], customerScope = [] } = form.getFieldsValue()
			//  编辑时删除需要将删除的relationId存起来
			let idArr: number[] = []
			let delAddIndexArr: number[] = []
			commodityPrice.forEach((i: IBasicCommodityItem, index: number) => {
				if (selectedRowKey.includes(i.key) && i.relationId) {
					idArr.push(i.relationId)
				}
				if (selectedRowKey.includes(i.key)) delAddIndexArr.push(index)
			})
			idArr = idArr.concat(delIds)
			setDelIds(idArr)
			const newAllData = commodityPrice.filter((i: IBasicCommodityItem) => !selectedRowKey.includes(i.key))
			const newData = tableData.data.filter((i: IBasicCommodityItem) => !selectedRowKey.includes(i.key))
			setTableData({ data: newData, total: newData.length })
			form.setFieldsValue({ commodityPrice: newAllData })
			handleChangePage(newAllData?.length)
			if (newAllData.length === 0) setSelectedProdect(0)
			setSelectedRowKey([])
			setModalData({ visible: false, operateType: '' })
			if (customerScope?.length > 0) {
				const newCustomerScope = customerScope?.map((i: ICustomerData) => {
					//  修改客户范围的价格设置
					const { priceConfigList: currentPriceConfigList = [] } = i
					let newPriceConfigList = [...currentPriceConfigList]
					delAddIndexArr.forEach((j: number) => {
						newPriceConfigList.splice(j, 1)
					})
					return { ...i, priceConfigList: newPriceConfigList }
				})
				form.setFieldsValue({ customerScope: newCustomerScope })
			}
		})

		//  确认选择商品
		const confirmCommodity = useMemoizedFn((data: IBasicCommodityItem[], productLine: number) => {
			setSelectedProdect(productLine)
			const handleData = data.map(i => {
				return { ...i, commodityId: i.id }
			})
			const { commodityPrice = [], customerScope = [] } = form.getFieldsValue()
			let newData = []
			//  新增时产品线不同，覆盖商品
			if (productLine !== selectedProdect && !state?.id) {
				newData = [...handleData]
			} else {
				newData = [...commodityPrice, ...handleData]
			}
			if (customerScope?.length > 0) {
				//  修改客户范围的价格设置
				const newCustomerScope = customerScope?.map((i: ICustomerData) => {
					const { priceConfigList: currentPriceConfigList = [] } = i
					return {
						...i,
						priceConfigList:
							productLine !== selectedProdect && !state?.id //  产品线不同，更新价格配置的商品数据
								? handleData
								: [...currentPriceConfigList, ...handleData] //  产品线相同，新增选择的商品
					}
				})
				form.setFieldsValue({ customerScope: newCustomerScope })
			}
			setTableData({ data: newData, total: newData?.length })
			form.setFieldsValue({ commodityPrice: newData })
		})

		const onPaginationChange = useMemoizedFn((page: number, size: number) => {
			const formData = formRef.current?.current?.getValues()
			setPagination({ size, page })
			getSelectedData({ ...formData, size, page })
		})

		//  删除
		const deleteCommodity = useMemoizedFn((record: IBasicCommodityItem) => {
			const { commodityPrice = [], customerScope = [] } = form.getFieldsValue()
			const newAllData = commodityPrice.filter((item: IBasicCommodityItem) => item.key != record.key)
			const newData = tableData.data.filter((item: IBasicCommodityItem) => item.key != record.key)
			setTableData({ data: newData, total: newData.length })
			form.setFieldsValue({ commodityPrice: newAllData })
			const filterKeys = selectedRowKey.filter((i: React.Key) => i != record.key)
			setSelectedRowKey(filterKeys)
			if (newAllData.length === 0) setSelectedProdect(0)
			//  编辑时删除需要将删除的relationId存起来
			let idArr = [...delIds]
			record.relationId && idArr.push(record.relationId)
			setDelIds(idArr)
			handleChangePage(newAllData?.length)
			if (customerScope?.length > 0) {
				const newCustomerScope = customerScope?.map((i: ICustomerData) => {
					//  修改客户范围的价格设置
					const { priceConfigList: currentPriceConfigList = [] } = i
					const currentIndex = currentPriceConfigList?.findIndex(j => j?.key === record?.key)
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
				const changePage = _.ceil(newDataLength / pagination.size)
				if (changePage < pagination.page) {
					setPagination({ ...pagination, page: changePage })
				}
			}
		})

		// 校验定价编码
		const checkPricingCode = useMemoizedFn(async (record: IBasicCommodityItem, key: number, value: string) => {
			// console.log("** ~~ record.applicationDimension:", record.applicationDimension)
			let errorMsg = ''
			if (record.applicationDimension === 1 && record.productionCode !== value && value) {
				errorMsg = '与生产用编码不一致'
			}
			if (record.applicationDimension === 2 && value) {
				try {
					const res = await checkPricingCodeReady({ commodityId: record.id, pricingCode: value });
					errorMsg = res?.data?.failMsg || '';
				} catch (err) {
					console.error('checkPricingCodeReady error:', err);
				}
			}
			form.setFields([
				{
					name: ['commodityPrice', key, 'pricingCode'],
					errors: errorMsg ? [errorMsg] : [],
				},
			]);
		})

		const columns = useMemo(() => {
			return getCommodityPriceColumns(businessClassification, deleteCommodity, checkPricingCode, {
				page: pagination.page,
				size: pagination.size
			})
		}, [businessClassification, deleteCommodity, pagination.page, pagination.size])

		return (
			<>
				<TitleBar label="商品价格" />
				{cateOptions && cateOptions.length > 0 && (
					<div style={{ marginBottom: '16px' }}>
						<HeaderForm
							ref={formRef}
							schema={getSelectSchema(cateOptions)}
							submit={(e: ISearchState) => submit(e)}
							reset={reset}
							colon={false}
						/>
					</div>
				)}
				<Space style={{ marginBottom: '16px' }}>
					<Button onClick={() => setChooseVisible(true)} type="primary">
						选择商品
					</Button>
					{selectedRowKey.length > 0 && (
						<Button style={{ borderColor: 'red', color: 'red' }} onClick={openBatch}>
							批量删除
						</Button>
					)}
				</Space>
				<div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
					{(selectedProdect > 0 || productLine > 0) && (
						<span>
							产品线：{dict.commodity_product_line_value[state?.id ? productLine : selectedProdect]}
						</span>
					)}
					{selectedRowKey.length > 0 && (
						<span style={{ marginLeft: 'auto' }}>
							已选择<span style={{ color: '#503FA6' }}>{selectedRowKey.length}</span>项
						</span>
					)}
				</div>
				<Form.List name="commodityPrice">
					{() => {
						return (
							<Table
								columns={columns}
								style={{ marginBottom: '16px' }}
								dataSource={tableData.data}
								rowKey={record => record.key}
								scroll={{ y: 550 }}
								rowSelection={{
									columnWidth: 50,
									type: 'checkbox',
									selectedRowKeys: selectedRowKey,
									onChange: (selectedRowKeys: React.Key[], selectedRows: IBasicCommodityItem[]) => {
										setSelectedRowKey(selectedRowKeys)
									}
								}}
								pagination={{
									showQuickJumper: true,
									showSizeChanger: true,
									pageSize: pagination.size,
									current: pagination.page,
									total: tableData.total,
									showTotal: () => `共 ${tableData.total} 条记录`,
									pageSizeOptions: [10, 20, 30, 50, 100],
									onChange: onPaginationChange
								}}
							></Table>
						)
					}}
				</Form.List>
				<OperateModal
					{...modalData}
					onClose={() => setModalData({ visible: false, operateType: '' })}
					priceType={PRICE_TYPE_ENUM.BASIC}
				/>
				<ChooseCommodity
					visible={chooseVisible}
					onClose={() => setChooseVisible(false)}
					onConfirm={confirmCommodity}
					selectedIds={{
						ids: (form.getFieldsValue()?.commodityPrice ?? [])?.map((i: IBasicCommodityItem) => {
							return i.id
						}),
						idsChild: (form.getFieldsValue()?.commodityPrice ?? [])?.map((i: IBasicCommodityItem) => {
							return i.productionCodeId
						})
					}}
					selectedProductLine={state?.id ? productLine : selectedProdect}
					businessClassification={businessClassification}
					productLineDisabled={state?.id}
					type={PRICE_TYPE_ENUM.BASIC}

				/>
			</>
		)
	}
)

export default CommodityPrice
