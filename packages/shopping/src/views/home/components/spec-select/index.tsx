import { IGoodsSpecificationListItem } from '@/interface/purchase-list'
import { COMMODITY_SPEC_DISPLAY_TYPE } from '@/views/purchase-list/config'
import { useMap, useMemoizedFn } from '@shared/deps/ahooks'
import { Popover, Select, SelectProps, Typography } from '@shared/deps/antd'
import { DefaultOptionType } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useState } from '@shared/deps/react'
import styles from './index.module.scss'
import { cx } from '@shared/deps'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import { getCommoditySpec } from '@/api/purchase-list'
interface IProps extends SelectProps {
	specList?: IGoodsSpecificationListItem[]
	onChange?: (v: ISpecSelectChangeValue) => void
	displayType?: COMMODITY_SPEC_DISPLAY_TYPE
	commodityId?: number // 传入则会自动获取商品规格
	needFirstOnChange?: boolean // 是否需要默认选中第一个触发onChange
}

export interface ISpecSelectChangeValue {
	productionCodeId?: number
    price?: string
    displayName?: string
    priceId?: number
    priceRelationId?: number
	isAddedGroup?: boolean
}

const SpecSelect: FC<IProps> = ({
	specList,
	onChange,
	displayType,
	commodityId,
	needFirstOnChange = true,
	...props
}) => {
	const [specMap] = useMap<number, IGoodsSpecificationListItem>()
	const [options, setOptions] = useState<DefaultOptionType[]>()
	const [value, setValue] = useState<number>()
	const [open, setOpen] = useState(false)
	const [loading, setLoading] = useState(false)

	useEffect(() => {
		if (specList) {
			_setHandleOption(specList)
		}
	}, [specList])

	const _setHandleOption = useMemoizedFn((specList?: IGoodsSpecificationListItem[]) => {
		const ops: DefaultOptionType[] = []
		specList?.forEach(item => {
			specMap.set(item.productionCodeId, item)
			const specName = item.propertyList?.map(i => `${i.propertyName}: ${i.propertyValue}`).join('; ')
			ops.push({
				label: (
					<Popover
						showArrow={false}
                        placement="right"
                        classNames={{ root: styles['spec-select-popover']}}
						title={item.displayName}
						content={specName}
					>
						<div>
							<Typography.Text ellipsis>{item.displayName}</Typography.Text>
						</div>
					</Popover>
				),
				value: item.productionCodeId,
				name: item.displayName
			})
		})
		setOptions(ops)
	})

	const getSpec = useMemoizedFn(async () => {
		setLoading(true)
		const res = await getCommoditySpec(commodityId as number)
		if (res.data) {
			const opt = res.data.map<IGoodsSpecificationListItem>(i => {
				return {
					price: '' + i.standardPrice,
                    productionCode: i.productionCode,
                    priceRelationId: i.priceRelationId,
					productionCodeId: i.productionCodeId,
					displayName: i.displayName,
					propertyList: i.commodityPropertyPairList?.map(j => {
						return {
							propertyName: j.name,
							propertyValue: j.value
						}
					})
				}
			})
			setLoading(false)
			_setHandleOption(opt)
		}
	})

	const optionMap = useMemo(() => {
		const map: Record<string, string> = {}
		options?.forEach(item => {
			if (item.value != undefined) {
				map[item.value] = item.name
			}
		})
		return map
	}, [options])

	useEffect(() => {
		if (open && commodityId) {
			getSpec()
		}
	}, [commodityId, open])

	useEffect(() => {
		// 默认选择第一个
		if (specList?.length) {
			setValue(specList[0].productionCodeId)
			if (needFirstOnChange) {
				onChange?.({
                    productionCodeId: specList[0].productionCodeId,
                    priceRelationId: specList[0].priceRelationId,
                    price: specList[0].price,
                    priceId: specList[0].priceId,
                    displayName: specList[0].displayName,
					isAddedGroup: specList[0].isAddedGroup
				})
			}
		}
	}, [])

	const handleChangeSelect = (v: any) => {
		setOpen(false)
		setValue(v?.value)
		const spec = specMap.get(v?.value)
		onChange?.({
			productionCodeId: spec?.productionCodeId,
            price: spec?.price,
            priceId: spec?.priceId,
            displayName: spec?.displayName,
            priceRelationId: spec?.priceRelationId,
			isAddedGroup: spec?.isAddedGroup
		})
	}

	const renderErrorTips = useMemo(() => {
		if (displayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_EXIST) {
			return (
				<div className={styles['spec-select-error-tips']}>
					<ExclamationCircleTwoTone className="mr-4" twoToneColor="#FF5F67" />
					已选商品规格已下架
				</div>
			)
		} else if (displayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_SELECTED) {
			return (
				<div className={styles['spec-select-error-tips']}>
					<ExclamationCircleTwoTone className={'mr-4'} twoToneColor="#FF5F67" />
					未选择商品规格
				</div>
			)
		}
		return null
	}, [displayType])

	const newSelectValue = useMemo(() => {
		if (value != undefined && optionMap[value]) {
			return {
				value: value,
				label: optionMap[value]
			}
		}
	}, [value, optionMap])

	return (
		<div
			className={cx(styles['spec-select-wrapper'], {
				[styles['spec-select-error']]:
					displayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_EXIST ||
					displayType === COMMODITY_SPEC_DISPLAY_TYPE.SPEC_NOT_SELECTED
			})}
		>
			<Select
				style={{
					width: '100%'
				}}
				{...props}
				className={styles['spec-select']}
				open={open}
				labelInValue
				onBlur={() => setOpen(false)}
				loading={loading}
				value={newSelectValue}
				getPopupContainer={triggerNode => triggerNode.parentNode as HTMLElement}
				onChange={handleChangeSelect}
				options={options}
				onClick={e => {
					e.preventDefault()
					if (open) {
						setOpen(false)
					} else {
						setOpen(true)
					}
				}}
			/>
			{renderErrorTips}
		</div>
	)
}

export default SpecSelect
