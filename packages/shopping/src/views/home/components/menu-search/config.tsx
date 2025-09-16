import { Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import { TabsProps } from '@shared/deps/antd'
import Contract from '../contract/index'
import { getBtnJurisdiction } from '@/utils/common'
import Quick from '../quick'

const schema = (type: number) => {
	const schema: Schema = {
		categoryIdList: {
			type: 'array',
			title: '商品类目',
			placeholder: '请选择商品类目',
			widget: 'cascader',
			cellSpan: 2,
			labelWidth: 80,
			props: {
				style: {
					width: '475px'
				},
				allowClear: true,
				multiple: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				options: [],
				showSearch: true,
				displayRender: (label: string[]) => label.join('/'),
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 1
			}
		}
	}
	const schema1: Schema = {
		commodityModelFuzzy: {
			title: '型号',
			placeholder: '请输入型号',
			widget: 'input',
			max: 100,
			props: {
				allowClear: true
			}
		},
		commodityCodeFuzzy: {
			title: '商品编码',
			placeholder: '请输入商品编码',
			widget: 'input',
			max: 100,
			props: {
				allowClear: true
			}
		}
	}
	if (type === 1) {
		return {
			...schema,
			...schema1,
			attributeList: {
				title: '标品/非标',
				widget: 'select',
				labelWidth: 80,
				placeholder: '请选择状态',
				props: {
					mode: 'multiple',
					allowClear: true,

					options: [
						{
							label: '标品',
							value: 1
						},
						{
							label: '非标',
							value: 2
						}
					]
				}
			}
		}
	} else {
		return schema1
	}
}

const items: (setState?: (e: any) => void, resetState?: () => void, formRef?: any) => TabsProps['items'] = (
	setState,
	resetState,
	formRef
) => {
	const handleData = (e: {
		categoryIdList: Array<number[]>
		commodityModelFuzzy: string
		commodityCodeFuzzy: string
	}) => {
		const categoryIdList = e.categoryIdList
			? e.categoryIdList.map((i: number[]) => {
					return i[i.length - 1]
			  })
			: []
		console.log('categoryIdList', { ...e, categoryIdList })
		return {
			...e,
			categoryIdList
		}
	}
	return [
		{
			label: '浏览采购',
			key: '2',
			children: (
				<HeaderForm
					colon={false}
					hasDivider={false}
					schema={schema(1)}
					submit={(e: any) => {
						setState?.(handleData(e))
					}}
					reset={() => resetState?.()}
					disabled={!getBtnJurisdiction('/home/browser')}
					ref={formRef}
				/>
			)
		},
		{
			label: '月计划下单',
			key: '6',
			children: (
				<HeaderForm
					colon={false}
					hasDivider={false}
					schema={schema(2)}
					submit={(e: any) => setState?.(e)}
					reset={() => resetState?.()}
					disabled={!getBtnJurisdiction('/home/monthly-plan')}
					ref={formRef}
				/>
			)
		},
		{
			label: '合同下单',
			key: '7',
			children: <Contract />
		},
		{
			label: '快捷下单',
			key: '8',
			children: <Quick />
		},
		{
			label: '返利专区',
			key: '9',
		    children:
		        <HeaderForm
					colon={false}
					hasDivider={false}
					schema={schema(1)}
					submit={(e: any) => {
						setState?.(handleData(e))
					}}
					reset={() => resetState?.()}
					disabled={!getBtnJurisdiction('/home/rebate')}
					ref={formRef}
				/>
		}
		// {
		// 	label: '返利专区',
		// 	key: '9',
		//     children:
		//         <HeaderForm
		// 			colon={false}
		// 			hasDivider={false}
		// 			schema={schema(1)}
		// 			submit={(e: any) => {
		// 				setState?.(handleData(e))
		// 			}}
		// 			reset={() => resetState?.()}
		// 			disabled={!getBtnJurisdiction('/home/rebate')}
		// 			ref={formRef}
		// 		/>
		// }
	]
}

export { items }
