import { Schema } from '@/components/form-render/interface'
import type { MenuProps } from '@shared/deps/antd'

const menuItems: MenuProps['items'] = [
	{
		label: '基础信息',
		key: 4
	},
	{
		label: '商品组图',
		key: 5
	},
	{
		label: '基础信息&组图',
		key: 6
	}
]

const headerFormdata: any = (dict: any, cateOptions: any) => ({
	brandAllLike: {
		// hidden: key !== '1',
		type: 'string',
		title: '品牌',
		placeholder: '请输入品牌',
		max: 20
	},
	modelAllLike: {
		type: 'string',
		title: '型号',
		placeholder: '请输入型号',
		max: 100
	},
	codeAllLike: {
		type: 'string',
		title: '商品编码',
		placeholder: '请输入商品编码',
		max: 100
	},
	status: {
		type: 'array',
		title: '状态',
		placeholder: '请选择状态',
		widget: 'select',
		props: {
			mode: 'multiple',
			allowClear: true,
			
			options: dict.map.commodity_shelf_status,
			optionFilterProp: 'label'
		}
	},
	// 12
	categoryIdList: {
		type: 'array',
		title: '类目',
		labelCol: 4,
		placeholder: '请选择类目',
		widget: 'cascader',
		span: 12,
		props: {
			multiple: 'multiple',
			allowClear: true,
			options: cateOptions,
            showSearch: true,
			fieldNames: {
				label: 'name',
				value: 'key'
			},
			showCheckedStrategy: 'SHOW_CHILD',
			maxTagCount: 'responsive',
			displayRender: (label: string[]) => label.join('/'),
			style: {
				width: '100%'
			}
		}
	},
	pictureSource: {
		type: 'string',
		title: '图片来源',
		placeholder: '请选择图片来源',
		widget: 'select',
		props: {
			allowClear: true,
			
			options: dict?.map?.commodity_shelf_picture_source
		}
	},
	createdByName: {
		type: 'string',
		title: '创建人',
		placeholder: '请输入创建人',
		max: 100
	}
})
export { headerFormdata, menuItems }
