import { Descriptions, Form, Space, Table, Tooltip } from '@shared/deps/antd'
import TitleBar from '@/components/title-bar'
import { downloadFileFromUrl, getDictInfo, showFileStringByLength, showStringByLength } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { STRUCTURE } from '@/utils/dict.handler'
import { ColumnsType } from '@shared/deps/antd'
import SensitiveData from './sensitive-data'
import { ExclamationCircleOutlined, DownloadOutlined } from '@ant-design/icons'

type props = {
	tableData: any
}
export interface DataType {
	id: number
	consigneeName: string
	consigneePhoneNumber: string
	provinceName: number
	cityName: string
	areaName: string
	idCardNumber: number
	licensePlateNumber: number
	pickupTime: number
	selfPickupFile: string
	[key: string]: string | number
}
const dict = await getDictInfo('order_delivery_method,order_delivery_type', false, STRUCTURE.OBJECT_MAP)
export default function index(props: props) {
	const { tableData } = props
	const column1 = (num: number) => {
		return [
			{
				title: '姓名',
				dataIndex: 'consigneeName',
				render: (text: string) => <>{showStringByLength(text, 5)}</>
			},
			{
				title: '手机号码',
				dataIndex: 'consigneePhoneNumber',
				render: (text: number, record: DataType) => (
					<SensitiveData dataIndex={'consigneePhoneNumber'} record={record} />
				)
			},
			...(num == 2
				? [
						{
							title: '身份证号码',
							dataIndex: 'idCardNumber',
							render: (text: number, record: DataType) => (
								<SensitiveData dataIndex={'idCardNumber'} record={record} />
							)
						}
				  ]
				: []),
			{
				title: '详细地址',
				dataIndex: 'provinceName',
				render: (text: string, record: DataType) => (
					<>
						{record?.provinceName}
						{record?.cityName}
						{record?.areaName}
						<Space>
							{<SensitiveData dataIndex={'detailedAddress'} record={record} />}
							{tableData?.isDisplayRiskIcon && (
								<Tooltip placement="top" title="当前收货地址与销司小库接近，请注意识别">
									<ExclamationCircleOutlined style={{ color: 'red' }} />
								</Tooltip>
							)}
						</Space>
					</>
				)
			}
		]
	}
	const column2 = [
		{
			title: '姓名',
			dataIndex: 'consigneeName',
			render: (text: string) => <>{showStringByLength(text, 5)}</>
		},
		{
			title: '手机号码',
			dataIndex: 'consigneePhoneNumber',
			render: (text: number, record: DataType) => (
				<SensitiveData dataIndex={'consigneePhoneNumber'} record={record} />
			)
		},
		{
			title: '身份证号码',
			dataIndex: 'idCardNumber',
			render: (text: number, record: DataType) => <SensitiveData dataIndex={'idCardNumber'} record={record} />
		},
		{
			title: '车牌号',
			dataIndex: 'licensePlateNumber',
			render: (text: string, record: DataType) => (
				<SensitiveData dataIndex={'licensePlateNumber'} record={record} />
			)
		}
	]
	const columnsConfig: { [key: number]: ColumnsType<DataType> } = {
		1: column1(1), // 小库
		2: column1(2), // 工地
		3: column2 // 自提
	}
	const getShowByValue = (value: string) => {
		let arr: any = []
		if (value?.length > 0) {
			arr = JSON.parse(value)
		}
		return arr?.[0]?.fileName ? (
			<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
				<span
					style={{ marginLeft: ' 6px', color: '#503fa6' }}
					onClick={() => arr && downloadFileFromUrl(arr?.[0].fileUrl, arr?.[0].fileName || '')}
				>
					{arr?.[0]?.fileName}
					<DownloadOutlined />
				</span>
			</span>
		) : (
			'/'
		)
	}

	return (
		<div style={{ marginBottom: '16px' }}>
			<TitleBar label="配送信息" />
			<Descriptions column={4} style={{ marginLeft: 45, marginTop: 16 }}>
				<Descriptions.Item label="配送类型">
					<span
						style={{
							color: ' #503fa6',
							backgroundColor: '#f5f4fb',
							border: '1px solid #d9d7e4',
							padding: '0px 4px'
						}}
					>
						{dict.order_delivery_type[tableData?.deliveryType]}
					</span>
				</Descriptions.Item>
				<Descriptions.Item label="配送方式">
					{dict.order_delivery_method[tableData?.deliveryMethod]}
				</Descriptions.Item>
				{tableData?.deliveryType == 2 && (
					<Descriptions.Item label="直发函">{getShowByValue(tableData?.directFile)}</Descriptions.Item>
				)}
			</Descriptions>
			{tableData && (
				<Table
					scroll={{ x: 1300 }}
					columns={columnsConfig[tableData?.deliveryType]}
					rowKey={record => record?.id}
					dataSource={[tableData]}
					pagination={false}
				/>
			)}
			<Descriptions column={4} style={{ marginLeft: 45, marginTop: 16 }}>
				{tableData?.pickupTime && (
					<Descriptions.Item label="自提时间">
						{dayjs(tableData?.pickupTime).format('YYYY-MM-DD')}
					</Descriptions.Item>
				)}
				{tableData?.deliveryMethod == 2 && (
					<Descriptions.Item label="自提函">{getShowByValue(tableData?.selfPickupFile)}</Descriptions.Item>
				)}
			</Descriptions>
		</div>
	)
}
