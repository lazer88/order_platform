import React, { useEffect, useState, useRef, useImperativeHandle } from '@shared/deps/react'
import { FormInstance, Schema } from '@/components/form-render'
import { Button, Table, Form, Space, Select } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import FormRender from '@/components/form-render'
import modules from './choose-customer.module.scss'
import { Item } from './choose-customer'
import { showStringByLength } from '@/utils/common'
import reactBus from '@/utils/react-bus'
type state = {
	size: number
	page: number
}

interface Props {
	prev: Function
	formRef: any
	chooseData: any
	dict: Record<string, any>
	loading: boolean
}

const ConfigAccount = (props: Props) => {
	const { prev, formRef, chooseData, dict, loading } = props
	const [state, setState, resetState] = useResetState<state>({ size: 10, page: 1 })
	const [tableData, setTableData] = useSetState<{ data: Item[]; total: 0; loading: boolean }>({
		data: [],
		total: 0,
		loading: false
	})
	const [columnsType, setColumnsType] = useState(1) // 1：统一填写，2：分开填写
	const configRef1 = useRef<FormInstance>(null)
	const [form] = Form.useForm()

	useEffect(() => {
		setTableData({ data: chooseData, total: chooseData.length })
	}, chooseData)

	const configSchema: Schema = {
		type: 'object',
		column: 4,
		displayType: 'row',
		properties: {
			fillingMethod: {
				title: '填写方式',
				type: 'string',
				default: 1,
				widget: 'radio',
				props: {
					options: [
						{ label: '统一填写', value: 1 },
						{ label: '分别填写', value: 2 }
					]
				}
			},
			accountType: {
				title: '可开账户',
				type: 'array',
				widget: 'select',
				span: 12,
				labelCol: 3,
				required: true,
				hidden: '{{ formData.fillingMethod === 2 }}',
				props: {
					mode: 'multiple',
					options: dict.map.finance_wallet_account_type
				}
			}
		}
	}

	const columns = [
		{
			title: '序号',
			// width: '10%',
			render: (text: string, record: Item, index: number) => <>{index + 1}</>
		},
		{
			title: '客户编码/网点代码',
			dataIndex: 'code',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{
			title: '客户名称',
			dataIndex: 'name',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
			// width: '30%'
		}
	]

	const sizeChangeHandle = (page: number, size: number) => {
		setState((state: state) => ({
			...state,
			page,
			size
		}))
	}

	const pageChangeHandler = (page: number, pageSize: number) => {
		setState((state: state) => ({
			...state,
			page
		}))
	}

	const watch = {
		fillingMethod: (value: number) => {
			setColumnsType(value)
		}
	}

	useImperativeHandle(formRef, () => ({
		submit: () => {
			const result = Promise.all([configRef1.current?.validateFields(), form.validateFields()])
			return result
		}
	}))

	return (
		<>
			<FormRender schema={configSchema} ref={configRef1} watch={watch} />
			<Form name="step2" form={form}>
				<Table
					columns={
						columnsType == 1
							? columns
							: [
									...columns,
									{
										title: '可选账户',
										dataIndex: 'accountType',
										width: '30%',
										render: (text: string, record: Item, index: number) => (
											<>
												<Form.Item
													name={[record.id, 'accountType']}
													rules={[{ required: true, message: '请选择可选账户' }]}
												>
													<Select
														mode="multiple"
														options={dict.map.finance_wallet_account_type}
													/>
												</Form.Item>
											</>
										)
									}
							  ]
					}
					dataSource={tableData.data}
					loading={tableData.loading}
					rowKey={record => record.id}
					pagination={{
						disabled: tableData.loading,
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: state.size,
						current: state.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: sizeChangeHandle,
						onChange: pageChangeHandler
					}}
				></Table>
				<div className={modules['bottom-bth']}>
					<Space>
						<Button onClick={() => reactBus.$emit('closeCurrentPage', { to: '/finance/wallet' })}>
							取消
						</Button>
						<Button type="primary" onClick={() => prev()}>
							上一步
						</Button>
						<Button type="primary" htmlType="submit" loading={loading}>
							提交
						</Button>
					</Space>
				</div>
			</Form>
		</>
	)
}

export default ConfigAccount
