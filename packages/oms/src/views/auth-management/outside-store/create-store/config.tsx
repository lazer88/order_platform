import { getTreesFromUsageScenario } from '@/api/system/line-config'
import { Schema } from '@/components/form-render'
import { REG_EXP } from '@/const'
// 查询公司
export interface CompanyProps {
	id: number
	name: string
	children?: CompanyProps[]
}
// const companyList = await new Promise<CompanyProps[]>(resolve => {
// 	getTreesFromUsageScenario({ rangeType: 1 })
// 		.then(({ data }) => {
// 			resolve(data)
// 		})
// 		.catch(() => {
// 			resolve([])
// 		})
// })

export const getSchema = (companyOptions:CompanyProps[]) => {
	const schema: Schema = {
		type: 'object',
		column: 1,
		labelCol: 4,
		fieldCol: 20,
		displayType: 'row',
		properties: {
			warehouseName: {
				type: 'string',
				title: '仓库名称',
				placeholder: '请输入仓库名称',
				max: 32,
				rules: [
					{
						required: true,
						message: '仓库名称不能为空'
					}
				]
			},
			warehouseCode: {
				type: 'string',
				title: '仓库代码',
				placeholder: '请输入仓库代码',
				max: 16,
				rules: [
					{
						required: true,
						message: '仓库代码不能为空'
					}
				]
			},
			address: {
				className: 'ant-form-item-address',
				type: 'object',
				title: '地址',
				widget: 'my_address',
				rules: [{ required: true, message: '' }]
			},
			consigneeName: {
				type: 'string',
				title: '收货人姓名',
				placeholder: '请输入收货人姓名',
				max: 16,
				rules: [
					{
						required: true,
						message: '姓名不能为空'
					}
				]
			},
			consigneePhoneNumber: {
				type: 'string',
				title: '收货人电话',
				placeholder: '请输入收货人电话',
				rules: [
					{
						required: true,
						validator: (_: object, value) => {
							if (!value) {
								throw new Error('请输入手机号或固话')
							} else if (!(REG_EXP[1].test(value) || REG_EXP[2].test(value))) {
								throw new Error('格式不正确请检查')
							} else {
								return true
							}
						}
					}
				]
			},
			authCompany: {
				type: 'array',
				widget: 'treeSelect',
				title: '授权销售公司',
				placeholder: '请选择授权销售公司',
				props: {
					allowClear: true,
					showSearch: true,
					treeCheckable: true,
					popupMatchSelectWidth: 360,
					maxTagCount: 1,
					showCheckedStrategy: 'SHOW_ALL',
					treeCheckStrictly: true,
					treeData: companyOptions,
					treeNodeFilterProp: 'name',
					fieldNames: {
						label: 'name',
						value: 'id',
						children: 'children'
					}
				},
				rules: [
					{
						required: true,
						message: '请选择授权销售公司'
					}
				]
			}
		}
	}
	return schema
}
