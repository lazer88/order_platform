import { hideNumber } from '@/utils/common'
import { FormDatasColumns } from '../../common-components/form-detail'
import modules from './index.module.scss'
import { EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
export const getColumns = (
	phoneShow: boolean,
	setPhoneShow: { readonly on: () => void; readonly off: () => void; readonly toggle: () => void }
) => {
	const columns: FormDatasColumns = [
		{
			value: 'warehouseName',
			label: '仓库名称：',
			span: 24
		},
		{
			value: 'warehouseCode',
			label: '仓库代码：',
			span: 24
		},
		{
			value: 'detailedAddress',
			label: '地址信息：',
			span: 24,
			render: (detailedAddress, rocord) => {
				return `${rocord?.provinceName ?? ''}${rocord?.cityName ?? ''}${rocord?.areaName ?? ''}${
					rocord?.townName ?? ''
				}${detailedAddress ?? ''}`
			}
		},
		{
			value: 'consigneeName',
			label: '收货人姓名：',
			span: 24
		},
		{
			value: 'consigneePhoneNumber',
			label: '收货人电话：',
			span: 24,
			render: value => {
				return (
					<div>
						<span style={{ marginRight: '10px' }}>{value}</span>
						{phoneShow ? (
							<EyeInvisibleOutlined onClick={setPhoneShow.off} />
						) : (
							<EyeOutlined onClick={setPhoneShow.on} />
						)}
					</div>
				)
			}
		},
		{
			value: 'salesCompanyResponseVOS',
			label: '授权销售公司：',
			span: 24,
			render: salesCompanyResponseVOS => {
				return (
					<div className={modules.categoryBox}>
						{salesCompanyResponseVOS?.map((item: { outletsName: string }, index: number) => {
							return (
								<div key={index} className={modules.categoryItem}>
									{item.outletsName}
								</div>
							)
						})}
					</div>
				)
			}
		}
	]
	return columns
}
