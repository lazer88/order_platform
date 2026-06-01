import useLocation from '@/hooks/use-location'
import { Button, Modal, Space, Table, TableColumnsType } from '@shared/deps/antd'
import { useContext, useEffect, useRef, useState } from '@shared/deps/react'
import FormRender, { Schema, FormInstance } from '@/components/form-render'
import { useMemoizedFn, useRequest, useSetState } from '@shared/deps/ahooks'
import TitleBar from '@/components/title-bar'
import modules from './const.module.scss'
import { commodityPageForPriceApplication, getCurrentOrgProductLine, getLineValue, getProductLineDeliveryCategoryTree, getSecondClassCommodityCategoryTree, listEffectiveStandardPrice, mallCommoditySearch } from '@/api/finance/price-apply'
import { ModalTypeEnum, lodashToFixed } from './const'
import { deepCopy, } from '@/utils/common'
import OperateModal from './operate-modal'
import OverLine from '@/components/overLine'
import { MinusSquareOutlined, PlusSquareOutlined } from '@ant-design/icons'
import { modalDataType, PAItem } from './interface'

import { MainContext } from '@/components/layouts'
import dayjs from '@shared/deps/dayjs'

type props = {
	setChooseVisible: Function
	chooseVisible: boolean
	productType: string
	setProductType: Function
	rowSelect: PAItem[]
	setRowSelect: Function
	dict: any
	type?: string
	setQuerySelect: Function
	form?: any
	summary: any
	supplier: number
	sceneType?: number
	projectDetailState?: any
	customePageSize?: number
	setCustomePageSize?: Function
	cachesData?: any
}

interface commodityType {
	productLineValue: number
	commodityId: number
	productionCodeId: number
	productionCodeIdList: number[]
	specificationList: specificationListType[]
	disabled?: boolean
}

interface specificationListType {
	commodityId: number,
	displayName: string,
	productionCode: string,
	productionCodeId: number,
	commodityPropertyPairList: {
		value: string
		name: string
	}[]
	propertyList: {
		propertyValue: string
		propertyName: string
	}[]
}

