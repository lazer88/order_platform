import React, { memo, useEffect, useMemo, useState } from '@shared/deps/react'
import modules from '../../index.module.scss'
import { Button, Dropdown, Form, message, Space, Table } from '@shared/deps/antd'
import { WidgetProps } from '@shared/deps/form-render'
import SelectFinancePrice from '../select-finance-price'
import { useSelector } from 'react-redux'
import SelectConsult from '../select-consult'
import CheckDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/check-drawer'
import SelectGoods from '../select-goods'
import NewInlineUpload, { TFile } from '../new-inline-upload'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { ICategoryListItem, IConsultFobListItem } from '@/interface/consult-order'
import { CounterState } from '@/store'
import {
	batchItem,
	chooseGoodsColumns,
	chooseGoodsList,
	getTabColumns,
	noBasePriceColumns,
	TChooseProduct,
	TcommodityKeyList
} from './config'
import { getCommodityNodesList, getCustomByQuotationPriceId } from '@/api/order'
import { useBoolean } from '@/hooks'
import CustomizedModal from '../../../components/customized-modal'
import CustomerAdd from '@/components/customer-add'
import { postCustomList } from '../../handle'
import { getCustomList } from '@/api/shopping-cart'
import { deepCopy } from '@/utils/common'
import {
	customizedObj,
	TAppointPriceOpen,
	TBasePriceArr,
	TConsultOpen,
	TFinancePriceOpen,
	TProduct
} from '../../interface'
import { getInEffectStandardPriceList } from '@/api/send-out-goods/send-order/add'
import MyModal, { ModalState } from '../../../components/my-modal'
import SelectAppointPrice from '../select-appoint-price'
import ChooseModal from '@/components/choose-modal'
import { getAuthorizationCategoryTree } from '@/api/finance/price-list'
import { getCommodityCategoryTree } from '@/api/consult/order-fob'
import { getCommodityList } from '@/api/home'
import { ORDER_TYPE } from '../../newConfig'
import TableConfig from '@/components/table-config'
import EditableCell from './editable-cell'
interface Props extends WidgetProps {
	tableList: TProduct[]
}

