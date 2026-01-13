import React, { useEffect } from 'react'
import { WidgetProps } from '@shared/deps/form-render'
import { Button, Form, Select, Space, Typography } from '@shared/deps/antd'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { PARTICIPATIONMODEMAP } from '@/views/consult/consult-order/futures/config'

export default function index(props: WidgetProps) {
	console.log(props)
	let { dict, value: list } = props
	const normalizeObject = (obj: Record<string, any>) => {
		return obj
			? JSON.stringify(
					Object.keys(obj)
						.sort()
						.reduce((sorted: any, key) => {
							sorted[key] = obj[key]
							return sorted
						}, {})
			  )
			: {}
	}
	return (
		<div>
			<Form.List name="list">
				{(fields, { add, remove }) => {
					console.log(fields)

					return (
						<>
							{fields.map(({ key, name, ...restField }) => (
								<div key={key} style={{ display: 'flex', marginBottom: 8, alignItems: 'baseLine' }}>
									<Form.Item
										{...restField}
										label="关联项目总部参与方式"
										name={[name, 'projectParticipationMode']}
										rules={[{ required: true, message: '请选择' }]}
										style={{ flex: 1, marginRight: '10px' }}
									>
										<Select options={Object.values(PARTICIPATIONMODEMAP)}></Select>
									</Form.Item>
									<Form.Item
										{...restField}
										label="关联商机所属渠道类型"
										name={[name, 'opptyChannelOutletsType']}
										rules={[
											{ required: true, message: '请选择' },
											{
												validator: (_, value) => {
													console.log(list, value, name)
													let obj = normalizeObject(list[name])
													let hasDuplicates = false
													list?.map((item: Record<string, any>) =>
														normalizeObject(item)
													)?.map((item: Record<string, any>, key: number) => {
														if (
															name !== key &&
															JSON.stringify(item) == JSON.stringify(obj)
														) {
															hasDuplicates = true
														}
													})
													return hasDuplicates
														? Promise.reject(new Error('重复商机所属类型'))
														: Promise.resolve()
												}
											}
										]}
										style={{ flex: 1 }}
									>
										<Select options={dict?.map?.channel_company_type ?? []}></Select>
									</Form.Item>
									<Space style={{ marginLeft: '6px' }}>
										{fields?.length > 1 && (
											<Typography.Text
												style={{
													display: 'block',
													cursor: 'pointer',
													width: '40px',
													textAlign: 'center'
												}}
												type="danger"
												onClick={() => remove(name)}
											>
												删除
											</Typography.Text>
										)}

										{fields?.length < 3 && (
											<Typography.Link
												style={{
													display: 'block',
													cursor: 'pointer',
													width: '40px',
													textAlign: 'center'
												}}
												onClick={() => add()}
											>
												添加
											</Typography.Link>
										)}
									</Space>
								</div>
							))}
						</>
					)
				}}
			</Form.List>
		</div>
	)
}
