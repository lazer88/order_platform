import { ColumnsType } from '@shared/deps/antd'
import { getCompanyLimitApprovalInfo, getProjectLimitApprovalInfo } from '@/api/finance/limit-application'
import { AxiosResponse } from 'axios'
import { TEXT_INFO_FCP } from '@/components/descriptions'
import { formatTime } from '@/utils/common'
import { IResponseData } from '@/interface/api'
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
			width: 500,
			ellipsis: {
				showTitle: false
			},
			render: v => <Tooltip title={v}>{v}</Tooltip>
		},
		{
			title: '商品型号',
			width: 170,
			dataIndex: 'commodityModel',
			render: v => v || '--'
		},
		{
			title: '商品编码',
			width: 170,
			dataIndex: 'commodityCode',
			render: v => v || '--'
		},
		{
			title: '单位',
			dataIndex: 'unit',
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
	// 简要信息
const DETAIL_LIST: { name: string; value: string;  type: number}[] = [
		{ name: '提交人', value: 'submitter', type: 1 },
		{ name: '提交时间', value: 'submittedTime', type: 4 }
	]


export { goodsColumn, DETAIL_LIST }
