import TableRender, { TableRefProps, TableRest } from '@/components/table-render'
import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { Columns, tabColumns } from './config'
import { useMemoizedFn, useSetState, useUpdateEffect } from '@shared/deps/ahooks'
import { Button, Form, PaginationProps, Table, Tabs } from '@shared/deps/antd'
import FormRender, { FormInstance } from '@/components/form-render'
import { deepCopy, getBtnJurisdiction } from '@/utils'
import styles from './index.module.scss'
import ScrollBar from '@/components/scroll-bar'
import Icon from '@ant-design/icons'
import { getOrderInfoWpPageData } from '@/api/home'
import CustomerAdd from '@/components/customer-add'
import MyModal, { ModalState } from '@/views/order-center/order/components/my-modal'
import { submitOrder } from '@/api/order'
import { useNavigate } from 'react-router-dom'
import { Specification } from '@/views/detail/header'
import { FilterByName } from '@/utils/common'
const iconCustom = () => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path
			fillRule="evenodd"
			clipRule="evenodd"
			d="M2 2.66456V13.3836V13.449C2 14.0377 2.41318 14.4919 2.92753 14.7522C3.23468 14.9273 3.5873 15.0137 3.94507 14.9982H12.3205C12.5314 15.0081 12.7422 14.9766 12.9408 14.9055C13.1394 14.8345 13.322 14.7253 13.478 14.5841C13.634 14.443 13.7604 14.2728 13.8499 14.0831C13.9395 13.8935 13.9905 13.6882 14 13.479V13.4165V5.03476V4.99978C13.9976 4.77904 13.946 4.56155 13.8491 4.36286C13.7521 4.16416 13.6121 3.98915 13.439 3.85034L10.8813 1.51237C10.8679 1.49872 10.8542 1.4853 10.8403 1.47212C10.6952 1.32933 10.5243 1.2147 10.3364 1.1343C10.1358 1.04846 9.91982 1.00338 9.70133 1.00172H9.68948L9.67771 1.00155H3.73985C3.70512 1.00006 3.67045 0.999647 3.63589 1.0003C3.43962 0.996528 3.24419 1.02847 3.05931 1.09467C2.86075 1.16577 2.67826 1.27499 2.52228 1.41608C2.3663 1.55718 2.23989 1.72739 2.15027 1.91698C2.06066 2.10656 2.00959 2.31181 2 2.52098V2.58224V2.66456ZM12.9734 13.9829C13.1038 13.8573 13.1954 13.699 13.2395 13.5265C13.2042 13.7053 13.1145 13.8702 12.9809 13.9981C12.8342 14.1385 12.6443 14.2249 12.4428 14.2444C12.6417 14.2143 12.8274 14.1235 12.9734 13.9829ZM3.11087 2.00544C3.23243 1.88909 3.38356 1.80978 3.5464 1.77483C3.38655 1.81702 3.23881 1.89928 3.11817 2.01542C2.99414 2.13483 2.90524 2.28381 2.85872 2.4464C2.89789 2.27947 2.9849 2.12601 3.11087 2.00544ZM3.80861 14.2363C3.39782 14.1715 2.91798 13.8575 2.8457 13.4925C2.94992 13.853 3.39095 14.1574 3.80861 14.2363ZM3.78128 1.90715C3.57655 1.91045 3.38074 1.99095 3.23352 2.13235C3.0863 2.27375 2.99867 2.46548 2.9884 2.66868V13.3342C2.9884 13.7178 3.57415 14.0924 4.0116 14.0924H12.3099C12.5146 14.0887 12.7103 14.008 12.8575 13.8665C13.0046 13.725 13.0923 13.5333 13.1027 13.33V5.03394C13.0956 4.93852 13.0663 4.84606 13.0169 4.76389C12.9676 4.68172 12.8997 4.6121 12.8186 4.56056L10.2709 2.17966C10.1057 2.03011 9.89843 1.93444 9.67689 1.90551L3.78128 1.90715ZM7.97438 11.4994C7.98291 11.4998 7.99148 11.5 8.00006 11.5C8.0086 11.5 8.01712 11.4998 8.02563 11.4994C8.03393 11.4998 8.04226 11.5 8.0506 11.5C8.12273 11.5001 8.19417 11.4859 8.2608 11.4582C8.32743 11.4306 8.38794 11.39 8.43884 11.3389L10.3501 9.42789C10.4484 9.3237 10.5021 9.18529 10.5 9.04208C10.4979 8.89887 10.44 8.76214 10.3386 8.66093C10.2373 8.55972 10.1004 8.50201 9.95722 8.50005C9.81399 8.4981 9.67564 8.55206 9.57157 8.65047L8.50006 9.72187V4.95839C8.50006 4.83682 8.44738 4.72022 8.35361 4.63426C8.25985 4.5483 8.13267 4.5 8.00006 4.5C7.86745 4.5 7.74028 4.5483 7.64651 4.63426C7.55274 4.72022 7.50006 4.83682 7.50006 4.95839V9.7204L6.42324 8.64407C6.31842 8.54844 6.18077 8.49689 6.03892 8.50015C5.89706 8.5034 5.76192 8.5612 5.66159 8.66154C5.56126 8.76188 5.50346 8.89703 5.50021 9.03889C5.49695 9.18075 5.5485 9.31841 5.64413 9.42324L7.55832 11.3386C7.60952 11.3898 7.67033 11.4305 7.73726 11.4582C7.8042 11.4859 7.87594 11.5001 7.94838 11.5C7.95707 11.5 7.96573 11.4998 7.97438 11.4994Z"
			fill="white"
		/>
	</svg>
)
type TPageOption = {
	loading: boolean
	search: { orderType: string }
	tableData: Columns[]
	page: number
	size: number
	total: number
}
type TCusOpen = {
	open: boolean
	commodityCus: {
		code: string
		commodityId: number
		commodityModel: string
		commodityCode: string
		customizedFileList?: any
		customizedList?: any
		userCustomizationFlag?: boolean
		userCustomizationContent?: string
	}
}
export default function index({ params }: { params: object }) {
	console.log(params)
	const formRef = useRef<FormInstance>(null)
	const [form] = Form.useForm()
	const navigate = useNavigate()
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<Partial<Columns>[]>([])
	const [customizeList, setCustomizeList] = useState<{ code: string }[]>([])
	const [displayNameList, setDisplayNameList] = useState<
		{
			code: string
			displayNameObj: {
				displayName: string
				productionCode: string
				productionCodeId: number
				commoditySpecifications: string
			}
		}[]
	>([])
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '订单提交失败',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	}) // 提交错误后的提示弹窗
	const [loading, setLoading] = useState(false)
	const [cusOpen, setCusOpen] = useSetState<TCusOpen>({
		open: false,
		commodityCus: {
			commodityId: 0,
			code: '',
			commodityModel: 'string',
			commodityCode: 'string'
		}
	})
	const [pageOption, setPageOption] = useSetState<TPageOption>({
		loading: false,
		search: {
			orderType: '1'
		},
		tableData: [],
		page: 1,
		size: 10,
		total: 0
	})

	useUpdateEffect(() => {
		if (params) {
			setSelectedRowKeys([])
			setSelectedRows([])
			setPageOption({ search: { ...params, orderType: pageOption.search.orderType }, page: 1, loading: true })
		}
	}, [params])
	useEffect(() => {
		console.log('去请求', pageOption)
		getOrderList()
	}, [pageOption.search, pageOption.page, pageOption.size])
	const getOrderList = useMemoizedFn(async () => {
		try {
			setPageOption({ loading: true })
			let res = await getOrderInfoWpPageData({
				...pageOption.search,
				orderTypeReq: pageOption.search.orderType,
				pageNum: pageOption.page,
				pageSize: pageOption.size
			})
			setPageOption({
				loading: false,
				tableData: res.data.records?.map(
					(
						v: {
							displayNameObj: {
								displayName: string
								productionCode: string
								productionCodeId: number
								commoditySpecifications: string
							}
							productSpecificationList: {
								code: string
								productionCodeId: number
								id: number
								displayName: string
								productionCode: string
								propertyList: []
							}[]
							code: string
							customize: { code: string }
						},
						key: number
					) => {
						let obj = customizeList?.find(val => val.code == v.code)
						let displayObj = displayNameList?.find(val => val.code == v.code)
						if (obj) {
							v.customize = obj
						}
						if (displayObj) {
							v.displayNameObj = displayObj.displayNameObj
							form.setFieldValue([key, 'displayName'], displayObj.displayNameObj?.productionCodeId)
						} else if (v?.productSpecificationList?.[0]) {
							v.displayNameObj = {
								displayName: v?.productSpecificationList?.[0]?.displayName,
								productionCode: v?.productSpecificationList?.[0]?.code,
								productionCodeId: v?.productSpecificationList?.[0]?.id,
								commoditySpecifications: v?.productSpecificationList?.[0]?.propertyList
									? JSON.stringify(
											v?.productSpecificationList?.[0]?.propertyList?.map(
												(v: { propertyName: any; propertyValue: any }) => ({
													...v,
													name: v.propertyName,
													value: v.propertyValue
												})
											)
									  )
									: ''
							}
							form.setFieldValue(
								[key, 'displayName'],
								v?.productSpecificationList?.[0]?.id ||
									v?.productSpecificationList?.[0]?.productionCodeId
							)
						}
						return v
					}
				),
				total: res.data.total
			})
			console.log(res)
		} catch (error) {
			setPageOption({
				loading: false
			})
			console.log('customizeList', customizeList)
		}
	})
	const items = useMemo(() => {
		return [
			{
				label: `零售订单`,
				key: '1',
				permission: getBtnJurisdiction('/home/wp-order/standard-order')
			},
			{
				label: `工程订单`,
				key: '2',
				permission: getBtnJurisdiction('/home/wp-order/no-standard-order')
			}
		]
	}, [])
	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
		console.log(current, size)
		if (pageOption.size !== size) {
			current = 1
		}
		// 分页切换时，保存当前的定制要求,和商品规格
		let data = await form.validateFields()
		let list = pageOption.tableData
			.filter(v => {
				return v.customize
			})
			?.map(v => ({ ...v.customize, commodityId: v.commodityId }))
		let copyList = deepCopy(customizeList)
		list.map(item => {
			let key = copyList.findIndex((v: { code: string | undefined }) => v.code == item.code)
			if (key > -1) {
				copyList[key] = item
			} else {
				copyList.push(item)
			}
		})
		let copyArr = deepCopy(displayNameList)
		let arr: {
			code?: string
			displayNameObj?: {
				displayName?: string
				productionCode?: string
				productionCodeId?: number
				commoditySpecifications?: string
			}
		}[] = []
		for (let key in data) {
			if (data[key].displayName) {
				arr.push({
					code: pageOption.tableData[Number(key)].code,
					displayNameObj: pageOption.tableData[Number(key)].displayNameObj
				})
			}
		}
		arr.map(item => {
			let key = copyArr.findIndex((v: { code: string | undefined }) => v.code == item.code)
			if (key > -1) {
				copyArr[key] = item
			} else {
				copyArr.push(item)
			}
		})
		console.log('copyArr', copyArr)
		setCustomizeList(copyList)
		setDisplayNameList(copyArr)
		form.resetFields()
		setPageOption({
			loading: true,
			size,
			page: current
		})
	}
	const customizeFn = useMemoizedFn(record => {
		console.log(record)
		setCusOpen({
			open: true,
			commodityCus: {
				...record,
				...record?.customize,
				commodityId: record?.commodityId,
				// commodityId: 1656,
				commodityModel: record?.skuModel,
				commodityCode: record?.skuCode,
				customizedFileList: record?.customize?.fileList ?? [],
				customizedList: record?.customize?.tableContent
			}
		})
	})
	const displayNameFn = useMemoizedFn((record: Partial<Columns>) => {
		console.log(record)
		let data: Columns[] = deepCopy(pageOption.tableData)
		let { displayNameObj } = record
		data.map(val => {
			if (val.code == record?.code) {
				val.displayNameObj = { ...displayNameObj }
			}
		})
		//规格选择变化后，也要更新selectRow的值
		let Items: Partial<Columns>[] = deepCopy(selectedRows)
		Items?.map(val => {
			if (val.code == record.code) {
				val.displayNameObj = { ...displayNameObj }
			}
		})
		setSelectedRows(Items)
		setPageOption({
			tableData: data
		})
	})
	const submit = useMemoizedFn(async () => {
		let data = await form.validateFields()
		// 判断勾选的商品是否有标准和非标的混合，
		console.log(data, selectedRows, pageOption)
		let orderType = pageOption.search.orderType
		if (orderType === '2') {
			let standardList = selectedRows?.filter(val => val.attribute == 1 && !val.customize?.fileList?.length)
			let noStandardList = selectedRows?.filter(
				val => (val.attribute == 1 && val.customize?.fileList?.length) || val.attribute == 2
			)
			console.log(standardList)

			if (standardList?.length && standardList?.length !== selectedRows?.length) {
				setModal_obj({
					title: '操作失败',
					open: true,
					closeButtonProps: { show: false },
					onOk: () => {
						setModal_obj({ open: false })
					},
					contTxt: {
						title: '提交失败',
						txt: `定制要求为空的标准机，不能与非标机一起下单，请修改`,
						warn: '无法操作，请进行检查！'
					}
				})
				return
			} else if (standardList?.length && standardList?.length == selectedRows?.length) {
				orderType = '1'
			}
		}
		let pa = {
			orderSource: 2,
			orderType,
			placeOrderType: 1,
			wpOrderType: pageOption.search.orderType,
			commodityList: selectedRows?.map(o => {
				return {
					orderInfoWpDTO: o,
					actualPaymentPrice: '',
					commodityAttribute: o.attribute,
					commodityCode: o.skuCode,
					commodityId: o.commodityId,
					commodityModel: o.skuModel,
					commodityPrice: '',
					commodityPriceType: null,
					commodityTotalQty: o.headPerformNum,
					deliveryPeriod: null,
					isCustomize: orderType === '1' ? false : o.customize ? true : false,
					productLine: o.productLine,
					customized: o.customize
						? {
								isUserCustomization: o.customize?.userCustomizationFlag == 1,
								userCustomizationContent: o.customize?.userCustomizationContent
						  }
						: null,
					customizedFileList: o.customize
						? o.customize?.fileList?.map((v: any) => ({ ...v, fileName: v.name, fileUrl: v.src }))
						: null,
					customizedItemList: o.customize
						? o.customize?.tableContent?.map((v: any) => ({
								commodityNonstandardPointItemId: v?.nonstandardPointItemId,
								deliveryPeriod: v?.deliveryPeriod,
								detail: v?.detail,
								instruction: v?.instruction,
								name: v?.name
						  }))
						: null,
					displayName: o?.displayNameObj?.displayName,
					productionCode: o?.displayNameObj?.productionCode,
					productionCodeId: o?.displayNameObj?.productionCodeId,
					commoditySpecifications: o?.displayNameObj?.commoditySpecifications,
					saleOrderCode: o?.saleOrderCode,
					saleOrderLineCode: o?.code,
					merchantCode: o?.merchantCode,
					projectCode: o?.projectCode
				}
			})
		}
		try {
			setLoading(true)
			let res = await submitOrder(pa)
			setLoading(false)
			if (res.data.flag === null) {
				navigate('/order-center/order/create', {
					state: {
						key: res.data.orderSettleKey,
						placeOrderType: 1,
						orderType: orderType,
						orderSource: 2,
						supplierName: res.data.supplierName,
						supplier: res.data.supplier,
						consignee: res.data.consignee,
						supplierOutletsId: res.data.supplierOutletsId
					}
				})
			} else if (res.data.orderSettleResultDetailVOList?.length) {
				setModal_obj({
					open: true,
					title: '下单失败',
					closeButtonProps: { show: false },
					onOk: () => {
						setModal_obj({ open: false })
					},
					contTxt: {
						title: '提交失败',
						txt: `以下商品无法下单，请联系系统管理员处理`,
						warn: '无法操作，请进行检查！',
						list: res.data.orderSettleResultDetailVOList,
						columns: [
							{ title: '商品型号', dataIndex: 'commodityModel', width: 150 },
							{ title: '失败原因', dataIndex: 'failReason', width: 150 }
						]
					}
				})
			} else {
				setModal_obj({
					open: true,
					title: '下单失败',
					closeButtonProps: { show: false },
					onOk: () => {
						setModal_obj({ open: false })
					},
					contTxt: {
						title: '提交失败',
						txt: res.data.msg,
						warn: '无法操作，请进行检查！'
					}
				})
			}
		} catch (error) {
			setLoading(false)
		}
	})
	return (
		<div>
			{/* <FormRender ref={formRef} schema={schemaSearch()} onMount={formMount} widgets={{ searchBtnPage }} /> */}
			<div style={{ borderTop: '1px solid #f0f0f0', marginBottom: '16px' }}></div>
			<ScrollBar style={{ height: 'calc(var(--home-height) - 315px)' }}>
				<div className={styles['wp-order']}>
					<div className={styles.tips}>
						<div>商品类型：当前仅支持标准商品和非标商品，月计划商品、二类订单商品暂不支持</div>
						<div>
							下单方式：仅支持同一个商家的订单下单，且零售和工程不能混合下单，已下单的商家订单不可重复下单。
						</div>
					</div>
					<Tabs
						activeKey={pageOption.search.orderType}
						onChange={e => {
							console.log(e)
							setPageOption({
								search: {
									...pageOption.search,
									orderType: e
								},
								page: 1
							})
							setSelectedRowKeys([])
							setSelectedRows([])
						}}
						items={items}
					/>
					<Form form={form}>
						<Table
							className="product-table"
							columns={tabColumns(pageOption.search.orderType ?? '', customizeFn, displayNameFn)}
							dataSource={pageOption.tableData}
							// tableId={pageOption.search.orderType}
							rowSelection={{
								selectedRowKeys,
								// getCheckboxProps: record => ({
								// 	disabled: Boolean(
								// 		record?.skuModelAbnormalReasonRetail || record?.skuModelAbnormalReasonProject
								// 	)
								// }),
								onSelectAll: (selected: Boolean, rows, changeRows) => {
									// console.log('全选变化', selected, selectedRows, changeRows)
									let keys: React.Key[] = deepCopy(selectedRowKeys)
									let Items: Partial<Columns>[] = deepCopy(selectedRows)
									if (selected) {
										let ids: string[] = []
										changeRows.map(v => {
											ids.push(v.code!)
										})
										Items.push(...changeRows)
										keys.push(...ids)
									} else {
										let ids: string[] = []
										changeRows.map(v => ids.push(v.code!))

										ids.map(v => {
											let i = keys.findIndex(val => val === v)
											let i2 = Items.findIndex((val: any) => val.code === v)
											if (i > -1) {
												keys.splice(i, 1)
											}
											if (i2 > -1) {
												Items.splice(i2, 1)
											}
										})
									}
									Items = FilterByName(Items, 'code')
									setSelectedRowKeys(keys)
									setSelectedRows(Items)
								},
								onSelect: (record, selected, rows) => {
									console.log(record, selected, rows)
									let keys: React.Key[] = deepCopy(selectedRowKeys)
									let Items: Partial<Columns>[] = deepCopy(selectedRows)
									if (selected) {
										keys.push(record.code!)
										Items.push(record)
									} else {
										let key = keys.findIndex(v => v == record.code)
										keys.splice(key, 1)
										Items.splice(key, 1)
									}
									Items = FilterByName(Items, 'code')
									console.log(Items, keys)

									setSelectedRowKeys(keys)
									setSelectedRows(Items)
								}
							}}
							scroll={{ x: 1600 }}
							loading={pageOption.loading}
							pagination={{
								showQuickJumper: true,
								showSizeChanger: true,
								pageSize: pageOption.size,
								current: pageOption.page,
								total: pageOption.total,
								showTotal: () => `共 ${pageOption.total} 条记录`,
								pageSizeOptions: [10, 20, 30, 50, 100],
								onChange: onPaginationChange
							}}
							rowKey={record => record.code!}
						/>
					</Form>
				</div>
			</ScrollBar>
			<div
				style={{
					height: 64,
					opacity: 1,
					background: '#fff',
					zIndex: 99,
					display: 'flex',
					justifyContent: 'flex-end',
					alignItems: 'center',
					paddingRight: 16
				}}
			>
				<div style={{ color: '#666' }}>
					已选择
					<span style={{ color: '#503FA6', fontWeight: 600 }}> {selectedRowKeys.length} </span>项 共
					<span style={{ color: '#503FA6', fontWeight: 600 }}>
						{selectedRows.reduce((sum, item) => {
							return sum + (item?.headPerformNum ?? 0)
						}, 0)}
					</span>
					件
				</div>
				<Button
					type="primary"
					style={{
						marginLeft: 64,
						width: 120,
						height: 28,
						fontSize: 12,
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'center',
						backgroundColor: selectedRowKeys.length == 0 ? '#bcbcbc' : '',
						color:
							selectedRowKeys.length == 0 ? '#fff' : 'linear-gradient(101deg,#6c5acb 77%, #0c2fab 100%)'
					}}
					// disabled={selectedRowKeys.length == 0}
					onClick={submit}
					loading={loading}
				>
					<Icon component={iconCustom} />
					下单
				</Button>
			</div>
			<CustomerAdd
				type="edit"
				unUsePost={true}
				open={cusOpen.open}
				{...cusOpen.commodityCus}
				customizedList={cusOpen?.commodityCus?.customizedList || []}
				onClose={async (cusDatas?: any) => {
					console.log('保存当前定制信息', cusDatas)
					if (!cusDatas?.fileList) {
						return setCusOpen({ open: false })
					}
					let data: Columns[] = deepCopy(pageOption.tableData)
					data.map(val => {
						if (val.code == cusOpen.commodityCus?.code) {
							val.customize = cusDatas
						}
					})
					console.log(data)
					setPageOption({
						tableData: data
					})
					//更新selectRow的定制信息
					let Items: Partial<Columns>[] = deepCopy(selectedRows)
					Items?.map(val => {
						if (val.code == cusOpen.commodityCus?.code) {
							val.customize = cusDatas
						}
					})
					setSelectedRows(Items)
					setCusOpen({ open: false })
				}}
			></CustomerAdd>
			<MyModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={660}
				{...modal_obj}
			></MyModal>
		</div>
	)
}
