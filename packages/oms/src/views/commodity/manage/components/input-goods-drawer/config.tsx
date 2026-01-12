import { Button, Cascader, Form, Input, InputNumber, Typography, Space, Tooltip } from '@shared/deps/antd'
import { ColumnsType, FormInstance } from '@shared/deps/antd'
import { QuestionCircleFilled, EditOutlined } from '@ant-design/icons'
import { get } from '@shared/deps/lodash'
import modules from './index.module.scss'
import { REG_EXP } from '@/const'

export const INPUT_GOODS_FORM_LIST_KEY = 'goods'

const handleSetCategoryType = (form: FormInstance, index: number, type: boolean) => {
    form.setFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'isInput'], type)
    type ? form.setFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'category'], undefined)
    : form.setFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'categoryNamePath'], undefined)
}

export const inputDrawerColumns = (params: {
	form: FormInstance
	delFn: Function
	cateOptions?: any
	dict?: any
}): ColumnsType<any> => {
	const { delFn, dict, form, cateOptions } = params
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
			width: 70,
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
			dataIndex: 'category',
			width: 380,
			render: (_, record, index) => {
				return (
					<Form.Item
						shouldUpdate={(prevValue, curValue) => {
							const prevInput = get(prevValue, [INPUT_GOODS_FORM_LIST_KEY, index, 'isInput'])
							const curInput = get(curValue, [INPUT_GOODS_FORM_LIST_KEY, index, 'isInput'])
							return prevInput !== curInput
						}}
					>
						{() => {
							const isInput = form.getFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'isInput'])
							return (
								<div className={modules['drawer-category']}>
									{isInput ? (
										<Form.Item
											className={modules['drawer-category-select']}
											name={[index, 'categoryNamePath']}
											rules={[
												{
													validator: (_, values: string) => {
														if (!values) {
															return Promise.reject('请输入商品类目')
														}
														const arr = values?.split('/')
														if (
															arr?.length !== 3 ||
															(arr?.length === 3 && arr.some(i => i === ''))
														) {
															return Promise.reject('未包含全部三级类目')
														}
														if (REG_EXP[6].test(values)) {
															return Promise.reject(
																'请输入中文、大小写字母、数字、标点符号或特殊符号！'
															)
														}
														return Promise.resolve()
													}
												}
											]}
										>
											<Input
												placeholder="请输入商品类目"
                                                maxLength={100}
												onChange={value => {
													form.setFieldValue(
														[INPUT_GOODS_FORM_LIST_KEY, index, 'isSecondType'],
														value.target.value?.split('/')?.[0] == '二类末端'
													)
												}}
												suffix={
													<div
														className={modules['drawer-primary-color']}
														onClick={() => handleSetCategoryType(form, index, false)}
													>
														恢复选择
													</div>
												}
											/>
										</Form.Item>
									) : (
										<>
											<Form.Item
												name={[index, 'category']}
												rules={[{ required: true, message: '请选择商品类目' }]}
												className={modules['drawer-category-category']}
											>
												<Cascader
													fieldNames={{
														label: 'name',
														value: 'key',
														children: 'children'
													}}
													onChange={(value, selectedOptions) => {
														form.setFieldValue(
															[INPUT_GOODS_FORM_LIST_KEY, index, 'isSecondType'],
															selectedOptions[0].name == '二类末端'
														)
                                                    }}
                                                    showSearch
													options={cateOptions}
													placeholder="请选择商品类目"
													showCheckedStrategy="SHOW_CHILD"
													displayRender={(label: string[]) => label.join('/')}
												/>
											</Form.Item>
										</>
									)}
									<Form.Item
										hidden
										name={[index, 'isSecondType']}
										initialValue={record.categoryNamePath?.split('/')?.[0] == '二类末端'}
										className={modules['drawer-category-category']}
									>
										<Input />
									</Form.Item>
									<div className={modules['drawer-category-icon-wrapper']}>
										<Tooltip
											color="#ececec"
											getTooltipContainer={node => node?.parentNode as HTMLElement}
											className={modules['drawer-category-tooltip']}
											title={
												<div className={modules['drawer-category-tooltip']}>
													<span>找不到匹配的分类，请点击：</span>
													<span
														className={modules['drawer-primary-color']}
														onClick={() => handleSetCategoryType(form, index, true)}
													>
														自定义
														<EditOutlined />
													</span>
												</div>
											}
										>
											<QuestionCircleFilled className={modules['drawer-category-icon']} />
										</Tooltip>
									</div>
								</div>
							)
						}}
					</Form.Item>
				)
			}
		},
		{
			title: (
				<div>
					<span style={{ color: '#F03C3C' }}>*</span>商品型号
				</div>
			),
			width: 180,
			dataIndex: 'commodityModel',
			render: (_, record, index) => {
				return (
					<Form.Item
						rules={[
							{
								validator: (_: any, value: string) => {
									if (!value) {
										return Promise.reject('请输入商品型号')
									}
									if (!/^[^\s]+(\s+[^\s]+)*$/.test(value)) {
										return Promise.reject('前后不能有空格')
									}
									const reg =
										/[^a-z0-9A-Z\u4e00-\u9fa5',.():;"![\]\\{}<>=?$，。《》【】（）：；…“”、？！‘’=~@#^+_－¥%&*|/￥——ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹ\- ]/g

									// /(?:^[\￥\da-zA-Z\u4e00-\u9fa5+-~,.();:'"={}<>?!…，。《》【】（）：；“”、？！‘’－—~@#$¥%^&|\/￥\[\]]+?(?:[\ \da-zA-Z\u4e00-\u9fa5+-~,.();:'"={}<>?!…，。《》【】（）：；“”、？！‘’－—~@#$¥\%^&|\/￥\[\]]+[\da-zA-Z\u4e00-\u9fa5+-_~,.();:'"={}<>?!…，。《》【】（）：；“”、？！‘’－—~@#$¥\%^&*|\/￥\[\]])?$)/g
									if (reg.test(value)) {
										return Promise.reject('请输入中英文、数字、标点符号、特殊符号、罗马数字')
									}
									const values = form.getFieldValue(INPUT_GOODS_FORM_LIST_KEY)
									const hasRepeatValue = values.some(
										(i: any, idx: number) => idx !== index && i.commodityModel === value
									)
									if (hasRepeatValue) {
										return Promise.reject('商品型号重复')
									}
									return Promise.resolve()
								}
							}
						]}
						name={[index, 'commodityModel']}
					>
						<Input maxLength={100} placeholder="请输入商品型号" />
					</Form.Item>
				)
			}
		},
		{
			title: '商品编码',
            dataIndex: 'commodityCode',
			render: (_, record, index) => {
				return (
					<Form.Item
						className={modules['drawer-category-select']}
						name={[index, 'commodityCode']}
						rules={[
							{
								validator: (_: any, value: string) => {
									const reg = /[^a-zA-Z0-9-_]/g
									if (
										!value &&
										form.getFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'isSecondType'])
									) {
										return Promise.reject('请输入商品编码')
									} else if (value && reg.test(value)) {
										return Promise.reject('支持英文、数字、-、_')
									}
									const values = form.getFieldValue(INPUT_GOODS_FORM_LIST_KEY)
									const hasRepeatValue = values.some(
										(i: any, idx: number) => idx !== index && i.commodityCode === value
									)
									if (hasRepeatValue && value) {
										return Promise.reject('商品编码重复')
									}
									return Promise.resolve()
								}
							}
						]}
					>
						<Input
							className={modules['drawer-category-select']}
							placeholder="请输入商品编码"
							maxLength={100}
						/>
					</Form.Item>
				)
			}
        },
        {
			title: '采购编码',
            dataIndex: 'commodityCode',
			render: (_, record, index) => {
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
		{
			title: '单位',
			width: 80,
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
			dataIndex: 'deliveryPeriod',
			width: 100,
			render: (_, record, index) => {
				return (
					<Form.Item className={modules['drawer-category-select']} name={[index, 'deliveryPeriod']}>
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
			title: '咨询单号',
			width: 200,
			dataIndex: 'consultationCode',
			render: (data, record, index) => {
				return (
					<Form.Item
						rules={[
							{
								validator: (_, value) => {
									if (REG_EXP[6].test(value)) {
										return Promise.reject('请输入中文、大小写字母、数字、标点符号或特殊符号！')
									}
									return Promise.resolve()
								}
							}
						]}
						name={[index, 'consultationCode']}
					>
						<Input maxLength={20} placeholder="请输入咨询单号" />
					</Form.Item>
				)
			}
		}
	]
}
