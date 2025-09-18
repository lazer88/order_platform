import { ColumnsType } from '@shared/deps/antd'
import {
	IAddCommodityCustomerTable,
	IAdjustCoefficientTable,
	IAdjustCustomerTable,
	IAdjustRecordTable,
} from '@/views/finance/price-list/basc-price/view/components/adjust-record/interface'
import { dict } from '@/views/finance/price-list/config'
import { UpOutlined, DownOutlined } from '@ant-design/icons'
import { Typography } from '@shared/deps/antd'

//  调整价格列表
export const getAdjustPriceColumns = (
	openExpandRows: (id: number) => void,
	expandedRows: number[],
	businessClassification: number,
	type: string,
	numConfig: number
) => {
	const columns: ColumnsType<IAdjustRecordTable> = [
		{
			title: '序号',
			width: 80,
			render: (text: string, record: IAdjustRecordTable, index: number) => (
				<>{record?.isOrigin === true ? '' : index + 1}</>
			)
		},
		{
			title: '调整类型',
			dataIndex: 'type',
			width: 120,
			render: (value: string, record: IAdjustRecordTable) => {
				return record?.isOrigin === true ? (
					<span
						style={{
							color: '#503FA6',
							backgroundColor: '#edebf6',
							paddingLeft: '4px',
							paddingRight: '4px',
							border: '1px solid #503FA6'
						}}
					>
						原数据
					</span>
				) : (
					<>
						<span>{dict?.commodity_price_adjust_detail_type?.[value]}</span>
						{(record?.children?.length ?? 0) > 0 && (
							<span
								style={{ cursor: 'pointer', color: '#503FA6', marginLeft: '8px' }}
								onClick={e => openExpandRows(record.id)}
							>
								{expandedRows.includes(record.id) ? <UpOutlined /> : <DownOutlined />}
							</span>
						)}
					</>
				)
			}
		},
		{
			title: '型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (value: string) => <>{value ? value : '--'}</>
		},
		{
			title: '基准价(元)',
			width: 120,
			dataIndex: 'standardPrice',
			hidden: type !== 'approval',
			render: (value: string, record: any, index: number) => {
				return <span>{record?.standardPrice || record?.price}</span>
			}
		},
		{
			title: '返利单价(元)',
			dataIndex: 'rebateUnitPrice',
			render: (value: string) => <>{Number(value)?.toFixed(2)}</>
		},
		{
			title: '返利数量',
			dataIndex: 'rebateNum',
			render: (value: string, record: any,) => {
				const val = Number(numConfig) === 1 ? '不限制' : value
				return val
			}
		},

	]
	return columns
}

//  调整客户列表
export const getAdjustCustomerColumns = (
) => {
	const columns = [
		{
			title: '序号',
			width: 80,
			render: (value: string, record: IAdjustCustomerTable, index: number) => <>{index + 1}</>
		},
		{
			title: '调整类型',
			dataIndex: 'type',
			width: 120,
			render: (value: number) => <>{dict.commodity_price_adjust_detail_type?.[value]}</>
		},
		{
			title: '客户名称',
			dataIndex: 'channelOutletsName'
		}
	]
	return columns
}
