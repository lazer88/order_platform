import {
	Button,
	Dropdown,
	Empty,
	Form,
	Input,
	InputNumber,
	Space,
	Table,
	Typography,
	message,
	Select
} from '@shared/deps/antd'
import {
	FC,
	ForwardRefRenderFunction,
	forwardRef,
	useEffect,
	useImperativeHandle,
	useMemo,
	useRef,
	useState
} from '@shared/deps/react'
import Styles from './index.module.scss'
import PurchaseGroupModal from '../group-modal'
import { useMemoizedFn, useSetState, useVirtualList } from '@shared/deps/ahooks'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { TableRowSelection } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { Link } from 'react-router-dom'
import NoSrc from '@/assets/images/no-src.svg'
import OverLine from '@/components/overLine'
import {
	ICommodityListItem,
	ICommodityPageListItem,
	IGoodsSpecificationListItem,
	IPurchaseGoodsTableData,
	IPurchaseGroupFailRes
} from '@/interface/purchase-list'
import PriceRender from '@/views/shopping-cart/components/price-render'
import { getDictDetails, toPrice } from '@/utils/common'
import NumberControl from '@/components/number-control'
import {
	addPurchaseGroup,
	clearPurchaseGoods,
	delPurchaseGroup,
	getPurchaseGroupList,
	regroupPurchaseGoods,
	removePurchaseGoods,
	renamePurchaseGroup,
	updatePurchaseGoodsNum,
	updatePurchaseCommoditySpec
} from '@/api/purchase-list'
import {
	COMMODITY_SPEC_DISPLAY_TYPE,
	PURCHASE_CONFIRM_TYPE,
	PURCHASE_FAIL_TYPE,
	PURCHASE_MODAL_TYPE,
	PURCHASE_SPLIT,
	PURCHASE_TABLE_DROPDOWN_MAP,
	PURCHASE_TABLE_DROPDOWN_MENU
} from '../../config'
import { BaseOptionType } from '@shared/deps/antd'
import ChooseModal from '@/components/choose-modal'
import { ObjectMapStructure } from '@/utils/dict.handler'
import ResultModal, { IProps as IResultProps } from '@/components/result-modal'
import NoData from '@/assets/images/nodata.png'
import { pick, uniq } from '@shared/deps/lodash'
import SpecSelect, { ISpecSelectChangeValue } from '@/views/home/components/spec-select'
import CommiditySelect from '../commodity-select'
import { LinkPrecise } from '@/router'
import { changeToSaleType } from '@/views/home/components/purchase-btn'
interface IProps {
	saleType: string
	list: any[]
	onRefresh?: Function
	submitLoading: boolean
	specifiedPricesList: { commodityId: number; productionCodeId?: number }[]
	setSelectList: Function
	goodsMap: Map<string, any>
	contentHeight?: number
}

interface formItem {
	num: number
	total: number
	commodityId: number
	commoditySaleType: number
	outletsId: number
}

interface IRef {
	list: any
	totalPrice: number
}

const dict = await getDictDetails(
	'commodity_product_line_value, commodity_price_type,commodity_sale_type',
	false,
	ObjectMapStructure
)

