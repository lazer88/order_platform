import { ColumnsType } from '@shared/deps/antd'
import { Tooltip } from '@shared/deps/antd'

const goodsColumn = (): ColumnsType<any> => {
	return [
		{
			title: '序号',
			render: (_, record, index) => {
				return index + 1
			}
		},
		{
			title: '商品类目',
			dataIndex: 'categoryNamePath',
			width: 600,
			ellipsis: {
				showTitle: false
			},
			render: v => <Tooltip title={v}>{v}</Tooltip>
		},
		{
			title: '商品型号',
			width: 200,
			dataIndex: 'commodityModel',
			render: v => v || '--'
		},
		{
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			render: v => v || '--'
		},
		{
			title: '咨询单号',
			width: 200,
			dataIndex: 'consultationCode',
			render: v => v || '--'
		}
	]
}

export { goodsColumn }
