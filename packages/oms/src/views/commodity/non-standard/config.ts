import { getDictInfo } from '@/utils/common'

const options = await getDictInfo('commodity_nonstandard_point_status', false, void 0, true)

export const formInputList = (treeData: any) => ({
	categoryIdList: {
		title: '商品类目',
		widget: 'cascader',
		type: 'array',
		placeholder: '请选择类目',
		span: 12,
		cellSpan: 2,
		props: {
			multiple: true,
			showSearch: true,
			options: treeData,
			fieldNames: {
				label: 'name',
				value: 'key',
				children: 'children'
			},
			style: { width: '100%' },
			showCheckedStrategy: 'SHOW_CHILD',
			maxTagCount: 'responsive',
			displayRender: (label: string[]) => label.join('/')
		}
	},
	statusList: {
		title: '状态',
		widget: 'select',
		labelWidth: 110,
		placeholder: '请选择状态',
		type: 'array',
		props: {
			allowClear: true,
			mode: 'multiple',
			options: options
		}
	},
	time: {
		title: '更新时间',
		type: 'array',
		widget: 'dateRange',
		props: {}
		// hidden: `{{formData.status !== 19}}`
	}
})

export const detailConf = [
	{
		title: '基本信息',
		list: [
			{
				label: '产品大类',
				key: 'categoryBig'
			},
			{
				label: '产品类别',
				key: 'classification'
			},
			{
				label: '产品系列',
				key: 'series'
			},
			{
				label: '产品类型',
				key: 'type'
			},
			{
				label: '产品编码',
				key: 'code'
			},
			{
				label: '产品型号',
				key: 'model'
			},
			{
				label: '品牌',
				key: 'brand'
			},
			{
				label: '单位',
				key: 'unit'
			},
			{
				label: '颜色',
				key: 'color'
			},
			{
				label: '室内机物料编码',
				key: 'indoorMachineCode'
			},
			{
				label: '室外机物料编码',
				key: 'outdoorMachineCode'
			},
			{
				label: '配件物料编码',
				key: 'partCode'
			}
		]
	},
	{
		title: '规格参数',
		list: [
			{
				label: '净重(kg)',
				key: 'netWeight'
			},
			{
				label: '毛重(kg)',
				key: 'grossWeight'
			},
			{
				label: '产品尺寸(宽*深*高)(mm)',
				key: 'size'
			}
		]
	}
]

export const colorConf = new Map([
	['待提交', '#503FA6'],
	['已驳回', '#F03C3C'],
	['待启用', '#F1761C'],
	['已启用', '#45AF2E'],
	['审批中', '#503FA6'],
	['已禁用', '#B0AEB9']
])
