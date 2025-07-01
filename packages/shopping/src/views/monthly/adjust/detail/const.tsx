import { downLoadFileFromID, showStringByLength, showFileStringByLength } from '@/utils/common'
import { downloadFile } from '@/api/monthly'
import { FormDatas, FormDatasColumns } from '@/views/order-center/order/detail/components/common'
import { DownloadOutlined } from '@ant-design/icons'

const getShowByValue = (value: any, id: number, type?: string) => {
	return value ? (
		<span style={{ backgroundColor: '#f5f4fb', padding: '2px 6px' }}>
			{showFileStringByLength(value.name, 12)}
			{type == 'noDown' ? (
				''
			) : (
				<span
					style={{ marginLeft: ' 6px', color: '#503fa6' }}
					onClick={() => downLoadFileFromID({ fileId: value.id, adjustId: id }, value.name, downloadFile)}
				>
					<DownloadOutlined />
				</span>
			)}
		</span>
	) : (
		'/'
	)
}
export const getOppColumns = (dict: Record<string, any>, oppData: any, id: number, type?: string) => {
	const oppColumns: FormDatasColumns = [
		{
			value: 'opptyInfoName',
			label: '关联商机：',
			span: 8,
			render: (value: string) => {
				return showStringByLength(value, 16)
			}
		},
		{
			value: 'opptyInfoCode',
			label: '商机编码：',
			span: 8,
			render: (value: string) => {
				return <span>{value}</span>
			}
		},
		{
			value: 'contractInfo',
			label: '合同信息：',
			span: 8,
			render: (value: string) => {
				return <span>{dict?.order_month_plan_adjust_relation_contract_info[value]}</span>
			}
		},
		...(oppData?.contractInfo == 1
			? [
					{
						value: 'contractName',
						label: '关联合同：',
						span: 8,
						render: (value: string) => {
							return showStringByLength(value, 16)
						}
					}
			  ]
			: []),
		...(oppData?.contractInfo == 2
			? [
					{
						value: 'contractFile',
						label: oppData.contractInfo == 2 ? '合同文件：' : '说明文件：',
						span: 8,
						render: (value: any) => getShowByValue(value, id, type)
					}
			  ]
			: [])
	]
	return oppColumns
}
