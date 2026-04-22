import { Schema } from '@/components/form-render'
import HeaderForm from '@/components/header-form'
import { TabsProps } from '@shared/deps/antd'
import Contract from '../contract/index'
import Wporder from '../wp-order'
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
	const schema3: Schema = {
		saleOrderCode: {
			type: 'string',
			title: '网批订单号',
			placeholder: '请输入网批订单号',
			props: {
				allowClear: true,
				maxLength: 20
			}
		},
		merchantName: {
			type: 'string',
			title: '商家名称',
			placeholder: '请输入商家名称',
			props: {
				allowClear: true,
				maxLength: 20
			}
		},
		projectName: {
			type: 'string',
			title: '工程项目名称',
			placeholder: '请输入工程项目名称',
			props: {
				allowClear: true,
				maxLength: 20
			}
		},
		projectCode: {
			type: 'string',
			title: '工程单号',
			placeholder: '请输入工程单号',
			props: {
				allowClear: true,
				maxLength: 20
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
	} else if (type === 3) {
		return schema3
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
		...(getBtnJurisdiction('/home/rebate')
			? [
					{
						label: '返利专区',
						key: '9',
						children: (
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
						)
					}
			  ]
			: []),
		...(getBtnJurisdiction('/home/wp-order')
			? [
					{
						label: '网批订单',
						key: '10',
						children: (
							<HeaderForm
								colon={false}
								hasDivider={false}
								schema={schema(3)}
								submit={(e: any) => {
									setState?.(e)
								}}
								reset={() => resetState?.()}
								disabled={!getBtnJurisdiction('/home/wp-order')}
								ref={formRef}
							/>
						)
					}
			  ]
			: [])
	]
}

export { items }
