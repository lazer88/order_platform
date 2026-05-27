import { ColumnsType } from 'antd/es/table'
import { AllMaterialItem, CommodityItem } from '../../../components/spare-parts-commodity/config'

export const getMaterialColumns = (outRecord: CommodityItem) => {
	return [
		{
			title: '序号',
			dataIndex: 'index',
			width: 60,
			align: 'center',
			render: (_: any, __: any, index: number) => index + 1
		},
		{
			title: '物料名称',
			dataIndex: 'materialName',
			width: 120
		},
		{
			title: '物料编码',
			dataIndex: 'materialCode',
			width: 120,
			render: (text: string) => text || '--'
		},
		{
			title: '单位',
			dataIndex: 'unit',
			width: 60,
			render: (text: string) => text || '--'
		},
		{
			title: '下挂数量',
			dataIndex: 'quantity',
			width: 80,
			render: (text: number, record: AllMaterialItem) => {
				return (
					<div>
						<span>{text}</span> x <span>{outRecord.quantity || '--'}</span>
					</div>
				)
			}
		}
	] as ColumnsType<AllMaterialItem>
}
