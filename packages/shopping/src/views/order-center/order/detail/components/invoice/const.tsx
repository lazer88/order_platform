import OverLine from '@/components/overLine'
import { FormDatas, FormDatasColumns } from '../common'

export const getOppColumns = (dict: Record<string, any>) => {
	console.log('dict', dict)

	const oppColumns: FormDatasColumns = [
		{
			value: 'invoiceType',
			label: '发票类型：',
			span: 8,
			render: (value: string) => dict?.finance_invoice_type[value]
		},
		{
			value: 'invoiceTitle',
			label: '发票抬头：',
			span: 8
		},
		{
			value: 'taxpayerCode',
			label: '纳税人识别号：',
			span: 8
		},
		{
			value: 'ticketCollector',
			label: '收票人：',
			span: 8
		},
		{
			value: 'contactPhone',
			label: '联系电话：',
			span: 8
		},
		{
			value: 'invoiceEmail',
			label: '收票邮箱：',
			span: 8
		},
		{
			value: 'address',
			label: '收票地址：',
			span: 24,
			render: (value: string, record: any) => {
				return (
					<OverLine overLine={1}>
						{record?.provinceName
							? record?.provinceName + record?.cityName + record?.areaName + record?.detailAddress
							: '--'}
					</OverLine>
				)
			}
		}
	]
	return oppColumns
}
