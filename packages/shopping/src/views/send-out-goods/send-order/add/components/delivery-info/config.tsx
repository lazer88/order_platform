import { ColumnsType } from '@shared/deps/antd'
import { dict } from '../../config'
import {
	createDelivery,
	createSelf,
	editDelivery,
	editSelf,
	getDeliveryList,
	getSelfList,
	setDefaultDelivery,
	setDefaultSelf
} from '@/api/send-out-goods/send-order/add'
import { ISelfReceiveTable, TypeDeliveryType } from './interface'

const BthName = {
	1: '管理收货人信息',
	2: '管理收货人信息',
	3: '选择自提人信息',
	4: '选择外仓',
	6: '选择自提人信息'
}

const columns = {
	1: [
		{
			title: '姓名',
			dataIndex: 'consigneeName',
			editable: true
		},
		{
			title: '手机号码',
			dataIndex: 'consigneePhoneNumber',
			editable: true,
			render: (text: string) => <span>{text?.slice(0, 3) + '****' + text?.slice(7)}</span>
		},
		{
			title: '身份证号码',
			dataIndex: 'idCardNumber',
			editable: true,
			render: (text: string) => <span>{text ? text?.slice(0, 6) + '****' + text?.slice(15) : ''}</span>
		},
		{
			title: '车牌号',
			dataIndex: 'licensePlateNumber',
			width: '13%',
			editable: true,
			render: (text: string) => (
				<span
					style={{
						background: '#edecf6',
						paddingLeft: '3px',
						paddingRight: '3px',
						color: '#503FA6',
						border: '1px solid #503FA6'
					}}
				>
					{text ? text?.slice(0, 2) + '****' + (text?.length === 8 ? text?.slice(6) : text?.slice(5)) : ''}
				</span>
			)
		}
	],
	2: [
		{
			title: '姓名',
			dataIndex: 'consigneeName',
			editable: true
		},
		{
			title: '手机号码',
			dataIndex: 'consigneePhoneNumber',
			editable: true,
			render: (text: string) => <span>{text?.slice(0, 3) + '****' + text?.slice(7)}</span>
		},
		{
			title: '身份证号码',
			dataIndex: 'idCardNumber',
			editable: true,
			render: (text: string) => <span>{text ? text?.slice(0, 6) + '****' + text?.slice(15) : ''}</span>
		},
		{
			title: '详细地址',
			dataIndex: 'detailAddress',
			editable: true,
			render: (text: string, record: ISelfReceiveTable, index: number) => (
				<>{`${record.provinceName}${record.cityName}${record.downtownName}${record?.townName}****`}</>
			)
		}
	],
	3: [
		{ title: '仓库名称', dataIndex: 'externalWarehouseName', editable: true },
		{ title: '姓名', dataIndex: 'consigneeName', editable: true },
		{
			title: '收货人电话',
			dataIndex: 'consigneePhoneNumber',
			editable: true,
			render: (text: string) => <span>{text?.slice(0, 3) + '****' + text?.slice(7)}</span>
		},
		{
			title: '详细地址',
			dataIndex: 'detailAddress',
			editable: true,
			render: (text: string, record: ISelfReceiveTable, index: number) => (
				<>{`${record.provinceName}${record.cityName}${record.areaName}${record?.townName}****`}</>
			)
		}
	],
	4: [
		{ title: '姓名', dataIndex: 'consigneeName', editable: true },
		{
			title: '手机号码',
			dataIndex: 'consigneePhoneNumber',
			editable: true,
			render: (text: string) => <span>{text?.slice(0, 3) + '****' + text?.slice(7)}</span>
		},
		{
			title: '详细地址',
			dataIndex: 'detailAddress',
			editable: true,
			render: (text: string, record: ISelfReceiveTable, index: number) => (
				<>{`${record.provinceName}${record.cityName}${record.areaName}${record?.townName}****`}</>
			)
		}
	]
}

//  1-小库，2-工地，3-自提，4-外仓，5-基地，6-外仓提货
const columnsConfig: Record<string, ColumnsType<ISelfReceiveTable>> = {
	'1': columns[4],
	'2': columns[2],
	'3': columns[1],
	'4': columns[3],
	'6': columns[1]
}

export { BthName, columns, columnsConfig }
