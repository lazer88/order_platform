import modules from './index.module.scss'
import { EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
import { FormDatasColumns } from '@/views/auth-management/common-components/form-detail';
export const getColumns = (
	phoneShow: boolean,
	setPhoneShow: { readonly on: () => void; readonly off: () => void; readonly toggle: () => void }
) => {
	const columns: FormDatasColumns = [
		{
			value: 'name',
			label: '仓库名称:',
			span: 24
		},
		{
			value: 'warehouseCode',
			label: '仓库编码:',
			span: 24
		},
		{
			value: 'detailedAddress',
			label: '地址信息:',
			span: 24,
			render: (detailedAddress, rocord) => {
				return `${rocord?.provinceName ?? ''}${rocord?.cityName ?? ''}${rocord?.areaName ?? ''}${rocord?.townName ?? ''
					}${detailedAddress ?? ''}`
			}
		},
		{
			value: 'consigneeName',
			label: '收货人姓名:',
			span: 24
		},
		{
			value: 'consigneePhoneNumber',
			label: '收货人电话:',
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
			value: 'outletsName',
			label: '授权销售公司:',
			span: 24,
			render: outletsName => {
				return (
					<div className={modules.categoryBox}>
						<div className={modules.categoryItem}>
							{outletsName}
						</div>
					</div>
				)
			}
		}
	]
	return columns
}
