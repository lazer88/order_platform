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

const renderPhone = (text: string, eyeOpen?: boolean) => {
	if (eyeOpen) {
		return text
	}
	return <span>{text?.slice(0, 3) + '****' + text?.slice(7)}</span>
}

const renderCardNumber = (text: string, eyeOpen?: boolean) => {
	if (eyeOpen) {
		return text
	}
	return <span>{text ? text?.slice(0, 6) + '****' + text?.slice(15) : ''}</span>
}

const renderLicensePlateNumber = (text: string, eyeOpen?: boolean) => {
	return (
		<span
			style={{
				background: '#edecf6',
				paddingLeft: '3px',
				paddingRight: '3px',
				color: '#503FA6',
				border: '1px solid #503FA6'
			}}
		>
			{eyeOpen
				? text
				: text
					? text?.slice(0, 2) + '****' + (text?.length === 8 ? text?.slice(6) : text?.slice(5))
					: ''}
		</span>
	)
}

const renderDetailAddress = (
	provinceName?: string,
	cityName?: string,
	downtownName?: string,
	townName?: string,
	detailAddress?: string,
	eyeOpen?: boolean
) => {
	return `${provinceName}${cityName}${downtownName}${townName}${eyeOpen ? detailAddress : '****'}`
}

const columns = (deliveryType: 1 | 2 | 3 | 4, eyeOpen?: boolean) => {
	const col = {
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
				render: (text: string) => {
					return renderPhone(text, eyeOpen)
				}
			},
			{
				title: '身份证号码',
				dataIndex: 'idCardNumber',
				editable: true,
				render: (text: string) => {
					return renderCardNumber(text, eyeOpen)
				}
			},
			{
				title: '车牌号',
				dataIndex: 'licensePlateNumber',
				width: '13%',
				editable: true,
				render: (text: string) => {
					return renderLicensePlateNumber(text, eyeOpen)
				}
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
				render: (text: string) => renderPhone(text, eyeOpen)
			},
			{
				title: '身份证号码',
				dataIndex: 'idCardNumber',
				editable: true,
				render: (text: string) => {
					return renderCardNumber(text, eyeOpen)
				}
			},
			{
				title: '详细地址',
				dataIndex: 'detailAddress',
				editable: true,
				render: (text: string, record: ISelfReceiveTable, index: number) => (
					<>
						{renderDetailAddress(
							record.provinceName,
							record.cityName,
							record.downtownName,
							record.townName,
							record.detailAddress ?? record.detailedAddress,
							eyeOpen
						)}
					</>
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
				render: (text: string) => renderPhone(text, eyeOpen)
			},
			{
				title: '详细地址',
				dataIndex: 'detailAddress',
				editable: true,
				render: (text: string, record: ISelfReceiveTable, index: number) => (
					<>
						{renderDetailAddress(
							record.provinceName,
							record.cityName,
							record.areaName,
							record.townName,
							record.detailAddress ?? record.detailedAddress,
							eyeOpen
						)}
					</>
				)
			}
		],
		4: [
			{ title: '姓名', dataIndex: 'consigneeName', editable: true },
			{
				title: '手机号码',
				dataIndex: 'consigneePhoneNumber',
				editable: true,
				render: (text: string) => {
					return renderPhone(text, eyeOpen)
				}
			},
			// {
			// 	title: '仓库编码',
			// 	dataIndex: 'warehouseCode',
			// 	render: (val: string) => val ? val : '--'
			// },
			{
				title: '详细地址',
				dataIndex: 'detailAddress',
				editable: true,
				render: (text: string, record: ISelfReceiveTable, index: number) => (
					<>
						{renderDetailAddress(
							record.provinceName,
							record.cityName,
							record.areaName,
							record.townName,
							record.detailedAddress ?? record.detailedAddress,
							eyeOpen
						)}
					</>
				)
			}
		]
	}
	return col[deliveryType] ?? []
}

//  1-小库，2-工地，3-自提，4-外仓，5-基地，6-外仓提货
const columnsConfig: (deliveryType: TypeDeliveryType, eyeOpen?: boolean) => ColumnsType<ISelfReceiveTable> = (
	deliveryType: TypeDeliveryType,
	eyeOpen?: boolean
) => {
	const config = {
		'1': columns(4, eyeOpen),
		'2': columns(2, eyeOpen),
		'3': columns(1, eyeOpen),
		'4': columns(3, eyeOpen),
		'6': columns(1, eyeOpen)
	}
	return config[deliveryType as TypeDeliveryType] ?? []
}

export { BthName, columns, columnsConfig }
