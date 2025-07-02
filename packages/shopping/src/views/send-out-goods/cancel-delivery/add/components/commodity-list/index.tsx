import { WidgetProps } from '@/components/form-render'
import TableConfig from '@/components/table-config'
import { FC, useState } from 'react'
import { getCommodityColumns } from './config'

const CommodityList: FC<WidgetProps> = (props: WidgetProps) => {
	const { value } = props
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	return (
		<div style={{ maxWidth: '100%', overflow: 'hidden' }}>
			<TableConfig
				dataSource={[
					{
						a: 'TradeCode21',
						b: 'TradeCode21',
						c: '待提货',
						d: 'N50-珠海基地',
						e: 'CE611SKMQKM-G',
						f: '编码',
						g: '100',
						h: '单号',
						l: '100',
						i: '0',
						j: '0',
						k: '10',
						m: '90',
						n: '100'
					}
				]}
				columns={getCommodityColumns()}
				scroll={{ x: 1500 }}
				rowSelection={{
					type: 'checkbox',
					selectedRowKeys,
					onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
						setSelectedRowKeys(selectedRowKeys)
					}
				}}
			/>
		</div>
	)
}

export default CommodityList
