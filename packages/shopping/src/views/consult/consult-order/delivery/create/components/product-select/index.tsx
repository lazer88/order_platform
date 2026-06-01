import useLocation from '@/hooks/use-location'
import { Button, Divider, Form, Input, Modal, Select, Space, Table } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { BaseSelectRef } from 'rc-select'
import { useDebounceFn, useMemoizedFn, useSet, useSetState } from '@shared/deps/ahooks'
import { ICategoryListItem } from '@/interface/consult-order'
import { deliverySelectProductColumns, deliverySelectProductKeys } from '../../config'
import FormItemProductRadio from './components/product-radio'
import FormProductSeries from './components/product-series'
import { SearchOutlined } from '@ant-design/icons'
import Style from './index.module.scss'

import { CREATE_CONSULT_STATUS } from '../../../order-delivery/config'
import { SPARE_PARTS_NAME } from '../../config'
interface IProps {
	onChange?: any
	value?: any
	placeholder?: string
	treeData?: ICategoryListItem[]
	disabled?: boolean
	sparePartsDisabled?: boolean
	// ...
}

const ProductSelect: FC<IProps> = ({
	onChange,
	value,
	placeholder = '请选择',
	treeData,
	disabled,
	sparePartsDisabled
}) => {
	const { state: HistoryState } = useLocation() as any

	const selectRef = useRef<BaseSelectRef>(null)
	const [chooseModalData, setChooseModalData] = useSetState({
		visible: false
	})

	const [tableData, setTableData] = useSetState<{
		tableList: any[]
		productTypeMap: Record<string, ICategoryListItem>
		productSmallTypeMap: Record<string, ICategoryListItem>
	}>({ tableList: [], productTypeMap: {}, productSmallTypeMap: {} })

	const [selectedValue, setSelectedValue] = useSetState<{
		productType?: number
		productSmallType?: number
		productSeriesId?: number
		searchName?: string
	}>({})

	const [form] = Form.useForm()

	const [options, setOptions] = useState<any[]>([])

	useEffect(() => {
		if (treeData && chooseModalData.visible) {
			// 备品备件只能在FOB状态下选择，且当isSparePartsDisabled为true时，备品备件不可选
			treeData.map(item => {
				if (
					(item.name === SPARE_PARTS_NAME.SHORT_NAME &&
						HistoryState.consultType.toString() !== CREATE_CONSULT_STATUS.FOB.toString()) ||
					(item.name === SPARE_PARTS_NAME.SHORT_NAME && sparePartsDisabled)
				) {
					item.disable = true
				} else {
					item.disable = false
				}
			})
			const tableData = changeTreeToTableData(treeData)

			setTableData(tableData)
		}
	}, [treeData, chooseModalData.visible])

	const changeTreeToTableData = (treeData: ICategoryListItem[]) => {
		const tableList: any[] = []
		// {name: 'a', id: '1', children: [{name: 'b', id: '2', children: [{name: 'c', id: '3'}, {name: 'd', id: '4'}]}]}
		// 转换为[{a:a, b: b, c: c}, {a:a, b: b, c: d}]
		const productTypeMap: Record<string, ICategoryListItem> = {}
		const productSmallTypeMap: Record<string, ICategoryListItem> = {}
		const levelMap: Record<string, Record<string, ICategoryListItem>> = {
			1: productTypeMap,
			2: productSmallTypeMap
		}
		const deliverySelectProductKeys = deliverySelectProductColumns.map(item => item.dataIndex)
		const temperData: Record<string, ICategoryListItem> = {}
		const recursion = (data: ICategoryListItem[]) => {
			data.forEach(item => {
				temperData[item.level] = item
				if (levelMap[item.level]) {
					levelMap[item.level][item.id] = item
				}

				if (item.children?.length && item.level < deliverySelectProductKeys.length) {
					recursion(item.children)
				} else {
					let tableData: Record<string, any> = {}
					deliverySelectProductKeys.forEach((key, idx) => {
						const i = temperData[idx + 1]
						tableData[key as string] = i?.name
						tableData[`${key}Id`] = i?.id
					})
					tableList.unshift(tableData)
				}
			})
		}

		recursion(treeData)
		return {
			tableList,
			productTypeMap,
			productSmallTypeMap
		}
	}

	useEffect(() => {
		if (value) {
			// 回显
			setOptions([value])
		}
	}, [value])

	useEffect(() => {
		initProductSelected()
		//　打开弹窗时，获取其他数据
	}, [chooseModalData.visible, value])

	const initProductSelected = useMemoizedFn(() => {
		if (chooseModalData.visible) {
			if (value) {
				const selectedRow = tableData.tableList.find(item => item.productSeriesId === value.value)
				if (selectedRow) {
					const { productTypeId, productSmallTypeId, productSeriesId } = selectedRow
					const setValue = {
						productType: productTypeId,
						productSmallType: productSmallTypeId,
						productSeriesId: productSeriesId
					}
					form.setFieldsValue(setValue)
					setSelectedValue(setValue)
				}
			} else {
				if (treeData?.[0]?.id) {
					_changeProductType(treeData?.[0]?.id)
				}
			}
		}
	})

	const handleFocus = useMemoizedFn(() => {
		selectRef.current?.blur()
		setChooseModalData({
			visible: true
		})
	})

	const handleCloseChooseModal = useMemoizedFn(() => {
		setChooseModalData({
			visible: false
		})
		setSelectedValue({
			searchName: undefined
		})
		form.resetFields()
	})

	const handleSelectModalGoods = useMemoizedFn(() => {
		const data = tableData.tableList.find(item => item.productSeriesId === selectedValue.productSeriesId)
		const value = {
			label: deliverySelectProductKeys.map(i => data[i as string]).join('/'),
			value: data['productSeriesId']
		}
		setOptions([value])
		onChange?.(value)
		handleCloseChooseModal()
	})

	const { run: _debounceSearchFn } = useDebounceFn(
		(v: string) => {
			setSelectedValue({
				...selectedValue,
				searchName: v
			})
		},
		{
			wait: 500
		}
	)

	/** 搜索字段变更时，检测包含该字段的数据 */
	const includeMap = useMemo(() => {
		if (!selectedValue.searchName) {
			return
		}
		const includeProductTypeMap: Map<number, true> = new Map()
		const includeProductSmallTypeMap: Map<number, true> = new Map()
		tableData.tableList.forEach(item => {
			if (item.productSeries?.includes(selectedValue.searchName)) {
				includeProductTypeMap.set(item.productTypeId, true)
				includeProductSmallTypeMap.set(item.productSmallTypeId, true)
			}
		})
		return {
			includeProductTypeMap,
			includeProductSmallTypeMap
		}
	}, [tableData, selectedValue.searchName])

	useEffect(() => {
		// 搜索字段时，自动选择合适的第一个
		if (includeMap?.includeProductTypeMap) {
			const keys = Array.from(includeMap.includeProductTypeMap.keys())
			const productType = keys?.pop() // 默认选择第一个
			if (productType) {
				_changeProductType(productType, selectedValue.searchName)
			}
		}
	}, [includeMap])

	/** 切换产品大类的时候 */
	const _changeProductType = useMemoizedFn((productType: number, searchName?: string) => {
		const smallTypeList = tableData.productTypeMap[productType]?.children
		const firstSmallType = searchName
			? smallTypeList?.find(i => includeMap?.includeProductSmallTypeMap.has(i.id))
			: smallTypeList?.[0]
		const firstSeries = searchName
			? firstSmallType?.children?.find(i => i.name.includes(searchName))
			: firstSmallType?.children?.[0]
		form.setFieldsValue({
			productType: productType,
			productSmallType: firstSmallType?.id,
			productSeriesId: firstSeries?.id
		})
		setSelectedValue({
			productType: productType,
			productSmallType: firstSmallType?.id,
			productSeriesId: firstSeries?.id
		})
	})

	const _changeProductSmallType = useMemoizedFn((productSmallType: number, searchName?: string) => {
		const seriesList = tableData.productSmallTypeMap[productSmallType]?.children
		const firstSeries = searchName ? seriesList?.find(i => i.name.includes(searchName)) : seriesList?.[0]
		form.setFieldsValue({
			productSeriesId: firstSeries?.id
		})
		setSelectedValue({
			...selectedValue,
			productSmallType,
			productSeriesId: firstSeries?.id
		})
	})

	const handleFormValueChange = useMemoizedFn((changedValues: any, values: any) => {
		const changeKey = Reflect.ownKeys(changedValues)[0]
		const searchName = selectedValue.searchName
		if (changeKey === 'productType') {
			const productType = values.productType
			_changeProductType(productType, searchName)
		} else if (changeKey === 'productSmallType') {
			const productSmallType = values.productSmallType
			_changeProductSmallType(productSmallType, searchName)
		} else if (changeKey === 'productSeriesId') {
			setSelectedValue({
				productSeriesId: values.productSeriesId
			})
		} else if (changeKey === 'searchName') {
			_debounceSearchFn(values.searchName)
		}
	})

	const productSmallTypeOptions = useMemo(() => {
		return selectedValue.productType ? tableData.productTypeMap[selectedValue.productType]?.children : []
	}, [tableData, selectedValue.productType])

	const productSeriesOptions = useMemo(() => {
		return selectedValue.productSmallType
			? tableData.productSmallTypeMap[selectedValue.productSmallType]?.children
			: []
	}, [tableData, selectedValue.productSmallType])

	const renderFooter = useMemo(() => {
		const { productSeriesId } = selectedValue
		const seriesData = tableData?.tableList?.find(i => i.productSeriesId === productSeriesId)
		let tips: any = null
		if (seriesData) {
			const { productType, productSmallType, productSeries } = seriesData
			tips = (
				<span className={Style['footer-selected']}>
					已选：
					<span
						className={Style['footer-selected-tips']}
					>{`${productType}/${productSmallType}/${productSeries}`}</span>
				</span>
			)
		}
		return (
			<div className={Style['footer-wrapper']}>
				<div>{tips}</div>
				<Space.Compact>
					<Button onClick={handleCloseChooseModal}>取消</Button>
					<Button
						disabled={!selectedValue.productSeriesId}
						type="primary"
						onClick={() => handleSelectModalGoods()}
					>
						确定
					</Button>
				</Space.Compact>
			</div>
		)
	}, [selectedValue, tableData.tableList])

	return (
		<>
			<Select
				disabled={disabled}
				ref={selectRef}
				value={value}
				placeholder={placeholder}
				labelInValue
				open={false}
				showSearch
				options={options}
				notFoundContent={null}
				onChange={onChange}
				onFocus={handleFocus}
			/>
			<Modal
				title="产品选择"
				open={chooseModalData.visible}
				onCancel={handleCloseChooseModal}
				width={1200}
				footer={renderFooter}
				destroyOnHidden
			>
				<Form
					form={form}
					onValuesChange={handleFormValueChange}
					style={{ maxHeight: `${window.innerHeight - 350}px`, overflow: 'scroll' }}
				>
					<Form.Item name="searchName" wrapperCol={{ span: 6 }}>
						<Input
							allowClear
							suffix={<SearchOutlined />}
							placeholder="请输入系列名称快捷搜索"
							maxLength={16}
						/>
					</Form.Item>

					<div>
						<Divider />
					</div>
					<FormItemProductRadio
						includeMap={includeMap?.includeProductTypeMap}
						formName="productType"
						dataList={treeData}
						title="产品大类"
					/>
					<FormItemProductRadio
						includeMap={includeMap?.includeProductSmallTypeMap}
						formName="productSmallType"
						dataList={productSmallTypeOptions}
						title="产品小类"
					/>
					<FormProductSeries
						formName="productSeriesId"
						dataList={productSeriesOptions}
						title="产品系列"
						searchValue={selectedValue?.searchName}
					/>
				</Form>
			</Modal>
		</>
	)
}

export default ProductSelect
