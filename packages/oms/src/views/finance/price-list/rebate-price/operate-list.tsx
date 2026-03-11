import React, { useMemo } from 'react'
import { Space, Typography, Dropdown } from 'antd'
import { getBtnJurisdiction } from '@/utils/common'
import AuthWrapper from '@/components/auth-wrapper'
import { ITableItem } from '../interface'

enum PRICE_TYPE_ENUM {
	BASIC = 1,
	REBATE = 4
}

interface OperateItem {
	value: string
	label: string
}


// 价格类型映射
const TYPE_CODE: Record<PRICE_TYPE_ENUM, string> = {
	[PRICE_TYPE_ENUM.BASIC]: 'basc-price',
	[PRICE_TYPE_ENUM.REBATE]: 'rebate-price'
}

// 操作权限
const OPERATE_PERMISS: OperateItem[] = [
	{ label: '查看', value: 'view' },
	{ label: '编辑', value: 'edit' },
	{ label: '提交', value: 'submit' },
	{ label: '启用', value: 'start' },
	{ label: '调整', value: 'adjust' },
	{ label: '审批单', value: 'approve' },
	{ label: '禁用', value: 'start' },
	{ label: '作废', value: 'void' },
	{ label: '删除', value: 'del' },
]
// 下拉菜单配置
const DROPDOWN_CONFIG = [
	{
		action: '调整-商品价格',
		types: [PRICE_TYPE_ENUM.BASIC, PRICE_TYPE_ENUM.REBATE],
		key: '1',
		label: '调整-商品价格',
		getPath: (type: PRICE_TYPE_ENUM) => `/finance/price-list/${TYPE_CODE[type]}/adjust-price`
	},
	{
		action: '调整-收货地价格系数',
		types: [PRICE_TYPE_ENUM.BASIC],
		key: '2',
		label: '调整-收货地价格系数',
		getPath: (type: PRICE_TYPE_ENUM) => `/finance/price-list/${TYPE_CODE[type]}/adjust-coefficient`
	},
	{
		action: '调整-客户范围',
		types: [PRICE_TYPE_ENUM.BASIC, PRICE_TYPE_ENUM.REBATE],
		key: '3',
		label: '调整-客户范围',
		getPath: (type: PRICE_TYPE_ENUM) => `/finance/price-list/${TYPE_CODE[type]}/adjust-customer`
	}
]

interface Props {
	record: ITableItem
	type: PRICE_TYPE_ENUM
	operateFun: (record: ITableItem, action: string) => void
	handleAdjustClickDropMenu?: (key: string, record: ITableItem) => void
}

const OperateList: React.FC<Props> = ({ record, type, operateFun, handleAdjustClickDropMenu }) => {
	// 生成下拉菜单项
	const dropdownItems = useMemo(() => {
		return DROPDOWN_CONFIG.filter(
			({ action, types }) => record.statusActionList.includes(action) && types.includes(type)
		)
			.filter(({ getPath }) => {
				const path = getPath(type)
				return getBtnJurisdiction(path)
			})
			.map(({ label, key }) => ({ label, key }))
	}, [record.statusActionList, type])

	// 判断是否有调整权限
	const hasAdjustPermission = dropdownItems.length > 0

	return (
		<Space size={16}>
			{OPERATE_PERMISS.map(item => {
				if (item.label === '调整' && hasAdjustPermission) {
					return (
						<Dropdown
							key={item.value}
							menu={{
								items: dropdownItems,
								onClick: ({ key }) => handleAdjustClickDropMenu?.(key, record)
							}}
							placement="bottom"
							arrow={{ pointAtCenter: true }}
						>
							<Typography.Link style={{ color: '#503FA6' }}>{item.label}</Typography.Link>
						</Dropdown>
					)
				}

				if (record.statusActionList?.includes(item.label)) {
					const permissionPath = `/finance/price-list/${TYPE_CODE[type]}/${item.value}`

					return (
						<AuthWrapper key={item.value} permissionId={permissionPath}>
							<Typography.Link
								style={{
									color: ['删除', '作废'].includes(item.label) ? '#F03C3C' : '#503FA6'
								}}
								onClick={() => operateFun(record, item.label)}
							>
								{item.label}
							</Typography.Link>
						</AuthWrapper>
					)
				}

				return null
			})}
		</Space>
	)
}

export default OperateList
