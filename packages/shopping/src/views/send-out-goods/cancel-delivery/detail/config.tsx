import { ColumnsType } from 'antd/es/table'
import { ICommodityDetail } from './interface'

export const getDetailColumns = () => {
	const columns: ColumnsType<ICommodityDetail> = [
		{
			title: '序号',
			width: 80,
			dataIndex: 'index',
			fixed: 'left',
			render: (value: string, record: ICommodityDetail, index: number) => <>{index + 1}</>
		},
		{
			title: '发货单号',
			dataIndex: 'a',
			width: 180
		},
		{
			title: '发货计划明细行号',
			dataIndex: 'b',
			width: 180
		},
		{
			title: '明细行状态',
			dataIndex: 'c',
			width: 150
		},
		{
			title: '发货基地',
			dataIndex: 'd',
			width: 180
		},
		{
			title: '型号',
			dataIndex: 'e',
			width: 180
		},
		{
			title: '商品编码',
			dataIndex: 'f',
			width: 180
		},
		{
			title: '商品数量',
			dataIndex: 'g',
			width: 150
		},
		{
			title: '销售单号',
			dataIndex: 'h',
			width: 180
		},
		{
			title: '已下达数量',
			dataIndex: 'i',
			width: 150
		},
		{
			title: '已排车数量',
			dataIndex: 'j',
			width: 150
		},
		{
			title: '已发货数量',
			dataIndex: 'k',
			width: 150
		},
		{
			title: '已取消数量',
			dataIndex: 'l',
			width: 150
		},
		{
			title: '可取消数量',
			dataIndex: 'm',
			width: 150
		},
		{
			title: '本次申请数量',
			dataIndex: 'n',
			width: 180
		}
	]
	return columns
}

export const getFailReasonColumns = () => {
	const columns = [
		{ title: '发货计划明细行号', dataIndex: 'a' },
		{ title: '型号', dataIndex: 'b' },
		{ title: '失败原因', dataIndex: 'c' }
	]
	return columns
}
