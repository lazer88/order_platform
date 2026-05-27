import { Typography, Cascader, Form, Input, InputNumber, Select, Space, Tooltip } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { FormInstance } from '@shared/deps/antd'
import { get } from '@shared/deps/lodash'
import modules from './index.module.scss'
import { REG_EXP } from '@/const'

export const INPUT_GOODS_FORM_LIST_KEY = 'goods'

const handleSetCategoryType = (form: FormInstance, index: number, type: boolean) => {
	form.setFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'isInput'], type)
}

export const inputDrawerColumns = (params: {
	form: FormInstance
	delFn: Function
	cateOptions?: any
    dict?: any
    type: string
}): ColumnsType<any> => {
	const { delFn, dict, form, cateOptions, type } = params
	return [
		{
			title: '序号',
			width: 90,
			render: (_, record, index) => {
				return index + 1
			}
		},
		{
			title: '操作',
			width: 90,
			render: (_, record, index) => {
				return (
					<Typography.Link type="danger" onClick={() => delFn?.(index)}>
						删除
					</Typography.Link>
				)
			}
		},
		{
			title: (
				<div>
					<span style={{ color: '#F03C3C' }}>*</span>商品类目
				</div>
			),
			dataIndex: 'categoryPathName',
			width: 400,
			render: (text, record, index) => {
				return text
			}
		},
		{
			title: '商品型号',
			width: 200,
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			width: 200,
			dataIndex: 'commodityCode'
        },
        {
			title: '采购编码',
			width: 200,
			dataIndex: 'purchaseCode'
        },
		{
			title: '单位',
			width: 200,
			dataIndex: 'unit'
		},
		{
			title: '供货期(天)',
			width: 170,
			dataIndex: 'deliveryPeriod',
			render: (_, record, index) => {
				return (
					<Form.Item
						className={modules['drawer-category-select']}
						name={[index, 'deliveryPeriod']}
						rules={[
							{
								validator(rule, value, callback) {
									// if (!value) return Promise.reject(new Error('请输入供货期'))
									if (value && value < 1) return Promise.reject(new Error('供货期天数最小1'))
									return Promise.resolve()
								}
							}
						]}
					>
						<InputNumber
							className={modules['drawer-category-select']}
							placeholder="请输入供货期"
							min={1}
							max={9999}
							precision={0}
						/>
					</Form.Item>
				)
			}
		},
		{
			title: '咨询子单号',
			width: 200,
			dataIndex: 'consultationCode'
		}
	]
}