const PurchaseListTable: ForwardRefRenderFunction<IRef, IProps> = (
	{ saleType, list, onRefresh, contentHeight, specifiedPricesList, setSelectList, goodsMap },
	ref
) => {
	const [form] = Form.useForm()
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [resultData, setResultData] = useState<Omit<IResultProps, 'visible' | 'onOk'> | null>(null)
	const [groupList, setGroupList] = useState<BaseOptionType>()
	const [totalPrice, setTotalPrice] = useState<number>(0)
	const [unExpandedRowKeys, setUnExpandedRowKeys] = useState<any>([])
	const [expandedRowKeys, setExpandedRowKeys] = useState<any>([])
	const [chooseModalData, setChooseModalData] = useSetState<{
		visible: boolean
		groupId?: string
		groupName?: string
		disabledIds?: any[]
		disabledCodes?: string[]
	}>({
		visible: false,
		groupId: undefined,
		groupName: undefined,
		disabledIds: []
	})
	const [flag, setFlag] = useState<number>(0)
	// 多个价格map
	const [specifiedMap, setSpecifiedMap] = useState<Record<string, boolean>>({})
	const containerRef = useRef(null)
	const wrapperRef = useRef(null)

	useEffect(() => {
		setSelectedRowKeys([])
	}, [saleType])

	const flatListData = useMemo(() => {
		const arr: any = []
		const map: Record<string, any> = {}
		let total = 0
		list?.forEach(i => {
			const newData = { ...i }
			arr.push(newData)
			if (i.commodityList) {
				if (!unExpandedRowKeys.includes(i.id)) {
					i.commodityList.forEach((v: any) => {
						map[v.selectRowKeyId] = v
						arr.push(v)
						if (!v.empty) {
							total++
						}
					})
				} else {
					// 让表格可以折叠
					newData.children = []
					i.commodityList.forEach((v: any) => {
						map[v.selectRowKeyId] = v
						if (!v.empty) {
							total++
						}
					})
				}
			}
		})
		return {
			list: arr,
			map,
			total
		}
	}, [list, unExpandedRowKeys])

	const [virtualList, scrollTo] = useVirtualList(flatListData.list, {
		containerTarget: containerRef,
		wrapperTarget: wrapperRef,
		itemHeight: (i, record: IPurchaseGoodsTableData) => {
			if (record.groupName) {
				return 46
			} else if (record.empty) {
				return 350
			} else {
				return 139
			}
		},
		overscan: 5
	})

	const tableList = useMemo(() => {
		let parentGroup: any
		let list: any[] = []
		virtualList.forEach(i => {
			const data = i.data
			// 父级
			if (data.groupName) {
				parentGroup = { ...data }
				list.push(parentGroup)
			} else {
				if (!parentGroup) {
					// 记录当前组
					parentGroup = {
						groupName: data.parentGroupName,
						id: data.groupId,
						selectRowKeyId: data.groupId,
						commodityKey: `${data.groupId}s`
					}
					list.push(parentGroup)
				}

				if (!parentGroup?.children) {
					parentGroup.children = []
				}
				parentGroup.children.push(data)
			}
		})
		return list
	}, [virtualList])

	useEffect(() => {
		tableList.forEach(i => {
			if (i.commodityList) {
				i.commodityList.forEach((v: any) => {
                    // 更新价格
					form.setFieldValue([i.id, v.commodityKey, 'price'], v.price)
                    form.setFieldValue([i.id, v.commodityKey, 'priceId'], v.priceId)
                    form.setFieldValue([i.id, v.commodityKey, 'priceType'], v.priceType)
                    form.setFieldValue([i.id, v.commodityKey, 'priceRelationId'], v.priceRelationId)
				})
			}
		})
	}, [tableList])

	useEffect(() => {
		const map: Record<string, boolean> = {}
		specifiedPricesList.map(i => {
			map[`${i.commodityId}-${i.productionCodeId}`] = true
		})
		setSpecifiedMap(map)
	}, [specifiedPricesList])

	const onSelectChange = useMemoizedFn((newSelectedRowKeys: React.Key[], selectRow, type) => {
		setSelectedRowKeys(newSelectedRowKeys)
		setTotal()
	})

	useImperativeHandle(ref, () => ({
		totalPrice,
		list: chosenListData.list
	}))

	useEffect(() => {
		const ids = list?.map(i => {
			return i.selectRowKeyId
		})
		if (ids) {
			setExpandedRowKeys(ids)
			setUnExpandedRowKeys([])
		}
	}, [list])

	const setTotal = useMemoizedFn(() => {
		setTotalPrice(chosenListData.list.map(o => o.total).reduce((prev, cur) => prev + cur, 0))
		// 更新数值
		setSelectList([...chosenListData.list])
	})

	const chosenListData: {
		list: formItem[]
		selectedMap: Record<string, boolean>
	} = useMemo(() => {
		const formData = Object.values(form.getFieldsValue()).filter(i => typeof i === 'object')
		const formDataList: any = []
		formData?.forEach((i: any) => {
			const v = Object.values(i)
			formDataList.push(...v)
		})

		const formDataMap: Record<string, any> = {}

		formDataList?.forEach((i: any) => {
			formDataMap[`${i.groupId}${PURCHASE_SPLIT}${i.commodityKey}`] = i
		})
		const list: any = []
		const selectedMap: Record<string, boolean> = {}
		selectedRowKeys.forEach(i => {
			selectedMap[i] = true
			if (formDataMap[i]) {
				list.push(formDataMap[i])
			} else if (flatListData.map[i]) {
				const data = flatListData.map[i]
				const newData: any = {
					...pick(data, [
						'attribute',
						'code',
						'commodityId',
						'commodityKey',
						'deliveryPeriod',
						'groupId',
						'hasStandardPrice',
						'hasSpecifiedPrice',
						'hasRebatePrice',
						'isPriceVisible',
						'isUserCustom',
						'model',
						'num',
						'onSale',
						'price',
						'priceType',
						'productLine',
						'specifiedPriceId',
						'title',
						'displayName',
						'productionCodeId',
						'productionCode',
						'propertyList'
					]),
					specifiedPriceId: data.priceId
				}
				if (data.price !== '暂无价格' && data.price !== '--') {
					newData.total = Number(data.price) * data.num
				}
				list.push(newData)
			}
		})
		setSelectList(list ?? [])

		return {
			list,
			selectedMap
		}
	}, [selectedRowKeys, totalPrice, flag, flatListData.map])

	// 选择某项时
	const handleSelectGoods = useMemoizedFn((record: IPurchaseGoodsTableData, selected: boolean, selectedRows) => {
		// 选择分组时
		if (record.commodityList) {
			if (selected) {
				const newSelected: any[] = [...selectedRowKeys]
				record.commodityList.forEach(i => {
					const canSelected = _getGoodsCanSelect(i)
					if (!canSelected?.disabled) {
						newSelected.push(i.selectRowKeyId)
					}
				})
				// 将分组本身加上
				newSelected.push(record.selectRowKeyId)
				setSelectedRowKeys(uniq(newSelected))
			} else {
				const keyMap: Record<string, boolean> = { [record.selectRowKeyId]: true }
				record.commodityList.forEach(i => {
					keyMap[i.selectRowKeyId] = true
				})
				const newSelectedRowKeys = selectedRowKeys.filter((i: any) => {
					const id = record.selectRowKeyId
					if (!i.includes(id)) {
						// 不是本分组的返回true
						return true
					}
					return !keyMap[i]
				})
				setSelectedRowKeys(newSelectedRowKeys)
			}
		} else {
			// 选择单个商品时
			if (selected) {
				setSelectedRowKeys([...selectedRowKeys, record.selectRowKeyId])
			} else {
				const newSelectedRowKeys = selectedRowKeys.filter(i =>
					i === record.groupId ? false : i !== record.selectRowKeyId
				)
				setSelectedRowKeys(newSelectedRowKeys)
			}
		}
		setTotal()
	})

	const handleSelectGoodsAll = useMemoizedFn(selected => {
		if (selected) {
			const selectIds: string[] = []
			list.forEach(i => {
				if (unExpandedRowKeys.includes(i.selectRowKeyId)) {
					return
				}
				selectIds.push(i.selectRowKeyId)
				if (i.commodityList) {
					i.commodityList.forEach((v: any) => {
						if (chosenListData.selectedMap[v.selectRowKeyId]) {
							selectIds.push(v.selectRowKeyId)
							return
						}
						const res = _getGoodsCanSelect(v)
						if (!res.disabled) {
							selectIds.push(v.selectRowKeyId)
						}
					})
				}
			})
			setSelectedRowKeys(selectIds)
		} else {
			setSelectedRowKeys([])
		}
		setTotal()
	})

	const _getGoodsCanSelect = useMemoizedFn((record: any) => {
		const price = form.getFieldValue([record.groupId, record.commodityKey, 'price']) ?? record.price
		const priceType = form.getFieldValue([record.groupId, record.commodityKey, 'priceType']) ?? record.priceType

		// 标准里面有非标，非标里面有标注
		if (
			!record.children &&
			Number(saleType) !== changeToSaleType(record.businessClassification, record.attribute)
		) {
			return {
				disabled: true
			}
		}
		// 有多个价格，但是不能用
		if (
			record.commodityCustomType !== 2 &&
			record.onSale &&
			(record.hasStandardPrice || record.hasSpecifiedPrice || record.hasRebatePrice) &&
			(specifiedMap[record.commodityKey] || !priceType) &&
			!priceType
		) {
			return {
				disabled: true
			}
		}
		if (
			record.commoditySpecificationDisplayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_EXIST ||
			record.commoditySpecificationDisplayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_SELECTED
		) {
			return {
				disabled: true
			}
		}
		return unExpandedRowKeys.includes(record.selectRowKeyId)
			? { disabled: true }
			: {
					// 已下架，或非定制商品为月计划机型，或定制商品“不可定制”
					disabled:
						(!record.children && !record.onSale) ||
						(saleType === '2'
							? record.commodityCustomType === 2
								? !record.isCustomizable
								: record.isMonthPlanModel
							: record.isMonthPlanModel) ||
						(price === null && price !== '暂无价格')
			  }
	})

	const rowSelection: TableRowSelection<any> = {
		selectedRowKeys,
		checkStrictly: false,
		hideSelectAll: true,
		preserveSelectedRowKeys: false, // 设置为true会白屏
		renderCell(value, record, index, originNode) {
			if (record.empty) {
				return null
			}
			return originNode
		},
		onSelectAll: handleSelectGoodsAll,
		onSelect: handleSelectGoods,
		getCheckboxProps: _getGoodsCanSelect
	}

	const [groupModalData, setGroupModalData] = useSetState<{
		type: PURCHASE_MODAL_TYPE
		open: boolean
		groupId?: string
		groupName?: string
	}>({
		type: PURCHASE_MODAL_TYPE.ADD,
		open: false
	})

	const [confirmData, setConfirmData] = useSetState<ConfirmProps>({
		visible: false,
		title: '批量编辑',
		warningMsg: '请确认，是否继续？',
		width: 360
	})

	const handleSetModal = useMemoizedFn((type: PURCHASE_MODAL_TYPE, groupId?: string, groupName?: string) => {
		if (type === PURCHASE_MODAL_TYPE.CHANGE) {
			getGroupList()
		}
		setGroupModalData({
			type,
			open: true,
			groupId,
			groupName
		})
	})

	const handleCancelGroupModal = useMemoizedFn(() => {
		setGroupModalData({
			open: false,
			groupId: undefined,
			groupName: undefined
		})
	})

	const handleCancelConfirmModal = useMemoizedFn(() => {
		setConfirmData({
			visible: false
		})
	})
	/** 表格更多操作 */
	const handleClickGroupDropMenu = useMemoizedFn((key: string, record: IPurchaseGoodsTableData) => {
		if (key === PURCHASE_TABLE_DROPDOWN_MENU.DELETE || key === PURCHASE_TABLE_DROPDOWN_MENU.CLEAR) {
			handleOpenConfirm(PURCHASE_TABLE_DROPDOWN_MAP[key].confirmType, record)
		} else if (key === PURCHASE_TABLE_DROPDOWN_MENU.RENAME) {
			handleSetModal(PURCHASE_MODAL_TYPE.RENAME, record.commodityKey?.slice(0, -1), record.groupName)
		} else {
			// 添加商品
			setChooseModalData({
				visible: true,
				groupId: record.commodityKey,
				groupName: record.groupName,
				disabledIds: record.children?.map(i => i.commodityId),
				disabledCodes: record.children?.map(i => `${i.commodityId}_${i.productionCodeId}`) ?? []
			})
		}
	})

	/** 删除分组 */
	const handleDeleteGroup = useMemoizedFn(async (groupId?: string, name?: string) => {
		const res = await delPurchaseGroup({ groupId, saleType })
		if (res.data?.resultFlag) {
			message.success(`已成功删除常购分组“${name}”`)
			handleCancelConfirmModal()
			onRefresh?.()
		} else {
			checkToOpenResultModal(res.data, name)
		}
	})

	/** 清除分组 */
	const handleClearPurchaseGoods = useMemoizedFn(async (groupId?: string, name?: string) => {
		const res = await clearPurchaseGoods({ groupId, saleType })
		if (res.data?.resultFlag) {
			message.success(`已成功清除常购分组“${name}”不可下单商品”`)
			handleCancelConfirmModal()
			onRefresh?.()
			setSelectedRowKeys([])
		} else {
			checkToOpenResultModal(res.data, name)
		}
	})

	/** 移出商品 */
	const handleRemovePurchaseGoods = useMemoizedFn(async (isBatch: boolean, record?: IPurchaseGoodsTableData) => {
		let list: ICommodityListItem[] = []
		if (isBatch) {
			list = selectRowGoodsIds.map(i => {
				const arr = i.toString().split(PURCHASE_SPLIT)
				return {
					commodityKey: arr[1],
					groupId: arr[0]
				}
			})
		} else {
			list = [
				{
					commodityKey: record?.commodityKey as string,
					groupId: record?.groupId as string
				}
			]
		}
		const res = await removePurchaseGoods({
			commodityList: list,
			saleType
		})
		if (res.data?.resultFlag) {
			if (isBatch) {
				message.success('已成功移出常购分组')
			} else {
				message.success(`已成功移出常购分组“${record?.parentGroupName}”`)
			}
			setSelectedRowKeys([])
			onRefresh?.()
		} else {
			checkToOpenResultModal(res.data, record?.parentGroupName)
		}

		handleCancelConfirmModal()
	})

	// 选择的商品selectRowKeyIds
	const selectRowGoodsIds = useMemo(() => {
		return selectedRowKeys.filter(i => i.toString().includes(PURCHASE_SPLIT))
	}, [selectedRowKeys])

	const handleOpenConfirm = useMemoizedFn((type: PURCHASE_CONFIRM_TYPE, record?: IPurchaseGoodsTableData) => {
		const typeMap: Record<PURCHASE_CONFIRM_TYPE, ConfirmProps> = {
			[PURCHASE_CONFIRM_TYPE.BATCH_REMOVE]: {
				title: <b>批量-移出确认</b>,
				description: '移出商品',
				content: '移出后，商品将从常购分组清除',
				num: selectRowGoodsIds.length,
				visible: true,
				footer: [
					{
						type: 'primary',
						ghost: true,
						btnText: '取消',
						onClick: handleCancelConfirmModal
					},
					{
						btnText: '批量移出',
						danger: true,
						onClick: () => handleRemovePurchaseGoods(true)
					}
				]
			},
			[PURCHASE_CONFIRM_TYPE.REMOVE]: {
				title: <b>移出确认</b>,
				description: '移出商品',
				content: '移出后，商品将从常购分组清除',
				num: 0,
				visible: true,
				footer: [
					{
						type: 'primary',
						ghost: true,
						btnText: '取消',
						onClick: handleCancelConfirmModal
					},
					{
						btnText: '移出',
						danger: true,
						onClick: () => handleRemovePurchaseGoods(false, record)
					}
				]
			},
			[PURCHASE_CONFIRM_TYPE.CLEAR]: {
				title: <b>清除确认</b>,
				description: '清除商品',
				content: '清除分组中不可下单商品，不可恢复',
				num: 0,
				visible: true,
				footer: [
					{
						type: 'primary',
						ghost: true,
						btnText: '取消',
						onClick: handleCancelConfirmModal
					},
					{
						btnText: '清除',
						danger: true,
						onClick: () => handleClearPurchaseGoods(record?.commodityKey.slice(0, -1), record?.groupName)
					}
				]
			},
			[PURCHASE_CONFIRM_TYPE.DELETE]: {
				title: <b>删除确认</b>,
				description: '删除分组',
				content: '删除后，分组和分组中商品将被清除，不可恢复',
				num: 0,
				visible: true,
				footer: [
					{
						key: '1',
						btnText: '取消',
						type: 'primary',
						ghost: true,
						onClick: handleCancelConfirmModal
					},
					{
						key: '2',
						btnText: '删除',
						danger: true,
						onClick: () => handleDeleteGroup(record?.commodityKey.slice(0, -1), record?.groupName)
					}
				]
			}
		}
		setConfirmData(typeMap[type])
	})

	const dropDownMenu = useMemo(() => {
		return Object.values(PURCHASE_TABLE_DROPDOWN_MAP).map(i => {
			return {
				key: i.key,
				label: i.label
			}
		})
	}, [])

	/** 获取分组下拉信息 */
	const getGroupList = useMemoizedFn(async () => {
		const res = await getPurchaseGroupList(saleType)
		if (res.data) {
			const options = res.data.map(i => {
				return {
					label: i.name,
					value: i.id
				}
			})
			setGroupList(options)
		}
	})

	const handleChangeSpec = useMemoizedFn(async (value: ISpecSelectChangeValue, item?: IPurchaseGoodsTableData) => {
		// 提交接口，刷新页面
		console.log(value, item)
		await updatePurchaseCommoditySpec({
			saleType: saleType,
			commodityKey: item?.commodityKey,
			groupId: item?.groupId,
			productionCodeId: value.productionCodeId
		})
		setSelectedRowKeys([])
		onRefresh?.()
	})

	const renderSpecList = useMemoizedFn((item?: IPurchaseGoodsTableData) => {
		if (item?.commoditySpecificationDisplayType !== COMMODITY_SPEC_DISPLAY_TYPE.NOT_SPEC) {
			let specList: IGoodsSpecificationListItem[] = []
			if (item?.productionCode && item?.productionCodeId) {
				specList.push({
					displayName: item.displayName,
					productionCodeId: item.productionCodeId,
					productionCode: item.productionCode,
					propertyList: item.propertyList?.map(u => {
						return {
							propertyName: u.name,
							propertyValue: u.value
						}
					})
				})
			}
			return (
				<SpecSelect
					needFirstOnChange={false}
					disabled={!item?.onSale}
					commodityId={item?.commodityId}
					displayType={item?.commoditySpecificationDisplayType}
					size="small"
					onChange={v => handleChangeSpec(v, item)}
					className={Styles['list-table-spec-select']}
					specList={specList}
				/>
			)
		} else {
			return '--'
		}
	})

	const tableColumn = useMemo<ColumnsType<IPurchaseGoodsTableData>>(() => {
		return [
			{
				title: '序号',
				dataIndex: '',
				width: 90,

				render: (_, record, index) => {
					if (record.empty) {
						return <AntEmpty text="暂无数据" />
					}
					return record.groupName ? <b>分组：{record.groupName}</b> : record.index
				},

				onCell: _ => ({
					colSpan: _.empty ? 9 : _.groupName ? 8 : 1
				})
			},
			{
				title: '操作',
				dataIndex: 'brand',
				width: 65,
				onCell: _ => ({
					colSpan: _.empty ? 0 : _.groupName ? 0 : 1
				}),
				render: (text, record) => {
					const groupId = record.groupId
					if (!groupId || record.empty) {
						return null
					}
					const formGoodsValue = form.getFieldValue([groupId, record.commodityKey])

					return (
						<>
							<Space>
								<Typography.Link
									type="danger"
									onClick={() => {
										handleOpenConfirm(PURCHASE_CONFIRM_TYPE.REMOVE, record)
									}}
								>
									移出
								</Typography.Link>
							</Space>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'title']}
								initialValue={record.title}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'commodityId']}
								initialValue={record.commodityId}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'commodityKey']}
								initialValue={record.commodityKey}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'attribute']}
								initialValue={record?.attribute}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							{/* <Form.Item
                                        noStyle
                                        name={[record.commodityKey, 'commodityCustomType']}
                                        initialValue={record.commodityCustomType}
                                    >
                                        <Input style={{ visibility: 'hidden', position: 'absolute' }} />
                                    </Form.Item> */}
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'model']}
								initialValue={record?.model}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'code']}
								initialValue={record?.code}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'deliveryPeriod']}
								initialValue={record?.deliveryPeriod}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'price']}
								initialValue={formGoodsValue?.price ?? record.price}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'priceName']}
								initialValue={formGoodsValue?.priceName ?? record.priceName}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'productLine']}
								initialValue={record.productLine}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'groupId']}
								initialValue={record.groupId}
							>
								<Input style={{ visibility: 'hidden', position: 'absolute' }} />
							</Form.Item>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'isPriceVisible']}
								initialValue={record.isPriceVisible}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'hasStandardPrice']}
								initialValue={record.hasStandardPrice}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'hasSpecifiedPrice']}
								initialValue={record.hasSpecifiedPrice}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'hasRebatePrice']}
								initialValue={record.hasRebatePrice}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'isUserCustom']}
								initialValue={false}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'specifiedPriceId']}
								initialValue={formGoodsValue?.specifiedPriceId ?? record.priceId}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'priceRelationId']}
								initialValue={formGoodsValue?.priceRelationId ?? record.priceRelationId}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'onSale']}
								initialValue={record.onSale}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'priceType']}
								initialValue={formGoodsValue?.priceType ?? record.priceType}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'displayName']}
								initialValue={formGoodsValue?.displayName ?? record.displayName}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'productionCodeId']}
								initialValue={formGoodsValue?.productionCodeId ?? record.productionCodeId}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'productionCode']}
								initialValue={formGoodsValue?.productionCode ?? record.productionCode}
							/>
							<Form.Item
								noStyle
								name={[groupId, record.commodityKey, 'propertyList']}
								initialValue={formGoodsValue?.propertyList ?? record.propertyList}
							/>
						</>
					)
				}
			},
			{
				title: '商品',
				dataIndex: 'cartCommodityInfoVO',
				width: 400,
				onCell: _ => ({
					colSpan: _.empty ? 0 : _.groupName ? 0 : 1
				}),
				render: (_, record) => {
					if (record.empty) {
						return
					}
					return (
						<LinkPrecise
							to={`/detail?id=${record.commodityId}`}
							target={`commodityId-${record.commodityId}`}
							onClick={e => {
								if (!record.onSale) {
									e.preventDefault()
									message.error('商品已下架，无法查看')
								}
							}}
							style={{
								cursor: 'pointer'
							}}
							className={`flex ${!record.onSale ? Styles['off-sailed'] : Styles['a']}`}
						>
							<div className={!record.onSale ? Styles['cover-img'] : ''}>
								{record.isMonthPlanModel ? <div className={Styles['month-plan']}>月计划机型</div> : ''}
								<img
									width={100}
									height={100}
									style={{ objectFit: 'contain' }}
									src={record?.mainPicture || NoSrc}
								/>
								{/* {typeof record.isCustomizable == 'boolean' && (
                            <div className={record.isCustomizable ? Styles['band'] : Styles['band1']}>{`${
                                record.isCustomizable ? '' : '不'
                            }可定制`}</div>
                        )} */}
							</div>
							<div style={{ width: '288px', marginLeft: 8 }}>
								<OverLine autoWidth>{record?.title || '暂无标题'}</OverLine>
								<div className="flex" style={{ marginTop: 8 }}>
									<div className={Styles[`attribute-tag${record?.attribute}`]}>
										{record?.attribute == 1 ? '标品' : '非标'}
									</div>
									<Typography.Text ellipsis={{ tooltip: record?.model }} className={Styles['model']}>
										{record?.model}
									</Typography.Text>
								</div>
								<div
									style={{
										color: '#9d9d9d',
										fontSize: 12,
										marginTop: 8
									}}
								>
									编码：{record?.code || '--'}
								</div>
								<div className={Styles['list-table-spec']}>
									规格：
									{renderSpecList(record)}
								</div>
							</div>
						</LinkPrecise>
					)
				}
			},
			{
				title: '单位',
				dataIndex: 'brand',
				width: 80,
				onCell: _ => ({
					colSpan: _.empty ? 0 : _.groupName ? 0 : 1
				}),
				render: (item, record) => {
					if (record.empty) {
						return null
					}
					return <div className={`${!record.onSale ? Styles['off-sailed'] : ''}`}>{record?.unit}</div>
				}
			},
			{
				title: '库存',
				dataIndex: 'stockDisplay',
				width: 140,
				onCell: _ => ({
					colSpan: _.empty ? 0 : _.groupName ? 0 : 1
				}),
				render: (item, record) => {
					if (record.empty) {
						return null
					}
					return <div className={`${!record.onSale ? Styles['off-sailed'] : ''}`}>{record?.stockDisplay}</div>
				}
			},
			{
				title: '供货期',
				dataIndex: 'brand',
				width: 115,
				onCell: _ => ({
					colSpan: _.empty ? 0 : _.groupName ? 0 : 1
				}),
				render: (item, record) => {
					if (record.empty) {
						return null
					}
					if (!record.onSale) {
						return <div className={Styles['off-sailed']}>--</div>
					}
					return !record.groupName ? (
						<div className={`${!record.onSale ? Styles['off-sailed'] : ''}`}>
							{`${record?.deliveryPeriod}天`}
						</div>
					) : (
						''
					)
				}
			},
			{
				title: '价格(元)',
				dataIndex: 'price',
				width: 100,
				onCell: _ => ({
					colSpan: _.empty ? 0 : _.groupName ? 0 : 1
				}),
				align: 'right',
				render: (text, record) => {
					if (record.groupName || record.empty || !record.groupId) {
						return null
					}
					const changFlag = () => {
						setFlag(flag + 1)
					}
					const formGoodsValue = form.getFieldValue([record.groupId, record.commodityKey])
					let newRecord = {
						...record
					}
					// 将缓存数据存进去
					if (formGoodsValue) {
						newRecord = {
							...newRecord,
							price: formGoodsValue.price,
							priceType: formGoodsValue.priceType,
							priceId: formGoodsValue.specifiedPriceId,
							priceName: formGoodsValue.priceName,
							priceRelationId: formGoodsValue.priceRelationId
						}
					}
					return (
						<>
							<PriceRender
								saleType={saleType}
								groupId={record.groupId}
								key={record.commodityKey}
								record={newRecord as any}
								dict={dict}
								form={form}
								specifiedPricesList={specifiedPricesList}
								changeFlag={changFlag}
							/>
						</>
					)
				}
			},
			{
				title: '数量',
				dataIndex: 'brand',
				width: 130,
				onCell: _ => ({
					colSpan: _.empty ? 0 : _.groupName ? 0 : 1
				}),
				render: (text, record) => {
					const groupId = record.groupId
					if (!groupId || record.empty || record.groupName) {
						return null
					}
					const num = record.num ?? form.getFieldValue([groupId, record.commodityKey, 'num'])

					return (
						<Form.Item name={[groupId, record.commodityKey, 'num']} initialValue={num}>
							<span style={{ visibility: 'hidden', position: 'absolute' }}> {num}</span>
							<NumberControl
								type="list"
								disabled={!record.onSale}
								value={num}
								onChange={(num: number) => {
									if (!num) {
										return
									}
									updatePurchaseGoodsNum({
										commodityKey: record.commodityKey,
										num: num,
										groupId: record.groupId,
										saleType
									})
									form.setFieldValue(
										[groupId, record.commodityKey, 'total'],
										num * Number(form.getFieldValue([groupId, record.commodityKey, 'price']))
									)
									form.setFieldValue(
										'totalPrice',
										chosenListData.list.map(o => o.total).reduce((prev, cur) => prev + cur, 0)
									)
									form.setFieldValue([groupId, record.commodityKey, 'num'], num)
									// 更新缓存数量
									if (flatListData.map[record.selectRowKeyId]) {
										flatListData.map[record.selectRowKeyId].num = num
									}
									setFlag(flag + 1)
									setTotal()
								}}
							/>
						</Form.Item>
					)
				}
			},
			{
				title: '小计金额(元)',
				dataIndex: 'brand',
				width: 130,
				align: 'right',
				onCell: _ => ({
					colSpan: _.empty ? 0 : 1
				}),
				render: (item, record) => {
					const groupId = record.groupId
					if (record.empty) {
						return null
					}
					if (!groupId) {
						// 分组
						return (
							<Dropdown
								arrow
								placement="bottomRight"
								menu={{ items: dropDownMenu, onClick: v => handleClickGroupDropMenu(v.key, record) }}
							>
								<Button type="primary" ghost size="small">
									更多操作
								</Button>
							</Dropdown>
						)
					} else {
						const price = form.getFieldValue([groupId, record.commodityKey, 'price'])
						if (price !== '暂无价格' && price !== '--') {
							return (
								<Form.Item noStyle shouldUpdate>
									{() => {
										const num = form.getFieldValue([groupId, record.commodityKey, 'total'])
										const price = form.getFieldValue([groupId, record.commodityKey, 'price'])
										const goodsNum =
											form.getFieldValue([groupId, record.commodityKey, 'num']) ?? record.num
										return (
											<>
												<Form.Item
													noStyle
													name={[groupId, record.commodityKey, 'total']}
													initialValue={goodsNum * Number(price)}
												>
													<InputNumber
														style={{
															visibility: 'hidden',
															position: 'absolute',
															left: 0
														}}
													/>
												</Form.Item>

												<div
													className={`${
														!record.onSale ? Styles['price off-sailed'] : Styles['price']
													}`}
												>
													{`${
														record.onSale
															? record.isPriceVisible
																? '￥' + toPrice(num)
																: '￥--.--'
															: '--'
													}`}
												</div>
											</>
										)
									}}
								</Form.Item>
							)
						} else {
							return (
								<div className={`${!record.onSale ? Styles['off-sailed'] : Styles['price']}`}>--</div>
							)
						}
					}
				}
			}
		]
	}, [saleType, specifiedPricesList, flag])

	/** 分组模态框点击 */
	const handleClickGroupModal = useMemoizedFn(async values => {
		let res
		if (groupModalData.type === PURCHASE_MODAL_TYPE.ADD) {
			res = await addPurchaseGroup({ name: values.name, saleType: saleType })
			if (res.data.resultFlag) {
				message.success(`已成功新增常购分组“${values.name}”`)
			} else {
				checkToOpenResultModal(res.data, values.name, 'add')
			}
		} else if (groupModalData.type === PURCHASE_MODAL_TYPE.RENAME) {
			res = await renamePurchaseGroup({ name: values.name, saleType, groupId: groupModalData.groupId })
			if (res.data?.resultFlag) {
				message.success(`已成功重命名常购分组“${values.name}”`)
			} else {
				// 需要用以前的分组名
				checkToOpenResultModal(res.data, groupModalData.groupName)
			}
		} else {
			// 移入分组
			const commodityList = selectRowGoodsIds.map(i => {
				const [groupId, commodityKey] = i.toString().split(PURCHASE_SPLIT)
				const goodsDetail = goodsMap.get(i.toString())

				return {
					commodityKey: commodityKey,
					groupId: groupId,
					code: goodsDetail?.cartCommodityInfoVO?.code,
					groupName: goodsDetail?.parentGroupName,
					model: goodsDetail?.cartCommodityInfoVO?.model
				}
			})
			res = await regroupPurchaseGoods({ targetGroupId: values.groupId, commodityList, saleType })
			if (res.data.resultFlag) {
				message.success(`已成功移入常购分组“${values.name}”`)
				setSelectedRowKeys([])
			} else {
				checkToOpenResultModal(res.data, values.name, 'regroup')
			}
		}
		if (res?.data?.resultFlag) {
			onRefresh?.()
			handleCancelGroupModal()
		}
	})
	const hasSelectRowKeys = useMemo(() => {
		return selectedRowKeys.some(i => `${i}`.includes(PURCHASE_SPLIT))
	}, [selectedRowKeys])

	/** 选择商品 */
	const handleSelectModalGoods = () => {
		handleCloseChooseModal()
		onRefresh?.()
	}

	const handleCloseChooseModal = useMemoizedFn(() => {
		setChooseModalData({
			visible: false,
			groupId: undefined,
			groupName: undefined
		})
	})

	const checkToOpenResultModal = useMemoizedFn((res: IPurchaseGroupFailRes, groupName, type?: 'add' | 'regroup') => {
		if (res.failType === PURCHASE_FAIL_TYPE.NOT_EXIST) {
			message.error(groupName ? `常购分组“${groupName}”已不存在` : '常购分组已不存在')
			return
		}
		if (res.failType === PURCHASE_FAIL_TYPE.GROUP_OVERFLOW) {
			message.error(`${dict.commodity_sale_type?.[saleType]}常购分组已满，新增失败`)
			return
		}
		if (res.failType === PURCHASE_FAIL_TYPE.GOODS_OVERFLOW && res.failCommodityList) {
			// 添加商品，更改分组才会有
			const columns = [
				{
					title: '分组名称',
					dataIndex: 'groupName',
					render: (v: string) => v || '--'
				},
				{
					title: '型号',
					dataIndex: 'model',
					render: (v: string) => v || '--'
				},
				{
					title: '商品编码',
					dataIndex: 'code',
					render: (v: string) => v || '--'
				}
			]
			if (type === 'add') {
				columns.shift()
			}
			setResultData({
				tableColumns: columns,
				single: true,
				warnMsg:
					type === 'add'
						? `常购分组“${groupName}”商品已满，以下商品加入失败`
						: `常购分组“${groupName}”商品已满，以下商品移入失败`,
				failList: res.failCommodityList,
				title: '操作失败',
				description: type === 'add' ? '添加商品' : '更改分组',
				footer: [
					<Button type="primary" onClick={() => setResultData(null)}>
						确认
					</Button>
				]
			})
		}
	})

	return (
		<div className={Styles['list-table-wrapper']}>
			<div className={Styles['list-table-btn-wrapper']}>
				<Space className={Styles['list-table-btn']}>
					<Button onClick={() => handleSetModal(PURCHASE_MODAL_TYPE.ADD)} type="primary">
						新增分组
					</Button>
					{hasSelectRowKeys && (
						<>
							<Button onClick={() => handleSetModal(PURCHASE_MODAL_TYPE.CHANGE)} type="primary">
								更改分组
							</Button>
							<Button danger onClick={() => handleOpenConfirm(PURCHASE_CONFIRM_TYPE.BATCH_REMOVE)}>
								批量移出
							</Button>
						</>
					)}
				</Space>
				{/* <div className={Styles['list-table-btn-total']}>
					<div>
						已选择<span>{chosenListData.list?.length ?? 0}</span>项
					</div>
					<div>
						共<span>{flatListData.total ?? 0}</span>项
					</div>
				</div> */}
			</div>

			<div
				className={Styles['list-table-contain']}
				style={{ height: contentHeight ? contentHeight - 100 : '600px', overflow: 'auto' }}
				ref={containerRef}
			>
				<Form form={form}>
					<div ref={wrapperRef}>
						<Table
							rowSelection={rowSelection}
							pagination={false}
							dataSource={tableList}
							columns={tableColumn}
							rowKey={record => record.selectRowKeyId}
							expandable={{
								expandedRowKeys,
								onExpand: (expanded, record) => {
									if (expanded) {
										setExpandedRowKeys([...expandedRowKeys, record.selectRowKeyId])
									} else {
										setExpandedRowKeys(
											expandedRowKeys.filter((i: any) => i !== record.selectRowKeyId)
										)
									}
									setUnExpandedRowKeys(
										expanded
											? unExpandedRowKeys.filter((i: any) => i !== record.selectRowKeyId)
											: unExpandedRowKeys.concat([record.selectRowKeyId])
									)
								}
							}}
							locale={{
								emptyText: <AntEmpty text="暂无分组" />
							}}
						/>
					</div>

					<Form.Item
						noStyle
						name={'totalPrice'}
						initialValue={chosenListData.list.map(o => o.total).reduce((prev, cur) => prev + cur, 0)}
					>
						<InputNumber style={{ visibility: 'hidden', position: 'absolute' }} />
					</Form.Item>
				</Form>
			</div>
			<PurchaseGroupModal
				{...groupModalData}
				groupList={groupList}
				onCancel={handleCancelGroupModal}
				onClick={handleClickGroupModal}
			/>
			<ConfirmModal {...confirmData} onCancel={handleCancelConfirmModal} />
			{/* <ChooseModal
				searchObj={{
					type: -3,
					attribute: saleType
				}}
				keyName="commodityId"
				disabledIds={chooseModalData.disabledIds}
				visible={chooseModalData.visible}
				onClose={handleCloseChooseModal}
				onSubmit={handleSelectModalGoods}
				title="选择商品"
				type="checkbox"
				showReset
				schemaList={purchaseChooseSchema}
				columns={purchaseChooseColumn}
				getList={commoditySearchPageList}
				cancelButtonProps={{
					type: 'primary',
					ghost: true
				}}
			/> */}
			<CommiditySelect
				open={chooseModalData.visible}
				saleType={saleType}
				groupId={chooseModalData.groupId}
				groupName={chooseModalData.groupName}
				disabledIds={chooseModalData.disabledIds}
				disabledCodes={chooseModalData.disabledCodes}
				onCancel={handleCloseChooseModal}
				onOk={handleSelectModalGoods}
			/>
			{!!resultData && <ResultModal visible={!!resultData} {...resultData} onOk={() => setResultData(null)} />}
		</div>
	)
}

export default forwardRef(PurchaseListTable)

const AntEmpty: FC<{ text: string }> = ({ text }) => {
	return (
		<Empty
			styles={{
				image: { height: 144, marginTop: 84 }
			}}
			style={{ color: '#333', marginBottom: 70 }}
			image={NoData}
			description={text}
		></Empty>
	)
}
