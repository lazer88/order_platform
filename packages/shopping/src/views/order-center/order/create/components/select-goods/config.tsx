import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '@/components/form-render/interface'
import { Popover } from '@shared/deps/antd'
import modules from '../../index.module.scss'
export type opptyType = {
	commodityCustomType: number
	commodityKey: any
	propertyList: any
	model: string
	code: string
	attribute: string
	status: number
	productionCode?: string
}

export const getColumns = (dict: any) => {
	const columns: ColumnsType<opptyType> = [
		{
			title: '序号',
			width: 60,
			align: 'center',
			dataIndex: 'id',
			render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
		},
		{
			title: '商品型号',
			dataIndex: 'model',
			render: text => (text ? text : '--')
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			render: text => (text ? text : '--')
		},
		{
			title: '规格',
			width: 140,
			ellipsis: { showTitle: true },
			dataIndex: 'displayName',
			render: (displayName, record) => {
				let txt = record.propertyList
					?.map((v: { name: string; value: string }) => {
						return v.name + '：' + v.value
					})
					.join('；')
				return displayName ? (
					<Popover
						content={
							<div className={modules.displayName}>
								<div>{displayName}</div>
								<span>{txt}</span>
							</div>
						}
						placement="topLeft"
					>
						{displayName}
					</Popover>
				) : (
					<div>--</div>
				)
			}
		},
		{
			title: '是否标品',
			dataIndex: 'attribute',
			render: text => text && dict?.commodity_attribute[text]
		},
		{
			title: '是否定制',
			dataIndex: 'commodityCustomType',
			render: text => text && dict?.shopping_cart_commodity_custom_type[text]
		}
	]
	return columns
}
