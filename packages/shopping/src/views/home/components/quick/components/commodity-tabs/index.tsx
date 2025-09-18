import React, { FC, useContext, useMemo, useState } from '@shared/deps/react'
import { QuickContext } from '../..'
import {
	Button,
	Divider,
	Form,
	Image,
	InputNumber,
	Modal,
	Popover,
	Select,
	Space,
	Table,
	Tabs,
	Typography
} from '@shared/deps/antd'
import { PriceName, columns } from './config'
import { IFCP, Price, TabsItemProps, TABS_KEY, Columns } from './interface'
import { toPrice } from '@/utils/common'
import Template from '@/components/template'
import { DeleteOutlined, DeleteTwoTone } from '@ant-design/icons'
import style from './style.module.scss'
import commodityImageSrc from '@/assets/images/no-src.svg'
import { cx } from '@shared/deps'
import { dict } from '../commodity-import/config'
import { NAME_KEY_ENUM } from '../../config'
import { SELECTED_ROW_KEYS_TYPE } from '../../interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { LinkPrecise } from '@/router'
import _ from '@shared/deps/lodash'

const Index: React.FC = () => {
	const quickContext = useContext(QuickContext)
	const {
		form,
		STANDARD_LIST,
		STANDARD_SELECTED_ROW_KEYS,
		NON_STANDARD_LIST,
		NON_STANDARD_SELECTED_ROW_KEYS,
		SECOND_LIST,
		SECOND_SELECTED_ROW_KEYS,
		setQuickContext
	} = quickContext

	const [deleteComfirm, setDeleteComfirm] = useSetState<{ open: boolean; callback?: () => void }>({
		open: false,
		callback: void 0
	})

	const Operate: React.FC<Partial<IFCP>> = props => {
		const { index = -1, elementStatus } = props
		const TABS_NAME = useMemo(() => elementStatus && NAME_KEY_ENUM[elementStatus], [elementStatus])

		const onDelete = () => {
			if (TABS_NAME) {
				const list = quickContext[`${TABS_NAME}_LIST`]
				const selectedRowKeys = quickContext[`${TABS_NAME}_SELECTED_ROW_KEYS`]?.filter(
					_key => props.commodityRowKey !== _key
				)
				list?.splice(index, 1)
				setDeleteComfirm({ open: false, callback: void 0 })
				setQuickContext?.({
					[`${TABS_NAME}_LIST`]: list,
					[`${TABS_NAME}_SELECTED_ROW_KEYS`]: selectedRowKeys
				})
			}
		}
		return (
			<Typography.Text
				type="danger"
				style={{ cursor: 'pointer' }}
				onClick={() => setDeleteComfirm({ open: true, callback: onDelete })}
			>
				删除
			</Typography.Text>
		)
	}

	const Commodity: React.FC<Partial<IFCP>> = props => {
		const {
			elementStatus,
			index = -1,
			commodityId,
			commodityModel,
			commodityCode,
			specificationList,
			attribute
		} = props

		const TABS_NAME = useMemo(() => elementStatus && NAME_KEY_ENUM[elementStatus], [elementStatus])
		const attributed = useMemo(() => attribute && NAME_KEY_ENUM[attribute as any as TABS_KEY], [attribute])
		// 规格
		const specOptions = useMemo(() => {
			return specificationList?.map(item => {
				const { displayName, productionCodeId, propertyList } = item
				const content = (
					<div style={{ maxWidth: 480 }}>
						<Typography.Text>{displayName}</Typography.Text>
						<Divider style={{ margin: '8px 0' }} />
						<Typography.Text type="secondary">
							{propertyList?.map(item => `${item.propertyName}: ${item.propertyValue}`).join('; ')}
						</Typography.Text>
					</div>
				)
				return {
					label: (
						<Popover content={content} placement="right">
							<div>
								<Typography.Text ellipsis>{displayName}</Typography.Text>
							</div>
						</Popover>
					),
					value: productionCodeId,
					name: displayName
				}
			})
		}, [specificationList])

		// 修改规格
		const onSpeciChange = useMemoizedFn((value: number) => {
			if (TABS_NAME) {
				const quickContextClone = _.cloneDeep(quickContext)
				let list = quickContextClone[`${TABS_NAME}_LIST`]
				let selectedRowKeys = quickContextClone[`${TABS_NAME}_SELECTED_ROW_KEYS`]
				const item = list?.[index]
				if (item) {
					const { price, priceList } =
						item.specificationList?.find(item => item.productionCodeId === value) ?? {}
					if (priceList?.length) {
						// 默认选择第一个价格
						const [first = {}] = priceList
						const { price, type, priceRelationId } = first
						item.price = price
						item.priceType = type
						item.priceId = priceRelationId
					} else {
						item.price = price
					}
					item.productionCodeId = value
				}
				// 规格重复合并
				const { commodityRowKey, num } =
					list?.find(
						item =>
							props.commodityRowKey !== item.commodityRowKey &&
							commodityId === item.commodityId &&
							item.productionCodeId === value
					) ?? {}
				if (commodityRowKey) {
					form?.setFieldValue([TABS_NAME ?? '', commodityRowKey ?? '', 'productionCodeId'], void 0)
					list = list?.reduce<Partial<Columns>[]>((arr, item, _index) => {
						if (props.commodityRowKey === item.commodityRowKey) {
							item.num = (item.num ?? 0) + (num ?? 0)
						}
						if (commodityRowKey !== item.commodityRowKey) {
							arr.push(item)
						}
						return arr
					}, [])
					selectedRowKeys = selectedRowKeys?.filter(item => item !== commodityRowKey)
				}
				setQuickContext?.({
					[`${TABS_NAME}_LIST`]: list,
					[`${TABS_NAME}_SELECTED_ROW_KEYS`]: selectedRowKeys
				})
			}
		})

		return (
			<LinkPrecise
				className={style.commodity_content}
				to={`/detail?id=${commodityId}`}
				target={`commodityId-${commodityId}`}
			>
				<div className={style.commodity_image}>
					<Image src={props.commodityMajorPicture || commodityImageSrc} onClick={e => e.preventDefault()} />
					<Template open={props.isMonthPlanModel}>
						<span className={style.commodity_tag}>月计划机型</span>
					</Template>
				</div>
				<div className={style.commodity_info}>
					<Popover content={props.commodityName} placement="topLeft">
						<div className={style.commodity_name}>{props.commodityName}</div>
					</Popover>
					<div className={style.commodity_text}>
						<span className={cx(style.commodity_type, style[`commodity_type_${attributed}`])}>
							{dict.commodity_attribute?.[attribute ?? '']}
						</span>
						<span className={style.commodity_model}>{commodityModel}</span>
					</div>
					<div className={style.commodity_code}>编码：{commodityCode}</div>
					<div className={style.commodity_speci}>
						<span>规格：</span>
						<Template open={(specificationList?.length ?? 0) > 0} fillers={'--'}>
							<Form.Item
								name={[TABS_NAME ?? '', props.commodityRowKey ?? '', 'productionCodeId']}
								rules={[
									{
										validator: async (rules, value) => {
											if (TABS_NAME) {
												const selectedRowKeys = quickContext[`${TABS_NAME}_SELECTED_ROW_KEYS`]
												if (selectedRowKeys?.some(_key => props.commodityRowKey === _key)) {
													if (value) {
														const list = _.cloneDeep(quickContext[`${TABS_NAME}_LIST`])
														const indexEqual = list?.findIndex(item => {
															const idEqual = item.commodityId === commodityId
															const productionCodeIdEqual =
																item.productionCodeId === value
															const keyNotEqual =
																item.commodityRowKey !== props.commodityRowKey
															return idEqual && productionCodeIdEqual && keyNotEqual
														})
														if (indexEqual !== -1) {
															const rowKey = (indexEqual ?? 0) + 1
															throw new Error(`规格与商品行 ${rowKey} 重复`)
														}
													} else {
														throw new Error('请选择商品规格')
													}
												}
											}
										}
									}
								]}
								style={{ flex: 1, overflow: 'hidden' }}
							>
								<Select
									placeholder="请选择规格"
									size="small"
									options={specOptions}
									onChange={onSpeciChange}
									onClick={e => e.preventDefault()}
								/>
							</Form.Item>
						</Template>
					</div>
				</div>
			</LinkPrecise>
		)
	}

	const PriceRender: React.FC<Partial<IFCP>> = props => {
		const {
			index = -1,
			elementStatus,
			isPriceVisible = false,
			price,
			priceType = 1,
			priceId,
			priceList = [],
			productionCodeId,
			commodityRowKey = '',
			specificationList
		} = props

		const TABS_NAME = useMemo(() => elementStatus && NAME_KEY_ENUM[elementStatus], [elementStatus])

		const currentSpeciPriceList = useMemo(() => {
			return specificationList?.find(speciItem => speciItem.productionCodeId === productionCodeId)?.priceList
		}, [productionCodeId, specificationList])

		const currentPrice = useMemo(() => {
			if (isPriceVisible) {
				if (price) {
					const priceParseNumbers = Number(price)
					return `¥ ${toPrice(isNaN(priceParseNumbers) ? 0 : priceParseNumbers)}`
				} else {
					return '--'
				}
			}
			return '¥ --.--'
		}, [isPriceVisible])

		const priceOptions = useMemo(() => {
			const setSpecifyPrice = (priceList?: Partial<Price>[]) => {
				return priceList?.map(item => {
					const { name, priceRelationId } = item
					return {
						label: <PriceName name={name} />,
						value: priceRelationId
					}
				})
			}
			if (productionCodeId) {
				return setSpecifyPrice(currentSpeciPriceList)
			} else {
				return setSpecifyPrice(priceList)
			}
		}, [currentSpeciPriceList])

		const priceSelectShow = useMemo(() => {
			if (productionCodeId) {
				const { priceList = [] } =
					specificationList?.find(speciItem => speciItem.productionCodeId === productionCodeId) ?? {}
				return priceList.length > 1
			} else {
				return priceList.length > 1
			}
		}, [productionCodeId])

		const priceTypeName = useMemo(() => {
			const { name } =
				priceList.find(item => item.priceRelationId === priceId) ??
				currentSpeciPriceList?.find(item => item.priceRelationId === priceId) ??
				{}
			if (name) {
				return <PriceName name={name} />
			}
			return dict.commodity_price_type?.[priceType]
		}, [priceType, priceId, currentSpeciPriceList])

		const onPriceChange = (value: number) => {
			// 更新价格
			const onUpdatePrice = (priceList?: Partial<Price>[]) => {
				const { price } = priceList?.find(item => item.priceRelationId === value) ?? {}
				if (TABS_NAME) {
					const list = quickContext[`${TABS_NAME}_LIST`]
					const item = list?.[index]
					if (item) {
						item.price = price
						item.priceId = value
					}
					setQuickContext?.({
						[`${elementStatus}_LIST`]: list
					})
				}
			}
			if (productionCodeId) {
				const speciItem = specificationList?.find(speciItem => speciItem.productionCodeId === productionCodeId)
				onUpdatePrice(speciItem?.priceList)
			} else {
				onUpdatePrice(priceList)
			}
		}

		return (
			<div className={style.commodity_price}>
				<div className={style.commodity_price_number}>
					<Typography.Text strong style={{ color: '#f1761c' }}>
						{currentPrice}
					</Typography.Text>
				</div>
				<Template
					open={isPriceVisible}
					fillers={<div className={cx(style.commodity_price_text, style.commodity_price_not)}>暂无价格</div>}
				>
					<Template
						open={priceSelectShow}
						fillers={
							<div className={cx(style.commodity_price_text, style.commodity_price_guide)}>
								{priceTypeName}
							</div>
						}
					>
						<Form.Item
							name={[TABS_NAME ?? '', commodityRowKey, 'priceId']}
							rules={[{ required: true, message: '请选择价格' }]}
						>
							<Select
								className={style.commodity_price_select}
								placeholder="请选择"
								size="small"
								options={priceOptions}
								popupMatchSelectWidth={false}
								onChange={onPriceChange}
							/>
						</Form.Item>
					</Template>
				</Template>
			</div>
		)
	}

	const NumUpdate: React.FC<Partial<IFCP>> = props => {
		const { index = -1, elementStatus } = props
		const [num, setNum] = useState(props.num ?? 0)

		const TABS_NAME = useMemo(() => elementStatus && NAME_KEY_ENUM[elementStatus], [elementStatus])

		const onChange = (value: number | null) => {
			setNum(value ?? 0)
		}

		const onBlur = () => {
			onUpdate(num)
		}

		const onUpdate = (num: number) => {
			if (TABS_NAME && num) {
				const list = quickContext[`${TABS_NAME}_LIST`]
				const item = list?.[index]
				if (item) {
					item.num = num
				}
				setQuickContext?.({
					[`${TABS_NAME}_LIST`]: list
				})
			}
		}

		return (
			<div>
				<Button type="link" disabled={num <= 1} onClick={() => onUpdate(num - 1)}>
					-
				</Button>
				<InputNumber
					value={num}
					controls={false}
					precision={0}
					min={1}
					max={99999}
					onChange={onChange}
					onBlur={onBlur}
				/>
				<Button type="link" disabled={num === 99999} onClick={() => onUpdate(num + 1)}>
					+
				</Button>
			</div>
		)
	}

	// 选择
	const onSelectedRowKeysChange = (selectedRowKeys: React.Key[], key: SELECTED_ROW_KEYS_TYPE) => {
		setQuickContext?.({ [key]: selectedRowKeys })
	}

	const onBatchDelete = (type: TABS_KEY) => {
		const TABS_NAME = NAME_KEY_ENUM[type]
		const selectedRowKeys = quickContext[`${TABS_NAME}_SELECTED_ROW_KEYS`]
		setDeleteComfirm({ open: false, callback: void 0 })
		setQuickContext?.({
			[`${TABS_NAME}_LIST`]: quickContext[`${TABS_NAME}_LIST`]?.filter(
				item => !selectedRowKeys?.includes(item.commodityRowKey ?? 0)
			),
			[`${TABS_NAME}_SELECTED_ROW_KEYS`]: []
		})
	}

	const TabsItem: React.FC<TabsItemProps> = props => {
		const { type, dataSource, selectedRowKeys } = props
		const SELECTED_ROW_KEYS_NAME = useMemo(() => `${NAME_KEY_ENUM[type]}_SELECTED_ROW_KEYS` as const, [type])
		return (
			<div className={style.commodity_tabs_item}>
				<Template open={(selectedRowKeys?.length ?? 0) > 0}>
					<Button
						danger
						ghost
						icon={<DeleteOutlined />}
						style={{ marginBottom: 16 }}
						onClick={() => setDeleteComfirm({ open: true, callback: () => onBatchDelete(type) })}
					>
						批量删除
					</Button>
				</Template>
				<Table
					rowKey={'commodityRowKey'}
					columns={columns({ type, Operate, Commodity, NumUpdate, PriceRender })}
					dataSource={dataSource}
					pagination={false}
					rowSelection={{
						type: 'checkbox',
						selectedRowKeys,
						getCheckboxProps: record => ({
							disabled:
								record.isMonthPlanModel ||
								(record.applicationDimension === 1 && !record.productionCodeId)
						}),
						onChange: e => onSelectedRowKeysChange(e, SELECTED_ROW_KEYS_NAME)
					}}
				/>
			</div>
		)
	}

	const items = [
		{
			label: (
				<>
					{dict.commodity_sale_type?.[TABS_KEY.STANDARD]}({STANDARD_LIST?.length ?? 0})
				</>
			),
			key: TABS_KEY.STANDARD,
			children: (
				<TabsItem
					type={TABS_KEY.STANDARD}
					dataSource={STANDARD_LIST}
					selectedRowKeys={STANDARD_SELECTED_ROW_KEYS}
				/>
			)
		},
		{
			label: (
				<>
					{dict.commodity_sale_type?.[TABS_KEY.NON_STANDARD]}({NON_STANDARD_LIST?.length ?? 0})
				</>
			),
			key: TABS_KEY.NON_STANDARD,
			children: (
				<TabsItem
					type={TABS_KEY.NON_STANDARD}
					dataSource={NON_STANDARD_LIST}
					selectedRowKeys={NON_STANDARD_SELECTED_ROW_KEYS}
				/>
			)
		},
		{
			label: (
				<>
					{dict.commodity_sale_type?.[TABS_KEY.SECOND]}({SECOND_LIST?.length ?? 0})
				</>
			),
			key: TABS_KEY.SECOND,
			children: (
				<TabsItem type={TABS_KEY.SECOND} dataSource={SECOND_LIST} selectedRowKeys={SECOND_SELECTED_ROW_KEYS} />
			)
		}
	]

	const onTabsChange = (value: string) => {
		setQuickContext?.({ tabsKey: value as TABS_KEY })
	}

	return (
		<>
			<Tabs className={style.commodity_tabs} items={items} onChange={onTabsChange} />
			<Modal
				title="删除确认"
				open={deleteComfirm.open}
				className={style.delete_comfirm}
				cancelText="取消"
				okText="删除"
				onCancel={() => setDeleteComfirm({ open: false, callback: void 0 })}
				onOk={deleteComfirm.callback}
			>
				<DeleteTwoTone twoToneColor="red" />
				<Space direction="vertical">
					<Typography.Text strong>删除商品</Typography.Text>
					<Typography.Text>删除后，数据不可恢复。</Typography.Text>
					<Typography.Text type="danger">请确认，是否继续删除？</Typography.Text>
				</Space>
			</Modal>
		</>
	)
}

export default Index
