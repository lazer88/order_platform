import { ColumnsType, Form, Select } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { Schema, SchemaBase } from '@shared/deps/form-render'
import styles from './index.module.scss'
interface Columns {
	merchantCode: string
	id: number
	commodityId?: number
	commodityModel?: string
	saleOrderCode: number
	commodityCode?: string
	projectName?: string
	projectCode?: string
	purchaseCode?: string
	code: string
	skuModel?: string
	skuCode?: string
	merchantName?: string
	skuModelAbnormalReasonRetail?: string
	skuModelAbnormalReasonProject?: string
	isCustomize?: number
	productSpecificationList?: []
	customize?: any
	displayNameObj?: {
		displayName?: string
		productionCode?: string
		productionCodeId?: number
		commoditySpecifications?: string
	}
	headPerformNum?: number
	attribute: number
	price?: number
	priceType?: number
	productLine?: number
	productionCode?: string
	productionCodeId?: number
	commoditySpecifications?: string
}
const tabColumns = (orderType: string, customizeFn: (e: any) => void, displayNameFn: (e: Partial<Columns>) => void) => {
	const columns: ColumnsType<Partial<Columns>> = [
		{
			fixed: 'left',
			width: 60,
			title: '序号',
			dataIndex: 'index',
			render: (value, record, index) => {
				return index + 1
			}
		},
		...(orderType === '1'
			? []
			: ([
					{
						fixed: 'left',
						width: 150,
						title: '操作',
						render: record => {
							return record?.isCustomize === 1 ? <a onClick={e => customizeFn(record)}>定制</a> : '--'
						}
					}
			  ] as ColumnsType<Partial<Columns>>)),
		{
			width: 120,
			dataIndex: 'saleOrderCode',
			title: '网批订单号',
			render: text => (text ? text : '--')
		},
		{
			width: 120,
			dataIndex: 'projectName',
			title: '工程项目名称',
			render: text => (text ? text : '--')
		},
		...(orderType === '1'
			? []
			: ([
					{
						width: 120,
						dataIndex: 'projectCode',
						title: '工程单号',
						render: text => (text ? text : '--')
					}
			  ] as ColumnsType<Partial<Columns>>)),
		{
			width: 120,
			dataIndex: 'code',
			title: '网批订单行号',
			render: text => (text ? text : '--')
		},
		{
			width: 180,
			dataIndex: 'skuModel',
			title: '型号',
			render: (text, record) =>
				text ? (
					<div className={styles.skuModel}>
						{(record?.skuModelAbnormalReasonRetail || record?.skuModelAbnormalReasonProject) && (
							<span>{record?.skuModelAbnormalReasonRetail || record?.skuModelAbnormalReasonProject}</span>
						)}
						<div>{text}</div>
					</div>
				) : (
					'--'
				)
		},
		{
			width: 120,
			dataIndex: 'productSpecificationList',
			title: '商品规格',
			render: (value, record, index) => {
				return value ? (
					<Form.Item name={[index, 'displayName']}>
						<Select
							placeholder="请选择"
							options={value?.map((v: { id: number; productionCodeId: number; displayName: any }) => ({
								...v,
								value: v.productionCodeId || v.id,
								label: v.displayName
							}))}
							onChange={(e, option: any) => {
								console.log(e, option, record)
								displayNameFn({
									...record,
									displayNameObj: {
										displayName: option?.displayName,
										productionCode: option?.productionCode || option?.code,
										productionCodeId: e,
										commoditySpecifications: JSON.stringify(
											option?.propertyList?.map(
												(v: { propertyName: any; propertyValue: any }) => ({
													...v,
													name: v.propertyName,
													value: v.propertyValue
												})
											)
										)
									}
								})
							}}
						></Select>
					</Form.Item>
				) : (
					'--'
				)
			}
		},
		{
			width: 120,
			dataIndex: 'skuCode',
			title: '商品编码',
			render: text => (text && orderType === '1' ? text : '--')
		},
		{
			width: 120,
			dataIndex: 'attribute',
			title: '商品属性',
			render: text =>
				text ? (
					<span style={{ fontWeight: 'bold', color: text === 1 ? '#503FA6' : '#F1761C' }}>
						{text === 1 ? '标准' : '非标'}
					</span>
				) : (
					'--'
				)
		},
		{
			width: 120,
			dataIndex: 'isCustomize',
			title: '定制属性',
			render: text => (orderType === '1' ? '非定制' : '--')
		},
		{
			width: 120,
			dataIndex: 'headPerformNum',
			title: '数量'
		},
		{
			width: 120,
			dataIndex: 'merchantName',
			title: '商家名称'
		},
		{
			width: 120,
			dataIndex: 'createdTime',
			title: '创建时间',
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
	]
	return columns
}

export { tabColumns }
export type { Columns }
