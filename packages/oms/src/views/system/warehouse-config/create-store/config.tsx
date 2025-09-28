import { Schema } from '@/components/form-render'
import { REG_EXP } from '@/const'

import warningIcon from '@/assets/images/icons/warning.png'
import { getTreesFromUsageScenario } from '@/api/system/line-config'
import DictHandler, { ObjectMapStructure } from '@/utils/dict.handler'
const dict = await DictHandler(
	`order_company_warehouse_info,`,
	{
		structure: ObjectMapStructure
	}
)
export const getMessage = (val: string) => (
	<>
		<img style={{ width: '12px', height: '12px', marginRight: '4px', marginTop: '-2px' }} src={warningIcon} />
		<span style={{ fontSize: '12px' }}>{val}</span>
	</>
)
interface CompanyProps {
	id: number
	name: string
	children?: CompanyProps[]
}
const companyList = await new Promise<CompanyProps[]>(resolve => {
	getTreesFromUsageScenario({ rangeType: 1 })
		.then(({ data }) => {
			resolve(data)
		})
		.catch(() => {
			resolve([])
		})
})
export const schema: Schema = {
	type: 'object',
	column: 1,
	labelWidth: 115,
	displayType: 'row',
	properties: {
		name: {
			type: 'string',
			title: '仓库名称',
			placeholder: '请输入仓库名称',
			rules: [
				{
					required: true,
					validator: (_: object, value) => !!value,
					message: getMessage('仓库名称不能为空')
				}
			],
			max: 32
		},
		warehouseCode: {
			type: 'string',
			title: '仓库编码',
			widget: 'select',
			placeholder: '请输入仓库编码',
			rules: [
				{
					required: true,
					validator: (_: object, value) => !!value,
					message: getMessage('仓库编码不能为空')
				}
			],
			max: 32,
			props: {
				options: dict?.map?.order_company_warehouse_info?.map(v => ({ ...v, label: v.value, })) ?? [],
				allowClear: true,
			}
		},
		address: {
			type: 'html',
			title: '地址信息',
			widget: 'my_address',
			required: true,
			rules: [
				{
					required: true,
					validator: (_: object, value) => !!(value?.code && value.detail && value?.code?.length === 4),
					message: getMessage('地址信息不完整，请补充')
				}
			]
		},
		consigneeName: {
			type: 'string',
			title: '收货人姓名',
			placeholder: '请输入收货人姓名',
			rules: [
				{
					required: true,
					validator: (_: object, value) => !!value,
					message: getMessage('姓名不能为空')
				}
			],
			max: 16
		},
		consigneePhoneNumber: {
			type: 'string',
			title: '收货人电话',
			placeholder: '请输入收货人电话',
			rules: [
				{
					required: true,
					validator: (_: object, value) => !!value,
					message: getMessage('请输入手机号')
				},
				{
					validator: (_: object, value) => !value || REG_EXP[1].test(value),
					message: getMessage('格式不正确，请检查')
				}
			],
		},
		authCompany: {
			type: 'array',
			widget: 'treeSelect',
			title: '授权销售公司',
			placeholder: '请选择授权销售公司',
			rules: [
				{
					required: true,
					validator: (_: object, value) => !!value,
					message: getMessage('请选择授权销售公司')
				}
			],
			required: true,
			props: {
				allowClear: true,
				showSearch: true,
				// treeCheckable: true,
				// maxTagCount: 1,
				// showCheckedStrategy: 'SHOW_ALL',
				// treeCheckStrictly: true,
				popupMatchSelectWidth: 360,
				treeData: companyList,
				treeNodeFilterProp: 'name',
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				}
			}
		}
	}
}