export default (props: props) => {
	const {
		setChooseVisible,
		supplier,
		chooseVisible,
		productType,
		setProductType,
		rowSelect,
		setRowSelect,
		setQuerySelect,
		dict,
		form,
		summary,
		customePageSize,
		setCustomePageSize
	} = props
	const formRef = useRef<FormInstance>(null)
	const { state } = useLocation()
	const { scrollSize } = useContext(MainContext)
	const [allList, setAllList] = useState<{ [key: string]: any }>({})
	const [categoryOptions, setCategoryOptions] = useState()
	const [recordRows, setRecordRows] = useState<any>({})
	const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<commodityType[]>([])
	const [productTypeList, setProductTypeList] = useState([])
	const [tableData, setTableData] = useSetState<{
		data: any[]
		loading: boolean
		total: number
		page: number
		size: number
		param: any
	}>({
		data: [],
		loading: false,
		total: 0,
		page: 1,
		size: 10,
		param: {}
	})
	const onClose = () => setChooseVisible(false)
	const [rowSelectId, setRowSelectId] = useState<React.Key[]>([])
	const rowSelection = {
		selectedRowKeys: selectedRowKey,
		preserveSelectedRowKeys: true,
		onChange: (selectedRowKeys: React.Key[], selectedRows: commodityType[]) => {
			setSelectedRowKey(selectedRowKeys)
			setSelectedRows(selectedRows)
		},
		getCheckboxProps: (record: commodityType) => ({
			disabled: (rowSelectId && rowSelectId.includes(record.commodityId) || (props?.sceneType === 5 && record.disabled)),
			indeterminate: selectedRowKeyOptions?.[record.commodityId]?.indeterminate,
			checked: selectedRowKeyOptions?.[record.commodityId]?.checked
		}),
		onSelect: (record: commodityType, selected: boolean) => {
			setSelectedRowKeyOptions({ ...selectedRowKeyOptions, [record.commodityId]: { indeterminate: false, checked: selected } })
			setSelectedRowExpendKeys({ ...selectedRowExpendKeys, [record.commodityId]: selected ? record.productionCodeIdList ?? [] : [] })
		},
		onSelectAll: (selected: boolean, selectedRows: commodityType[], changeRows: commodityType[]) => {
			const expendKeyList: any = {}
			changeRows?.map((i) => {
				expendKeyList[i.commodityId] = selected ? i.productionCodeIdList ?? [] : []
			})
			setSelectedRowExpendKeys({ ...selectedRowExpendKeys, ...expendKeyList })
		}
	}
	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '', msg: '', warningMsg: '' }
	})

	const pageChangeHandler = useMemoizedFn((page: number, pageSize: number) => {
		if (pageSize !== customePageSize) {
			setCustomePageSize && setCustomePageSize(pageSize)
		}
		getPageCommoditiesForUniversal(tableData.param, page, pageSize)
	})

	const _getDeliveryCategoryTree = useMemoizedFn(async (productType: string) => {
		if (props.sceneType === 5) {
			getSecondClassCommodityCategoryTree(productType).then(({ data }) => {
				setCategoryOptions(data)
			})
		} else {
			await getProductLineDeliveryCategoryTree(productType).then(({ data }) => {
				setCategoryOptions(data)
			})
		}
	})

	const [expandedRows, setExpandedRows] = useState<number[]>([])
	const handleExpandedRowsChange = useMemoizedFn((id: number, num: number) => {
		let list: number[] = deepCopy(expandedRows)
		tableData.data?.forEach((item: any) => {
			if (id === item.commodityId) {
				item.expand = num > 0 ? true : false
			}
		})
		if (num > 0) {
			list.push(id)
		} else {
			list = list.filter((i) => i !== id)
		}
		setTableData({
			data: tableData.data
		})
		setExpandedRows(list)
	})

	const cleanSelectKey = () => {
		setSelectedRowKey([])
		setSelectedRows([])
		setSelectedRowExpendKeys({})
		setSelectedRowKeyOptions({})
	}

	const [selectedRowExpendKeys, setSelectedRowExpendKeys] = useState<Record<number, React.Key[]>>({})
	const [selectedRowKeyOptions, setSelectedRowKeyOptions] = useState<Record<number, { indeterminate: boolean, checked: boolean }>>({})
	const rowSelections = useMemoizedFn((myprops: { commodityId: number, productionCodeId: number, productionCodeIdList: number[] }) => {
		return {
			selectedRowKeys: selectedRowExpendKeys[myprops.commodityId],

			getCheckboxProps: (record: any) => ({
				disabled: (rowSelectId && rowSelectId.includes(record.productionCodeId) || (props?.sceneType === 5 && record.disabled)),
			}),
			onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
				setSelectedRowExpendKeys({ ...selectedRowExpendKeys, [myprops.commodityId]: selectedRowKeys })
				if (myprops.productionCodeIdList.length == selectedRows?.length) {
					setSelectedRowKeyOptions({ ...selectedRowKeyOptions, [myprops.commodityId]: { indeterminate: false, checked: true } })
					setSelectedRowKey([...selectedRowKey, myprops.commodityId])
				} else if (selectedRows?.length == 0) {
					setSelectedRowKeyOptions({ ...selectedRowKeyOptions, [myprops.commodityId]: { indeterminate: false, checked: false } })
					setSelectedRowKey(selectedRowKey.filter((i) => i !== myprops.commodityId))
				} else {
					!selectedRowKey.includes(myprops.commodityId) && setSelectedRowKey([...selectedRowKey, myprops.commodityId])
					setSelectedRowKeyOptions({ ...selectedRowKeyOptions, [myprops.commodityId]: { indeterminate: true, checked: false } })
				}
			},
			hideSelectAll: true
		}
	})
	const expandedRowRender = useMemoizedFn((myprops: commodityType) => {
		const columns: TableColumnsType<specificationListType> = [
			{
				title: '商品规格',
				render: (text, record) => {
					let val = ''
					if (props?.sceneType === 5) {
						record.commodityPropertyPairList?.map((i, index: number) => {
							val += `${i.name} : ${i.value}${record.commodityPropertyPairList[index + 1] ? ',' : ''}`
						})
					} else {
						record.propertyList?.map((i, index: number) => {
							val += `${i.propertyName} : ${i.propertyValue}${record.propertyList[index + 1] ? ',' : ''}`
						})
					}
					return <div >
						<div style={{ display: 'inline-block', width: '150px' }}>
							<OverLine overLine={1}>{record.displayName}</OverLine>
						</div>
						<div style={{ display: 'inline-block', width: '150px' }}>
							<OverLine overLine={1}>{`(${record.productionCode})`}</OverLine>
						</div>
						<div style={{ display: 'inline-block', width: 'calc( 100% - 300px)' }}>
							<OverLine overLine={1}>{val}</OverLine>
						</div>
					</div>
				}
			},
		]
		return <div className={modules.expandedTable}>
			<Table
				rowSelection={rowSelections(myprops)}
				columns={columns}
				rowKey={'productionCodeId'}
				dataSource={myprops?.specificationList ?? []}
				pagination={false} />
		</div>
	})
	const columns = [
		{
			title: <div style={{ marginLeft: '45px' }}>序号</div>,
			ailgn: 'end',
			width: '100px',
			render: (text: string, record: any, index: number) => <div>
				{record.specificationList?.length > 0 ?
					record.expand ? (
						<MinusSquareOutlined style={{ color: '#503FA6' }} onClick={() => handleExpandedRowsChange(record?.commodityId, -1)} />
					) : (
						<PlusSquareOutlined style={{ color: '#503FA6' }} onClick={() => handleExpandedRowsChange(record?.commodityId, 1)} />
					) : <span style={{ width: '14px', display: 'inline-block' }}></span>
				}
				<span style={{ marginLeft: '40px' }}>{index + 1}</span>
			</div>
		},
		{ title: '商品类目', dataIndex: 'categoryPathName', width: '300px', render: (text: string, record: any) => text ? text : '--' },
		{ title: '商品型号', dataIndex: 'commodityModel', width: '150px', render: (text: string) => text ? text : '--' },
		{ title: '商品编码', dataIndex: 'commodityCode', width: '150px', render: (text: string, record: any) => text ? text : '--' },
		{
			title: '是否标品',
			dataIndex: 'attribute',
			width: '100px',
			render: (text: number) => {
				return (
					<span style={{ color: text == 1 ? '#503FA6' : '#F1761C', fontWeight: 'bold' }}>
						{dict.commodity_attribute[text] ?? ''}
					</span>
				)
			}
		}
	]
	// 价格清单商品限制1000
	const getCurtailList = useMemoizedFn((curtailList: any) => {
		return new Promise<void>((resolve) => {
			if (curtailList.length > 1000) {
				setModalData({
					visible: true,
					operateType: ModalTypeEnum.OPERATE_FAIL_TABLE,
					type: 'curtail',
					width: 720,
					failData: {
						type: '操作',
						title: '添加商品',
						msg: '价格清单商品已满，以下商品无法进行添加，',
						table: curtailList.splice(1000)
					}
				})
				setRowSelect(curtailList.splice(0, 1000))
			} else {
				setModalData({ visible: false, operateType: '' })
				setRowSelect(curtailList)
			}
			resolve()
		})
	})
	const [loading, setLoading] = useState(false)
	const questOnChange = useMemoizedFn(async () => {
		setLoading(true)

		const records: any = []
		const standardPriceParam: any = []
		const lists: any = {}

		const selectedRowKeySet = new Set(selectedRowKey.map(String)); // 使用 Set 提高查找性能

		// 预先计算需要处理的 commodityId 和对应的 expandKeys
		const expandKeysMap = new Map<number, any[]>();

		for (const commodityId in selectedRowExpendKeys) {
			if (selectedRowExpendKeys[commodityId]?.length > 0) {
				expandKeysMap.set(Number(commodityId), selectedRowExpendKeys[commodityId]);
			}
		}

		Object.values(allList).forEach(item => {
			// 使用 Set.has() 替代数组.includes() 提高性能
			if (!selectedRowKeySet.has(String(item.key))) return;

			const commodityId = item.commodityId;
			const expandKeys = expandKeysMap.get(commodityId);

			if (expandKeys?.length) {
				// 使用 for-of 替代 map 提高性能
				for (const spec of item.specificationList || []) {
					if (expandKeys.includes(spec.productionCodeId)) {
						standardPriceParam.push({
							list: { ...item, ...spec, key: spec.productionCodeId },
							queries: { commodityId, productionCodeId: spec.productionCodeId },
							production: true
						});
					}
				}
			} else {
				standardPriceParam.push({
					list: item,
					queries: { commodityId, productionCodeId: null },
				});
			}
		})
		await listEffectiveStandardPrice({ // 基准价
			...(state?.type === 'edit' ? { currentOutletsId: summary.applicantId } : {}),
			channelOutletsId: state?.type === 'edit' ? summary.receiverChannelOutletsId : supplier,
			commodityIdAndProductionCodeIdQueries: standardPriceParam?.map((i: any) => {
				return i?.queries
			})
		})
			.then(res => {
				// 使用 Map 替代普通对象提高查找性能
				const priceMap = new Map<number, number>();

				// 创建价格映射
				res.data?.forEach((item: { productionCodeId: number, commodityId: number; price: number }) => {
					const key = item.productionCodeId || item.commodityId;
					priceMap.set(key, item.price);
				});

				// 单次循环处理所有记录
				standardPriceParam.forEach((item: any) => {
					const list = item.list;
					const standardPriceKey = list.productionCodeId || list.commodityId;
					const price = priceMap.get(standardPriceKey);

					const record = {
						...list,
						standardPrice: price ?? undefined,
						applicationUnitPrice: props?.sceneType === 5
							? list.factoryPrice
							: price ? lodashToFixed(price) : undefined,
						selectList: selectedRowExpendKeys[standardPriceKey] ?? [],
						priceType: 'add',
						id: null,
					};

					lists[list.key] = record;
					records.push(record);
				});

				setRecordRows({ records, lists });
			})
			.finally(() => {
				if (
					!rowSelect.length ||
					!productType ||
					(rowSelect.length && allList[selectedRowKey[0]]?.productLineValue == productType)
				) {
					setProductType(allList[selectedRowKey[0]]?.productLineValue)
					setQuerySelect({ showQuery: false, rowList: [], reset: true })
					form?.setFieldsValue(lists)
					getCurtailList(deepCopy(rowSelect).concat(records)).finally(() => {
						return setChooseVisible(false)
					})
				} else {
					setModalData({ visible: true, operateType: ModalTypeEnum.SELECT })
				}

				setLoading(false)
			})
		return new Promise(reslove => {
			reslove('')
		})
	})
	const { runAsync } = useRequest(questOnChange, {
		debounceWait: 300,
		manual: true
	})
	const Footer = useMemoizedFn(() => (
		<div
			style={{
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center'
			}}
		>
			<span>已选择{selectedRowKey.length}项</span>
			<Space size={16}>
				<Button type="primary" ghost onClick={() => onClose()}>
					取消
				</Button>
				<Button
					type="primary"
					disabled={selectedRowKey.length ? false : true}
					loading={loading}
					onClick={() => {
						setLoading(true)
						runAsync()
					}}
				>
					确定
				</Button>
			</Space>
		</div>
	))
	const AddProduct = useMemoizedFn(async () => {
		setModalData({ loading: true })
		await form?.setFieldsValue(recordRows.lists)
		setRowSelect(recordRows.records)
		setQuerySelect({ showQuery: false, rowList: [], reset: true })
		setProductType(selectedRows[0]?.productLineValue)
		setChooseVisible(false)
		setModalData({ visible: false, operateType: '', loading: false })
	})
	const getTitleBarOne = () => (
		<TitleBar style={{ margin: '0' }} label={<span style={{ fontWeight: 'bold' }}>选择商品线</span>} />
	)
	const getTitleBarTwo = () => (
		<TitleBar style={{ margin: '0' }} label={<span style={{ fontWeight: 'bold' }}>选择商品</span>} />
	)
	const FormFooter = useMemoizedFn(() => (
		<div style={{ width: '100%' }}>
			<Space
				size={16}
				style={{
					display: 'flex',
					justifyContent: 'end',
					alignItems: 'center'
				}}
			>
				<Button
					type="primary"
					ghost
					onClick={() => {
						formRef.current?.setValues({
							categoryIdList: undefined,
							commodityModelFuzzy: undefined,
							commodityCodeFuzzy: undefined
						})
						getPageCommoditiesForUniversal(formRef.current?.getValues(), 1, customePageSize ?? 10)
						cleanSelectKey()
					}}
				>
					重置
				</Button>
				<Button
					type="primary"
					onClick={() => {
						getPageCommoditiesForUniversal(formRef.current?.getValues(), 1, 10)
						cleanSelectKey()
					}}
				>
					查询
				</Button>
			</Space>
		</div>
	))
	const FormTable = useMemoizedFn(() => (
		<div style={{ width: '100%' }}>
			<Table
				columns={columns}
				dataSource={tableData.data}
				loading={tableData.loading}
				rowKey="commodityId"
				rowSelection={rowSelection}
				className={modules.Table}
				expandable={{
					expandedRowKeys: expandedRows,
					expandedRowRender,
					showExpandColumn: false
				}}
				scroll={{ y: (scrollSize?.height ?? 0) - 448 }}
				pagination={{
					disabled: tableData.loading,
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: tableData.size,
					current: tableData.page,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					// onShowSizeChange: sizeChangeHandle,
					onChange: pageChangeHandler
				}}
			></Table>
		</div>
	))
	const formList: Schema = {
		type: 'object',
		column: 4,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			title_one: {
				type: 'string',
				cellSpan: 4,
				widget: 'getTitleBarOne'
			},
			productLineValue: {
				type: 'string',
				title: '产品线',
				widget: 'select',
				placeholder: '请选择产品线',
				props: {
					disabled: state?.type === 'edit',
					options: productTypeList
				}
			},
			title_two: {
				type: 'string',
				cellSpan: 4,
				hidden: '{{!formData.productLineValue}}',
				widget: 'getTitleBarTwo'
			},
			categoryIdList: {
				type: 'array',
				title: '商品类目',
				placeholder: '请选择商品类目',
				widget: 'cascader',
				cellSpan: 2,
				hidden: '{{!formData.productLineValue}}',
				labelWidth: '80px',
				props: {
					style: {
						width: '475px'
					},
					allowClear: true,
					multiple: true,
					fieldNames: {
						label: 'name',
						value: 'id',
						children: 'children'
					},
					options: categoryOptions,
					showSearch: {
						limit: 100
					},
					showCheckedStrategy: 'SHOW_CHILD',
					maxTagCount: 1
				}
			},
			commodityModelFuzzy: {
				type: 'string',
				title: '商品型号',
				hidden: '{{!formData.productLineValue}}',
				widget: 'input',
				placeholder: '请输入商品型号',
				props: {
					maxLength: 100
				}
			},
			commodityCodeFuzzy: {
				type: 'string',
				title: '商品编码',
				hidden: '{{!formData.productLineValue}}',
				widget: 'input',
				placeholder: '请输入商品编码',
				props: {
					maxLength: 100
				}
			},
			Footer: {
				cellSpan: 4,
				type: 'string',
				hidden: '{{!formData.productLineValue}}',
				widget: 'FormFooter'
			},
			FormTable: {
				type: 'string',
				cellSpan: 4,
				hidden: '{{!formData.productLineValue}}',
				widget: 'FormTable'
			}
		}
	}
	const watch = {
		productLineValue: (value: number) => {
            setSelectedRowKey([])
            cleanSelectKey()
			setAllList({})
			formRef.current?.setValues({
				categoryIdList: undefined,
				commodityModelFuzzy: '',
				commodityCodeFuzzy: ''
			})
			getPageCommoditiesForUniversal({ productLineValue: value }, 1, customePageSize ?? 10)
			_getDeliveryCategoryTree(value.toString())
		}
	}
	const getCommoditySearch = useMemoizedFn((data: any, params: any, page: number, size: number) => {
		const list: any = {}
		const datalist = data.records.map((i: any, index: number) => {
			const record = {
				...i,
				key: i.commodityId,
				standardPrice: i.price,
				applicationUnitPrice: lodashToFixed(i.price),
				// 生产用编码ID集合
				productionCodeIdList: i.applicationDimension === 1 ? i.specificationList?.map((e: { productionCodeId: number }) => e.productionCodeId) : [],
				specificationList: i.applicationDimension === 1 ? i.specificationList : null,
			}
			list[i.commodityId] = record
			return record
		})
		setTableData({
			loading: false,
			data: datalist,
			total: data.total,
			page: page,
			size: size,
			param: params,
		})
		setAllList({
			...allList,
			...list
		})
	})
	const getPageCommoditiesForUniversal = useMemoizedFn((val: any, page: number, size: number) => {
		setTableData({ loading: true })
		const getCategoryIdList = val.categoryIdList?.map((i: number[] | number) => Array.isArray(i) ? i?.[i.length - 1] : i)
		if (props.sceneType === 5) {
			const params = {
				...val,
				...(state?.type === 'edit' ? { currentOutletsId: summary.applicantId } : {}),
				page: page,
				size: size,
				businessClassification: 2,
				projectId: props?.projectDetailState.projectSetId,
				channelOutletsId: ['add', 'import'].includes(state?.type) ? state?.receiverOutletsId : summary.receiverChannelOutletsId, // 账号渠道 / 申请方渠道ID
				categoryIdList: getCategoryIdList,
				modelAllLike: val.commodityModelFuzzy,
				codeAllLike: val.commodityCodeFuzzy,
				regionCode: props?.cachesData?.formRefValue_c?.takeDeliveryAddress?.[0] ?? null,
				// type: -1,
			}
			delete val.commodityModelFuzzy
			delete val.commodityCodeFuzzy
			commodityPageForPriceApplication(params).then((res) => {
				getCommoditySearch(res.data, params, page, size)
			}).finally(() => setTableData({ loading: false }))
		} else {
			const params = {
				...val,
				...(state?.type === 'edit' ? { businessId: state?.id } : {}),
				page: page,
				size: size,
				businessClassification: 1,
				type: -1,
				categoryIdList: getCategoryIdList,
			}
			mallCommoditySearch(params)
				.then(async (res: any) => {
					getCommoditySearch(res.data, params, page, size)
				}).finally(() => setTableData({ loading: false }))
		}
	})
	const getLineValueToDict = useMemoizedFn((data: any, type: string) => {
		const list = dict.map?.commodity_product_line_value.filter((i: { value: string }) =>
			type === 'default' ? data.includes(Number(i.value)) : data.productLineValueList.includes(Number(i.value))
		)
		setProductTypeList(list)
	})

	const init = useMemoizedFn(() => {
		if (!chooseVisible) {
			rowSelection.onChange([], [])
			formRef.current?.resetFields(['categoryIdList', 'commodityModelFuzzy', 'commodityCodeFuzzy'])
			setSelectedRowExpendKeys({})
			setSelectedRowKeyOptions({})
			setExpandedRows([])
		} else {
			if (props.sceneType === 5) {
				getCurrentOrgProductLine({}).then(res => {
					getLineValueToDict(res.data, 'classII')
				})
			} else {
				getLineValue().then(res => {
					getLineValueToDict(res.data, 'default')
				})
			}
			formRef.current?.setValues({
				productLineValue: productType ? productType.toString() : undefined
			})
			const idList = new Set<number>([])
			rowSelect?.map(i => {
				// 去除订单商品
				if (!i.orderInfoId && !i.orderId) {
					idList.add(Number(i.productionCodeId ?? 0))
					idList.add(i.commodityId)
				}
			})
			setRowSelectId(Array.from(idList))
			if (productType) {
				_getDeliveryCategoryTree(productType)
				getPageCommoditiesForUniversal({ productLineValue: productType }, 1, customePageSize ?? 10)
			}
		}
	})

	useEffect(init, [chooseVisible])

	return (
		<>
			<Modal
				title="选择商品"
				open={chooseVisible}
				width={'calc(100vw - 240px)'}
				style={{ top: 60 }}
				onCancel={() => onClose()}
				footer={<Footer />}>
				<div>
					<FormRender
						className={modules.content}
						style={{ width: '100%' }}
						ref={formRef}
						colon={false}
						schema={formList}
						watch={watch}
						widgets={{ getTitleBarOne, getTitleBarTwo, FormFooter, FormTable }}
					/>
				</div>
			</Modal>
			<OperateModal
				{...modalData}
				AddProduct={AddProduct}
				onClose={() => setModalData({ visible: false, operateType: '',num: undefined })}
			/>
		</>
	)
}
