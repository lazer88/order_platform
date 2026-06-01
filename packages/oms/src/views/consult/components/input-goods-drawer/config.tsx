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
			width: 70,
			render: (_, record, index) => {
				return index + 1
			}
		},
		{
			title: '操作',
			width: 90,
			render: (_, record, index) => {
				const isSpareParts = record?.templateType === 4
				return (
					<Typography.Link
						type="danger"
						disabled={isSpareParts}
						onClick={() => {
							if (isSpareParts) return
							delFn?.(index)
						}}
					>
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
			dataIndex: 'categoryNamePath',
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
			dataIndex: 'commodityCode',
			render: (_, record, index) => {
				return (
					<Form.Item
						name={[index, 'commodityCode']}
						rules={[
							{
								validator(rule, value, callback) {
									let regex = /^[A-Za-z0-9-_]+$/
									if (!value && record?.consultType == 7)
										return Promise.reject(new Error('请输入商品编码'))
									if (!regex.test(value)) return Promise.reject(new Error('支持英文、数字、-、_'))
									return Promise.resolve()
								}
							}
						]}
					>
						<Input placeholder="请输入商品编码" max={100} />
					</Form.Item>
				)
			}
        },
        ...type == 'futures'? [        {
			title: '采购编码',
            dataIndex: 'commodityCode',
            width: 200,
			render: (_: string, record: any, index: number) => {
				return (
					<Form.Item
						className={modules['drawer-category-select']}
						name={[index, 'purchaseCode']}
						rules={[
							{
								validator: (_: any, value: string) => {
                                    const reg = /[^a-zA-Z0-9]/g
                                    const ifRequired = ['工程辅材','专用工具'].includes(form.getFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'categoryNamePath']).split('/')?.[0])
									if (
										!value && ifRequired
									) {
										return Promise.reject('请输入采购编码')
									} else if (value && reg.test(value)) {
										return Promise.reject('支持英文、数字')
									}
                                    const values = form.getFieldValue(INPUT_GOODS_FORM_LIST_KEY)
									const hasRepeatValue = values.some(
										(i: any, idx: number) => idx !== index && i.purchaseCode === value
									)
									if (hasRepeatValue && value) {
										return Promise.reject('采购编码重复')
									}
									return Promise.resolve()
								}
							}
						]}
					>
						<Input
							className={modules['drawer-category-select']}
							placeholder="请输入采购编码"
							maxLength={100}
						/>
					</Form.Item>
				)
			}
		},
        ]: [],
		{
			title: '单位',
			width: 200,
			dataIndex: 'unit',
			render: (_, record, index) => {
				return (
					<Form.Item
						name={[index, 'unit']}
						rules={[
							{
								validator: (_: any, value: string) => {
									if (value && REG_EXP[4].test(value)) {
										return Promise.reject(`仅支持中文`)
									}
									return Promise.resolve()
								}
							}
						]}
					>
						<Input maxLength={100} placeholder="请输入单位" />
					</Form.Item>
				)
			}
		},
		{
			title: '供货期(天)',
			width: 90,
			dataIndex: 'deliveryPeriod',
			render: (_, record, index) => {
				return (
					<Form.Item
						className={modules['drawer-category-select']}
						name={[index, 'deliveryPeriod']}
						rules={[
							{
								validator(rule, value, callback) {
									if (!value) return Promise.reject(new Error('请输入供货期'))
									if (value < 1) return Promise.reject(new Error('供货期天数最小1'))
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