const Index: React.FC<Props> = props => {
	let {
		addons,
		tableList: commodityList,
		state,
		detail,
		dict,
		isFromConsult,
		productLine,
		onChange,
		FormIndex
	} = props
	console.log(props)

	const { setErrorFields, getValueByPath } = addons ?? {}
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const [customizedDetail, setCustomizedDetail] = useState<customizedObj>() // 当前选择的定制详情内容
	const [cusDetailOpen, onCusDetailOpen] = useBoolean(false) // 定制详情弹窗，只看
	const [cusOpen, onCusOpen] = useBoolean(false) // 定制弹窗,可以修改
	const [customizedVal, setCustomizedVal] = useState<TProduct>() // 当前选择的定制内容
	const [financePriceOpen, setFinancePriceOpen] = useSetState<TFinancePriceOpen>({
		open: false,
		title: '选择价格申请单',
		productLine: 0,
		index: undefined,
		applicantType: state?.placeOrderType || 1,
		applicantId: user.outletsId!,
		showNoData: false,
		receiverCompanyId: state?.supplier || detail?.supplier,
		commodityId: undefined,
		productionCodeId: undefined,
		isNotErLei: true,
		isBatchAssociate: false,
		commodityKeyList: [],
		orderType: state?.orderType
	}) // 价格单弹窗
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '订单',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	}) // 提交错误后的提示弹窗
	const [consultOpen, setConsultOpen] = useSetState<TConsultOpen>({
		open: false,
		productLine: 0,
		index: 0,
		model: undefined,
		status: 90,
		orderType: state?.orderType,
		opptyProjectId: undefined
	}) //选择咨询单弹窗配置
	const [checkState, setCheckState] = useSetState<{
		open: boolean
		data: IConsultFobListItem | undefined
	}>({
		open: false,
		data: undefined
	}) // 咨询单详情
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [tabData, setTabData] = useState<TProduct[]>([])
	const [appointPriceOpen, setAppointPriceOpen] = useSetState<TAppointPriceOpen>({
		open: false,
		title: '批量-使用价格表',
		productLine: 0,
		index: undefined,
		showNoData: false,
		regionCode: undefined,
		selectedRowKeys: [],
		isBatchAssociate: false,
		isRelation: false,
		parentChannelOutletsId: state?.parentChannelOutletsId,
		commodityKeyList: []
	}) // 指定价价格单弹窗
	const [chooseProduct, setChooseProduct] = useSetState<TChooseProduct>({
		searchObj: { type: 1, attribute: 1 },
		visible: false,
		api: getCommodityList,
		cateOptions: []
	})
	const [goodsList] = useMemo(() => {
		let { goodsList } = addons.getValues()
		let arr: TProduct[] = goodsList
		return [arr]
	}, [addons.getValues(), tabData])
	console.log('goodsList', goodsList, state)

	useEffect(() => {
		if (commodityList) {
			setTabData(deepCopy(commodityList?.map((v, index) => ({ ...v, index }))))
		}
	}, [commodityList?.length])
	const updateForm = useMemoizedFn(data => {
		// onChange(data)
		console.log('88888888888888888', data)

		setTabData(data)
		addons.setValueByPath('goodsList', data)
	})
	// 批量删除商品
	const batchDel = useMemoizedFn(() => {
		if (selectedRowKeys.length == tabData?.length) {
			message.error('最少保留一个商品！')
			return
		}
		let delkeys = selectedRowKeys.sort((a, b) => {
			return Number(b) - Number(a)
		})

		let goodsList = addons.getValueByPath('goodsList')
		let list = deepCopy(goodsList)

		delkeys?.map(v => {
			list.splice(Number(v), 1)
		})
		setSelectedRowKeys([])
		updateForm(list?.map((v: any, index: number) => ({ ...v, index })))
	})
	const handleDel = useMemoizedFn((delKey: number, productLine: number) => {
		if (tabData.length == 1) {
			message.error('最少保留一个商品！')
			return false
		}
		console.log(delKey)

		let goodsList = addons.getValueByPath('goodsList')
		let list = deepCopy(goodsList)

		list.splice(delKey, 1)
		console.log('list', list)

		setSelectedRowKeys([])
		updateForm(list?.map((v: any, index: number) => ({ ...v, index })))
	})
	const onSelectChange = (e: React.SetStateAction<React.Key[]>) => {
		setSelectedRowKeys(e)
	}
	const getCateData = useMemoizedFn(async () => {
		const res = await getCommodityCategoryTree()
		setChooseProduct({
			cateOptions: res.data,
			visible: true
		})
	})
	const getFinancePriceKeyOrParams = (type: number): number[] | any[] => {
		let key: number[] = []
		let commodityKeyList: TcommodityKeyList = []
		let { opptyInfo, goodsList } = addons.getValues()
		console.log('goodsList', goodsList, selectedRowKeys)

		goodsList?.map((record: TProduct, index: number) => {
			if (selectedRowKeys.includes(index)) {
				key.push(index)
				commodityKeyList.push({
					commodityAttribute: record?.commodityAttribute,
					isCustomize: record?.isCustomize,
					commodityId: record?.commodityId,
					productionCodeId: record?.productionCodeId,
					opptyInfo: opptyInfo,
					customizedItemList: record?.customizedItemList,
					index
				})
			}
		})
		if (type === 1) {
			return key
		} else {
			return commodityKeyList
		}
	}

	// 批量关联价格申请单
	const batchFinancePrice = async () => {
		let { arriveAddress, opptyInfo } = addons?.getValues()
		console.log('请先选择设备运达地点', arriveAddress)

		if (state?.orderType == ORDER_TYPE.SECOND_ORDER && !arriveAddress?.code?.length) {
			message.error('请先选择设备运达地点')
			return
		}
		let commodityKeyList = getFinancePriceKeyOrParams(2)?.filter(
			v => !v.isCustomize || state?.orderType == ORDER_TYPE.SECOND_ORDER
		)
		console.log('commodityKeyList', commodityKeyList)

		setFinancePriceOpen({
			open: true,
			title: '批量-关联价格申请单',
			productLine,
			index: commodityKeyList.map(v => (typeof v == 'object' ? v : void 0)),
			projectId: opptyInfo?.projectId,
			showNoData: selectedRowKeys?.length != commodityKeyList.length && !state?.opptyInfo,
			commodityId: void 0,
			productionCodeId: void 0,
			isBatchAssociate: true,
			commodityKeyList: commodityKeyList.map(v =>
				typeof v == 'object' ? { commodityId: v.commodityId, productionCodeId: v.productionCodeId } : void 0
			)
		})
	}
	// 查看定制信息
	const showCustomized = async (index: number) => {
		let record = addons.getValueByPath('goodsList')?.[index]
		console.log('查看定制信息', record)
		if (isFromContract) {
			let res: any = await getCustomByQuotationPriceId(record.quotationPriceListId!)
			setCustomizedDetail({
				...res.data,
				commodityModel: record?.commodityModel,
				commodityCode: record?.commodityCode
			})
			onCusDetailOpen.on()
			return
		}
		onCusOpen.on()
		if (record?.customizedFileList?.length) {
			setCustomizedVal({
				...record,
				userCustomization: record?.customized?.isUserCustomization,
				customizedItemList: record?.customizedItemList,
				userCustomizationContent: record?.customized?.userCustomizationContent
			})
		}
	}
	// 取消价格申请
	const cancelContact = (index: number) => {
		let list: TProduct[] = deepCopy(goodsList)
		list.map((v, key) => {
			if (index == key) {
				delete v.priceApplicationPriceListId
				delete v.sceneType
				delete v.priceCode
				delete v.approvedUnitPrice
				delete v.availableQuantity
				delete v.priceApplicationId
				delete v.code
				delete v.priceApplicationNature
				delete v.estimatedPrice
				v.commodityPrice = v.originalPrice
				v.orderQty = v.originalQty
			}
			return v
		})
		updateForm(list)
	}
	// 批量上传无图纸说明
	const batchUploadDrawingFile = (file: TFile[]) => {
		let list: TProduct[] = deepCopy(goodsList)
		// return
		list?.map((v, key) => {
			if (selectedRowKeys.includes(key)) {
				v.drawingFile = file
			}
			return v
		})
		updateForm(list)
	}
	// 批量关联基准价
	const batchBasePrice = useMemoizedFn(async (selectedRowKeys: React.Key[]) => {
		let arriveAddress = addons?.getValues()?.arriveAddress
		console.log('请先选择设备运达地点', arriveAddress)

		if (state?.orderType == ORDER_TYPE.SECOND_ORDER && !arriveAddress?.code?.[0]) {
			message.error('请先选择设备运达地点')
			return
		}
		let goodsList = addons?.getValueByPath('goodsList')
		let commodityKeyList = getFinancePriceKeyOrParams(2)?.filter(v => !v.isCustomize)
		let list: TProduct[] = deepCopy(goodsList)
		console.log('commodityKeyList', commodityKeyList)
		if (!commodityKeyList?.length) return
		let { data: basePriceArr }: { data: TBasePriceArr[] } = await getInEffectStandardPriceList({
			// directOrder: true,
			orderType: state?.orderType,
			outletsId: state?.supplierOutletsId || 1,
			commodityKeyList: commodityKeyList,
			regionCode: arriveAddress?.code?.[0]?.value
		})
		list = list.map((item, index) => {
			let key = basePriceArr.findIndex(
				v =>
					(item.productionCodeId
						? v.commodityId === item.commodityId && v.productionCodeId === item.productionCodeId
						: v.commodityId === item.commodityId) && !item.isCustomize
			)

			if (key > -1) {
				item = {
					...item,
					index,
					actualPaymentPrice: basePriceArr[key]?.price,
					commodityPrice: basePriceArr[key]?.price,
					commodityPriceType: 1,
					selectPriceTypeKey: 0,
					canOrderNum: void 0,
					availableQuantity: void 0,
					priceApplicationId: void 0,
					priceApplicationCode: void 0,
					specifiedPriceId: void 0,
					priceCode: void 0,
					sceneType: void 0,
					priceApplicationNature: void 0,
					priceApplicationPriceListId: void 0,
					priceApplicationPriceCode: void 0,
					priceApplicationSceneType: void 0,
					priceListId: void 0,
					approvedUnitPrice: void 0
				}
			}
			return item
		})
		addons?.validateFields()
		updateForm(list)
		let noBasePriceArr: {
			commodityModel: string
			commodityCode: string | undefined
			productionCode: string | undefined
			failReason: string
		}[] = []

		commodityKeyList?.map((v, index) => {
			let key = basePriceArr?.findIndex(val => val.commodityId == v.commodityId)
			if (key == -1) {
				noBasePriceArr.push({
					commodityModel: list[v.index].commodityModel,
					commodityCode: list[v.index].commodityCode,
					productionCode: list[v.index].productionCode,
					failReason: '商品没有基准价'
				})
			}
		})

		if (!noBasePriceArr.length) return
		setModal_obj({
			open: true,
			title: '批量操作结果',
			width: 700,
			closeButtonProps: { show: false },
			onOk: () => {
				setModal_obj({ open: false })
			},
			contTxt: {
				title: '使用基准价',
				txt: '以下商品无法使用基准价',
				list: noBasePriceArr,
				columns: noBasePriceColumns
			}
		})
	})
	// 批量关联指定价
	const batchAppointPrice = useMemoizedFn(async (selectedRowKeys: React.Key[], isRelation?: boolean) => {
		let arriveAddress = addons?.getValues()?.arriveAddress
		console.log('请先选择设备运达地点', arriveAddress)

		if (state?.orderType == ORDER_TYPE.SECOND_ORDER && !arriveAddress?.code?.length) {
			message.error('请先选择设备运达地点')
			return
		}
		let commodityKeyList = getFinancePriceKeyOrParams(2)?.filter(v => !v.isCustomize)

		setAppointPriceOpen({
			open: true,
			title: '批量-使用价格表',
			productLine,
			isBatchAssociate: true,
			isRelation: isRelation,
			showNoData: selectedRowKeys?.length != commodityKeyList.length && !state?.opptyInfo,
			selectedRowKeys,
			regionCode: arriveAddress?.code?.[0]?.value,
			channelOutletsId: user?.outletsId,
			parentChannelOutletsId: state?.parentChannelOutletsId ?? 1,
			commodityKeyList: commodityKeyList.map(v => (typeof v == 'object' ? v : void 0))
		})
	})
	let isFromContract = state?.placeOrderType == 2 || detail?.contractInfoId // 是否合同下单
	// 选中商品，进行回填表格
	const getGoodsSubmit = useMemoizedFn(row => {
		console.log(row)
		row?.map((v: any) => {
			return {
				...v,
				commodityAttribute: v.attribute
			}
		})
		updateForm(row)
	})
	const openChooseFn = useMemoizedFn(() => {
		getCateData()
	})
	const getColumns = useMemo(() => {
		return getTabColumns({
			productLine,
			handleDel,
			showCustomized,
			state,
			detail,
			setFinancePriceOpen,
			cancelContact,
			dict,
			isFromConsult,
			setConsultOpen,
			setCheckState,
			addons,
			updateForm
		}).map((item: any) => {
			const { dataIndex, render } = item
			return {
				...item,
				onCell: (record: Partial<TProduct>, currentIndex: number) => ({
					isFromConsult,
					index: currentIndex,
					record,
					dataIndex,
					productLine,
					state,
					detail
				})
			}
		})
	}, [addons])
	return (
		<div style={{ width: '100%' }}>
			<div className={modules['flex']}>
				{Boolean(selectedRowKeys?.length) && (
					<Space style={{ marginBottom: '10px' }}>
						<Button danger onClick={e => batchDel()}>
							删除
						</Button>
						{((goodsList?.[0]?.canPay && !isFromContract) ||
							(goodsList?.[0]?.canPay && state?.isEdit && !detail?.contractInfoId) ||
							(state?.orderType == 4 && !isFromContract)) && (
							<Dropdown
								menu={{
									items: batchItem(
										batchBasePrice,
										batchAppointPrice,
										batchFinancePrice,
										selectedRowKeys,
										getFinancePriceKeyOrParams(2) as TcommodityKeyList,
										state
									)
								}}
								placement="bottomLeft"
								arrow
							>
								<Button type="primary">选择价格</Button>
							</Dropdown>
						)}

						{((state?.orderType == 4 &&
							getFinancePriceKeyOrParams(2)?.findIndex(v => v.commodityAttribute == 1) == -1 &&
							isFromContract) ||
							isFromConsult ||
							(state?.orderType == 2 &&
								!Boolean(getFinancePriceKeyOrParams(2)?.findIndex(v => !v.isCustomize) > -1))) && (
							<div>
								<NewInlineUpload
									onlyUpload
									maxFileSize={50}
									// max={1}
									accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.ahus,.cdr"
									onChange={(e: string | any[]) => {
										console.log(e, getFinancePriceKeyOrParams(2))

										batchUploadDrawingFile([e[e.length - 1]])
									}}
								>
									上传无图纸说明
								</NewInlineUpload>
							</div>
						)}
					</Space>
				)}
				{/* 修改订单时候新增商品弹窗 */}
				{state?.isEdit && detail?.actualPaymentAmount == 0 && !isFromConsult && !isFromContract && (
					<SelectGoods
						productLine={productLine}
						standardOrder={state?.orderType == 1}
						supplierOutletsId={detail?.supplier}
						addons={addons}
						detail={detail}
						onChange={updateForm}
					></SelectGoods>
				)}
				{/* <Button type="primary" onClick={() => openChooseFn()} >选择商品</Button> */}
			</div>
			<Form.List name={['goodsList']}>
				{fields => (
					<div>
						<TableConfig
							className="create-table"
							rowSelection={{
								selectedRowKeys: selectedRowKeys,
								onChange: e => onSelectChange(e)
							}}
							columns={getColumns}
							components={{
								body: {
									cell: EditableCell
								}
							}}
							dataSource={tabData}
							scroll={{ x: 1400 }}
							rowKey={record => record?.index}
							pagination={false}
						/>
					</div>
				)}
			</Form.List>

			{/* 申请单选择,批量关联申请单 */}
			{financePriceOpen.open && (
				<SelectFinancePrice
					isMontyly={state?.orderType == 3}
					financePriceOpen={financePriceOpen}
					addons={addons}
					selectedRowKeys={selectedRowKeys}
					onChange={updateForm}
					setFinancePriceOpen={setFinancePriceOpen}
					dict={dict}
				></SelectFinancePrice>
			)}
			{/* 咨询单选择 */}
			{consultOpen.open && (
				<SelectConsult
					consultOpen={consultOpen}
					setConsultOpen={setConsultOpen}
					commodityList={goodsList}
					onChange={updateForm}
					dict={dict}
				></SelectConsult>
			)}
			{/* 咨询单详情弹窗 */}
			{/* 定制要求 */}
			{cusOpen && (
				<CustomerAdd
					type="edit"
					unUsePost={state?.isEdit}
					open={cusOpen}
					commodityId={customizedVal?.commodityId!}
					commodityKey={customizedVal?.commodityKey}
					commodityModel={customizedVal?.commodityModel!}
					commodityCode={customizedVal?.commodityCode!}
					customizedFileList={customizedVal?.customizedFileList}
					customizedList={customizedVal?.customizedItemList || []}
					userCustomizationFlag={customizedVal?.userCustomization}
					userCustomizationContent={customizedVal?.userCustomizationContent}
					onClose={async (cusDatas?: any) => {
						console.log(cusDatas)
						if (!cusDatas?.fileList?.length) {
							onCusOpen.off()
							return
						}
						onCusOpen.off()
						let keyList: string[] = []
						let arr: TProduct[] = addons.getValueByPath('goodsList')
						let list = arr.map(item => {
							if (
								(item.isCustomize && !state?.isEdit) ||
								(state?.isEdit && cusDatas?.fileList && item.commodityKey)
							) {
								keyList.push(item.commodityKey)
							}
							if (state?.isEdit && customizedVal?.id == item.id && cusDatas?.fileList) {
								item.customizedFileList = cusDatas?.fileList.map((v: { name: any }) => ({
									...v,
									fileName: v.name
								}))
								item.customizedItemList = cusDatas?.tableContent
								// 如果存在咨询单，供货期不用变
								if (!item.specialInquiryNumber) {
									item.deliveryPeriod = cusDatas?.tableContent?.length
										? Math.max.apply(
												Math,
												cusDatas?.tableContent?.map(
													(val: { deliveryPeriod: any }) => val?.deliveryPeriod
												)
										  )
										: undefined
								}
								if (cusDatas?.userCustomizationFlag && cusDatas?.userCustomizationContent) {
									item.customized = {
										id: item?.customized?.id,
										isUserCustomization: Boolean(cusDatas?.userCustomizationFlag),
										userCustomizationContent: cusDatas?.userCustomizationContent
									}
								} else if (cusDatas?.userCustomizationFlag === 0) {
									item.customized = {
										id: item?.customized?.id,
										isUserCustomization: false,
										userCustomizationContent: ''
									}
								}
							}

							return item
						})
						//如果有keyList,需要获取最新的定制信息，
						if (keyList.length) {
							let res2: any = await getCustomList({ commodityKeyList: keyList })
							list = goodsList.map(item => {
								let key = res2.data.findIndex(
									(v: { commodityKey: string }) => v.commodityKey == item.commodityKey
								)
								if (key > -1) {
									if (!item.specialInquiryNumber) {
										item.deliveryPeriod = res2.data[key].customVOList?.length
											? Math.max.apply(
													Math,
													res2.data[key].customVOList.map(
														(val: { deliveryPeriod: any }) => val.deliveryPeriod
													)
											  )
											: undefined
									}
									item.userCustomization = res2.data[key].userCustomization
									item.userCustomizationContent = res2.data[key].userCustomizationContent
									item.customizedItemList = res2.data[key].customVOList
									item.customizedFileList = res2.data[key].fileVOList
									item.customized = {
										isUserCustomization: res2.data[key].userCustomization,
										userCustomizationContent: res2.data[key].userCustomizationContent
									}
								}
								return item
							})
						}
						console.log('修改form', list)
						updateForm(list)
					}}
				></CustomerAdd>
			)}
			{/* 指定价批量选择&返利价选择 */}
			{appointPriceOpen.open && (
				<SelectAppointPrice
					appointPriceOpen={appointPriceOpen}
					setAppointPriceOpen={setAppointPriceOpen}
					commodityList={goodsList}
					dict={dict}
					addons={addons}
					onChange={updateForm}
				></SelectAppointPrice>
			)}
			{/* 定制详情 */}
			{cusDetailOpen && (
				<CustomizedModal
					title="定制要求"
					open={cusDetailOpen}
					customizedDetail={customizedDetail}
					onOk={onCusDetailOpen.off}
					onCancel={onCusDetailOpen.off}
					closeButtonProps={{ show: false }}
				></CustomizedModal>
			)}
			<CheckDrawer
				onClose={() =>
					setCheckState({
						open: false,
						data: undefined
					})
				}
				data={checkState.data}
				open={checkState.open}
			/>
			<MyModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				{...modal_obj}
			></MyModal>
			{/* 选择商品弹窗 */}
			{chooseProduct.visible && (
				<ChooseModal
					searchObj={chooseProduct.searchObj}
					visible={chooseProduct.visible}
					title="选择合同"
					type="checkbox"
					schemaList={chooseGoodsList(chooseProduct.cateOptions)}
					columns={chooseGoodsColumns}
					getList={chooseProduct.api}
					onClose={() => {
						setChooseProduct({ visible: false })
					}}
					onSubmit={getGoodsSubmit}
				></ChooseModal>
			)}
		</div>
	)
}
export default memo(Index)
