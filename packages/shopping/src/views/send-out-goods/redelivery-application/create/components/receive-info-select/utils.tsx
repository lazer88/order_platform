import { Popover } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './modal/interface'
import { DELIVERY_TYPE } from './modal/config'

const { SMALL_WAREHOUSE, CONSTRUCTION_SITEADDRESS, SELF_PICKUP } = DELIVERY_TYPE

const getColumnsHandler = (deliveryType?: DELIVERY_TYPE, view: boolean = false) => {
	const list: ColumnsType<Partial<Columns>> = [
		{
			title: '姓名',
			dataIndex: 'consigneeName',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '手机号',
			dataIndex: 'consigneePhoneNumber',
			render: value => {
				return view ? value : value?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
			}
		}
	]
	if (deliveryType && [CONSTRUCTION_SITEADDRESS, SELF_PICKUP].includes(deliveryType)) {
		list.push({
			title: '身份证号码',
			dataIndex: 'idCardNumber',
			render: value => {
				return view ? value : value?.replace(/(\d{3})\d{11}(\d{3})/, '$1***********$2')
			}
		})
	}
	if (deliveryType && [SMALL_WAREHOUSE, CONSTRUCTION_SITEADDRESS].includes(deliveryType)) {
		list.push({
			title: '详细地址',
			dataIndex: 'address',
			render: (_, record) => {
				const { provinceName = '', cityName = '', areaName = '', townName, detailedAddress = '' } = record
				const content = provinceName + cityName + areaName + (view ? townName + detailedAddress : '****')
				return content
			}
		})
	}
	if (deliveryType === SELF_PICKUP) {
		list.push({
			title: '车牌号',
			dataIndex: 'licensePlateNumber',
			render: (value: string) => {
				return view
					? value
					: value?.replace(/^(.{2}).+(.{2})$/, (_, prefix, suffix) => `${prefix}****${suffix}`)
			}
		})
	}
	return list
}

export { getColumnsHandler }
