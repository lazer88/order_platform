import {
	createDelivery,
	createSelf,
	editDelivery,
	editSelf,
	getDeliveryList,
	getSalesCompanyWarehouseList,
	getSelfList
} from '@/api/send-out-goods/send-order/add'
import OverLine from '@/components/overLine'
import { Form, Space, Switch, Typography } from '@shared/deps/antd'
export interface Item {
	detailedAddress?: string | undefined
	id: number
	name: string //收货人
	mobilePhone: string //收货人电话
	isDefault?: number
	detailAddress?: string
	// addressType?: string
	idCardNumber?: string
	licensePlateNumber?: string
	isNew: boolean //  判断是否为新增的数据，新增的数据点击取消删除整行
	provinceCode?: number
	provinceName?: string
	cityCode?: number
	cityName?: string
	downtownCode?: number
	downtownName?: string
	townCode?: number
	townName?: string
	areaCode?: number
	areaName?: string
	consigneeName?: string //收货人
	consigneePhoneNumber?: string //收货人电话
	warehouseCode?: string //小库仓库编码
}
export interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	record: Item
	index: number
	options: { label: string; value: string }[]
	children: React.ReactNode
}
type TGetConfig = {
	type: 1 | 2 | 3
	isEditing: (record: Item) => boolean
	editingKey: number
	onSave: (record: Item) => void
	onCancel: (record: Item) => void
	onEdit: (record: Item) => void
	onChangeDefault: (id: number) => void
	eyeShow: boolean
}

const config = {
	1: {
		list: getSalesCompanyWarehouseList
	},
	2: {
		list: getDeliveryList,
		create: createDelivery,
		update: editDelivery
	},
	3: {
		list: getSelfList,
		create: createSelf,
		update: editSelf
	}
}

const getColumns = ({ type, isEditing, editingKey, onSave, onCancel, onEdit, onChangeDefault, eyeShow }: TGetConfig) => {
	console.log(type);

	return [
		{
			title: '序号',
			with: '90px',
			render: (text: string, record: Item, index: number) => <>{index + 1}</>
		},
		...[
			type != 1 // 配送类型是小库的时候，隐藏修改和默认按钮
				? {
					title: '操作',
					render: (text: string, record: Item) => {
						const editable = isEditing(record)
						return (
							<Space>
								{editable ? (
									<>
										<Typography.Link onClick={() => onSave(record)}>保存</Typography.Link>
										<Typography.Link onClick={() => onCancel(record)}>取消</Typography.Link>
										<Form.Item name="isDefault" initialValue={false}>
											<Switch checkedChildren="已默认" unCheckedChildren="非默认"></Switch>
										</Form.Item>
									</>
								) : (
									<>
										<Typography.Link
											disabled={editingKey ? true : false}
											onClick={() => onEdit(record)}
										>
											修改
										</Typography.Link>
										<Switch
											disabled={editingKey ? true : false}
											checkedChildren="已默认"
											unCheckedChildren="非默认"
											checked={record.isDefault == 1}
											onChange={() => onChangeDefault(record.id)}
										></Switch>
									</>
								)}
							</Space>
						)
					}
				}
				: []
		],
		{
			title: '姓名',
			dataIndex: 'name',
			editable: true,
			width: '160px',
			render: (text: string) => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '电话',
			dataIndex: 'mobilePhone',
			editable: true,
			width: '150px',
			render: (text: string) => <span>{eyeShow ? (text?.slice(0, 3) + '****' + text?.slice(7)) : text}</span>
		},
		...(type == 1 ? [
			{
				title: '仓库编码',
				dataIndex: 'companyWarehouseCode',
				width: '160px',
				render: (text: string) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
			},
			{
				title: '详细地址',
				dataIndex: 'detailAddress',
				editable: true,
				render: (text: string, record: Item, index: number) => (
					<>{`${record.provinceName}${record.cityName}${record.downtownName || record?.areaName}${record?.townName
						}${eyeShow ? '****' : record?.detailAddress || record?.detailedAddress}`}</>
				)
			}
		] : []),
		...(type == 2
			? [
				{
					title: '身份证号码',
					dataIndex: 'idCardNumber',
					editable: true,
					width: '200px',
					render: (text: string) => (
						<span>{text ? (eyeShow ? (text?.slice(0, 6) + '****' + text?.slice(15)) : text) : '--'}</span>
					)
				},
				{
					title: '详细地址',
					dataIndex: 'detailAddress',
					editable: true,
					render: (text: string, record: Item, index: number) => (
						<>{`${record.provinceName}${record.cityName}${record.downtownName || record?.areaName}${record?.townName
							}${eyeShow ? '****' : record?.detailAddress || record?.detailedAddress}`}</>
					)
				}
			] : []),
		...(type == 3 ? [
			{
				title: '身份证号码',
				dataIndex: 'idCardNumber',
				editable: true,
				width: '200px',
				render: (text: string) => <span>{text ? (eyeShow ? (text?.slice(0, 6) + '****' + text?.slice(15)) : text) : '--'}</span>
			},
			{
				title: '车牌号',
				dataIndex: 'licensePlateNumber',
				editable: true,
				width: '200px',
				render: (text: string) => (
					<span>
						{text
							? (eyeShow ? (text?.slice(0, 2) + '****' + (text?.length === 8 ? text?.slice(6) : text?.slice(5))) : text)
							: ''}
					</span>
				)
			}
		] : [])
	]
}
export { config, getColumns }
