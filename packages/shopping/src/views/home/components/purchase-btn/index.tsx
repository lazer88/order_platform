import { Button, Dropdown, Tooltip, message } from '@shared/deps/antd'
import React, { CSSProperties, FC, ReactNode, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import { cx } from '@shared/deps'
import { UnorderedListOutlined } from '@ant-design/icons'
import { useBoolean, useDebounce, useDebounceFn, useMemoizedFn, useSet, useUpdate } from '@shared/deps/ahooks'
import {
	addCommodityToRegularGroup,
	addPurchaseToGroup,
	getCommodityGroup,
	removePurchaseGoodsForBtn
} from '@/api/purchase-list'
import {
	BUSINESS_CLASSIFICATION,
	ICommodityGroupItem,
	IPurchaseGoodsListItemParams,
	IPurchaseGroupFailRes,
    SALE_TYPE
} from '@/interface/purchase-list'
import { MenuInfo } from 'rc-menu/lib/interface'
import { PURCHASE_FAIL_TYPE } from '@/views/purchase-list/config'
import { ItemType } from '@shared/deps/antd'

interface IData extends Omit<Partial<IPurchaseGoodsListItemParams>, 'num'> {
	saleType?: any
	commodityId?: number
}

interface IProps {
	disabled?: boolean
	type?: 'icon' | 'text' | 'btn'
	data?: IData
	btnStyle?: CSSProperties
	isAdd?: boolean // 是否已加入分组
	className?: string
}

const TOOLTIP_CLASS_NAME = 'tooltip-class-name'

// 根据businessClassification切换到saleType发起请求用
export const changeToSaleType = (businessClassification: BUSINESS_CLASSIFICATION, attribute: number) => {
	return businessClassification === BUSINESS_CLASSIFICATION.SECOND ? SALE_TYPE.SECOND : attribute
}

// 常购清单按钮
const PurchaseBtn: FC<IProps> = ({ type = 'icon', disabled = false, data, btnStyle, className, isAdd = false }) => {
	const [groupList, setGroupList] = useState<ICommodityGroupItem[]>([])
	const [dropDownVisible, setDropDownVisible] = useState(false)
	const [addToGroup, setAddToGroup] = useState(false)
	const loadingRef = useRef(false)

	useEffect(() => {
		setAddToGroup(isAdd)
	}, [isAdd])

	const renderBtn = useMemo(() => {
		if (type === 'icon') {
			return (
				<div
					className={cx(modules['purchase-btn-icon'], {
						[modules['purchase-btn-icon-active']]: addToGroup,
						[modules['purchase-btn-icon-disabled']]: disabled
					})}
				>
					常
				</div>
			)
		} else if (type === 'text') {
			return (
				<div
					className={cx(modules['purchase-btn-text'], {
						[modules['purchase-btn-text-disabled']]: disabled
					})}
				>
					加入常购
				</div>
			)
		} else {
			return (
				<Button
					size="large"
					disabled={disabled}
					style={btnStyle}
					icon={<UnorderedListOutlined />}
					className={cx(modules['purchase-btn-btn'], {
						[modules['purchase-btn-btn-disabled']]: disabled,
						[modules['purchase-btn-btn-active']]: addToGroup
					})}
				>
					加入常购
				</Button>
			)
		}
	}, [type, disabled, btnStyle, addToGroup])

	const handleOpenChange = useMemoizedFn(visible => {
		if (!visible) {
			setDropDownVisible(false)
		}
	})

	const { run: handleClickMenuItem } = useDebounceFn(
		async (e: MenuInfo) => {
			const target = e.domEvent.target as any
			if (target?.className === TOOLTIP_CLASS_NAME) {
				const key = e.key
				const group = groupList.find(i => i.id === key)
				if (loadingRef.current) {
					return
				}
				try {
					loadingRef.current = true
					if (group) {
						if (!group.isCommodityAdded) {
							const res = await addPurchaseToGroup({
								groupId: group.id,
								saleType: data?.saleType as string,
								commodityList: [
									{
										num: 1,
										commodityId: data?.commodityId as number,
										model: data?.model,
										code: data?.code,
										priceId: data?.priceId,
										priceType: data?.priceType,
										productionCodeId: data?.productionCodeId
									}
								]
							})
							if (res.data.resultFlag) {
								message.success(`已成功加入常购分组“${group.name}”`)
							} else {
								handleToShowErrorTips(res.data, group.name)
							}
						} else {
							const res = await removePurchaseGoodsForBtn({
								saleType: data?.saleType as string,
								commodityList: [
									{
										commodityId: data?.commodityId,
                                        groupId: group.id,
                                        priceId: data?.priceId,
										priceType: data?.priceType,
										productionCodeId: data?.productionCodeId
									}
								]
							})
							if (res.data.resultFlag) {
								message.success(`已成功移出常购分组“${group.name}”`)
							} else {
								handleToShowErrorTips(res.data, group.name)
							}
						}
						await handleGetGroup(group.isCommodityAdded ? 'remove' : 'add')
					}
				} catch (e) {
					console.log(e)
				} finally {
					loadingRef.current = false
				}
			}
		},
		{
			wait: 500,
			leading: true
		}
	)

	const handleToShowErrorTips = useMemoizedFn((res: IPurchaseGroupFailRes, groupName?: string) => {
		if (res.failType === PURCHASE_FAIL_TYPE.NOT_EXIST) {
			message.error(groupName ? `常购分组“${groupName}”已不存在` : '常购分组已不存在')
			return
		}
		if (res.failType === PURCHASE_FAIL_TYPE.GROUP_OVERFLOW) {
			message.error(`常购分组“${groupName}”已满，添加失败`)
			return
		}
		if (res.failType === PURCHASE_FAIL_TYPE.GOODS_OVERFLOW) {
			message.error(`常购分组“${groupName}”商品已满，加入失败`)
			return
		}
	})

	const renderDropdownMenu = useMemo(() => {
		const menuItems: ItemType[] = groupList.map(i => {
			return {
				key: i.id,
				label: <GroupTooltip type={i.isCommodityAdded ? 'remove' : 'add'}>{i.name}</GroupTooltip>
			}
		})
		return (
			<Dropdown
				open={dropDownVisible}
				onOpenChange={handleOpenChange}
				arrow
				placement="top"
				menu={{
					items: menuItems,
					onClick: handleClickMenuItem
				}}
			>
				{renderBtn}
			</Dropdown>
		)
	}, [groupList, dropDownVisible, renderBtn])

	const { run: addToRegularGroup } = useDebounceFn(
		async () => {
			if (disabled) {
				return
			}

			if (loadingRef.current) {
				return
			}
			if (!groupList.length) {
				// 加入常购
				loadingRef.current = true
				await addCommodityToRegularGroup({ num: 1, ...data })
				message.success('已成功加入常购分组')
				try {
					await handleGetGroup('add')
				} catch (e) {
					console.log('e', e)
				} finally {
					loadingRef.current = false
				}
			}
		},
		{
			wait: 500,
			leading: true
		}
	)

	const handleClick = useMemoizedFn(async (e: React.MouseEvent) => {
		e.preventDefault()
		addToRegularGroup()
	})

	const { run: handleGetGroup, cancel } = useDebounceFn(
		async (operateType?: 'add' | 'remove') => {
			if (disabled) {
				return
			}
			loadingRef.current = true
			try {
				const res = await getCommodityGroup({
					saleType: data?.saleType,
					commodityId: data?.commodityId,
					productionCodeId: data?.productionCodeId
				})

				if (res.data) {
					setGroupList(res.data)
					if (res.data.length) {
						setDropDownVisible(true)
					}
					// 更新外部标签
					if (type !== 'text') {
						const isAddList = res.data.filter(i => i.isCommodityAdded)
						if (!isAddList.length && operateType === 'remove') {
							setAddToGroup(false)
						}
						if (isAddList.length === 1 && operateType === 'add') {
							setAddToGroup(true)
						}
					}
				}
			} catch (e) {
				console.log('error', e)
			} finally {
				loadingRef.current = false
			}
		},
		{
			wait: 300,
			leading: true
		}
	)

	return (
		<div
			onMouseLeave={() => cancel()}
			onMouseEnter={() => handleGetGroup()}
			className={className}
			onClick={handleClick}
		>
			{renderDropdownMenu}
		</div>
	)
}

export default PurchaseBtn

interface IGroupTooltip {
	children: ReactNode
	type?: 'add' | 'remove'
	onClick?: (e: React.MouseEvent) => void
}

const GroupTooltip: FC<IGroupTooltip> = ({ children, type = 'add', onClick }) => {
	return (
		<Tooltip
            showArrow={false}
			autoAdjustOverflow={false}
			placement="right"
			color="#fff"
			align={{
				offset: [-75, 0]
			}}
            classNames={{ root: modules['tooltip-color'] }}
			title={
				<div className={TOOLTIP_CLASS_NAME} onClick={onClick}>
					{type === 'add' ? '加入分组' : '移出分组'}
				</div>
			}
		>
			<div
				className={cx(modules['tooltip-color-wrapper'], {
					[modules['tooltip-color-add']]: type === 'add',
					[modules['tooltip-color-remove']]: type === 'remove'
				})}
			>
				{children}
			</div>
		</Tooltip>
	)
}
