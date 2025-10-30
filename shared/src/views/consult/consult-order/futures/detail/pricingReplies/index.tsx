import { PlusOutlined } from '@/assets/images/icons'
import { Button, Form, Input, message, Popconfirm, Space, Table, Typography } from '@shared/deps/antd'
import React, { useEffect, useMemo, useState } from '@shared/deps/react'
import { Item, myColumnsType } from './interface'
import EditableCell from './editableCell'
import { ColumnGroupType, ColumnType } from '@shared/deps/antd'
import modules from './index.module.scss'
import { cloneDeep, debounce } from '@shared/deps/lodash'
import { WidgetProps } from '@/components/form-render'
import {
	consultOrderTemplateUrl,
	getBaanCommodity,
	getConsultOrderImportSuccessData,
	getMaterialFailData,
	uploadConsultOrderTemplateUrl
} from '@/api/consult/order'
import { useBoolean } from '@/hooks'
import { useDebounceEffect, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { DictHandler } from '@/utils'
import { STRUCTURE } from '@/utils/dict.handler'
import ImportModal from '@/components/import-modal'
import { ExclamationCircleOutlined } from '@ant-design/icons'

const dict = await DictHandler('consult_adjustment_type', { structure: STRUCTURE.OBJECT_MAP })

export default function index({ addons, value }: WidgetProps) {
	console.log(dict)
	const [showImportModal, setShowImportModal] = useState<boolean>(false)
	const [form] = Form.useForm()
	const [tabData, setTabData] = useState<Item[]>([
		{
			key: '1',
			code: undefined,
			topCode: undefined,
			model: undefined,
			unit: undefined,
			qty: undefined,
			type: '3',
			warningMsg: '',
			signalCode: '',
			isEdit: false
		}
	])
	const [codeValue, setCodeValue] = useState('')
	const [editingKey, setEditingKey] = useState('1')
	const isEditing = (record: Item) => record.key === editingKey
	const [codeStatus, setCodeStatus] = useSetState({
		errArr: [],
		getIng: false,
		isErr: false,
		msg: ''
	})
	useEffect(() => {
		console.log('value', value)

		if (value?.editingKey !== '修改') {
			// form.setFieldsValue({ ...record })
			return
		}
		setEditingKey(value?.pricingReplies ? '' : '1')
		setTabData(
			value?.pricingReplies ?? [
				{
					key: '1',
					code: undefined,
					topCode: undefined,
					model: undefined,
					unit: undefined,
					qty: undefined,
					warningMsg: undefined,
					signalCode: undefined,
					type: 3,
					isEdit: false
				}
			]
		)
		if (value?.pricingReplies) {
			form.setFieldsValue(value.pricingReplies?.find((v: Item) => v.type == '3'))
		} else {
			form.setFieldsValue({
				key: '1',
				code: undefined,
				topCode: undefined,
				model: undefined,
				unit: undefined,
				qty: undefined,
				warningMsg: undefined,
				signalCode: undefined,
				type: '3',
				isEdit: false
			})
		}
	}, [value])
	useDebounceEffect(
		() => {
			getBaanComDetail(codeValue)
		},
		[codeValue],
		{ wait: 1000 }
	)
	// 保存
	const save = useMemoizedFn(async (record: Item) => {
		if (codeStatus.getIng) {
			message.warning('获取型号、编码等数据中')
			return
		}
		if (codeStatus.isErr) {
			form.setFields([{ name: 'code', errors: [codeStatus.msg] }])
			return
		}
		const row = (await form.validateFields()) as Item
		console.log(row)

		const newData: Item[] = cloneDeep(tabData)

		newData.map(v => {
			if (v.key == record.key) {
				v.code = row.code
				v.type = row.type
				v.qty = row.qty
				v.model = row?.model
				v.topCode = row?.topCode
				v.warningMsg = row?.warningMsg
				v.signalCode = row?.signalCode
				v.unit = row?.unit
			}
			return v
		})
		setEditingKey('')

		setTabData(newData)
		addons.setValueByPath(addons.dataPath, { pricingReplies: newData, editingKey: '' })
	})
	// 修改
	const edit = useMemoizedFn((record: Item) => {
		console.log(record)

		form.setFieldsValue({ ...record })
		setEditingKey(record.key)
		addons.setValueByPath(addons.dataPath, { editingKey: record.key })
	})
	// 删除
	const del = useMemoizedFn((record: Item) => {
		let newData = [...tabData]
		let key = newData.findIndex(val => val.key == record.key)
		newData.splice(key, 1)
		newData?.map((v, index) => {
			v.key = (index + 1).toString()
		})
		setTabData(newData)
		setEditingKey('')
		addons.setValueByPath(addons.dataPath, { pricingReplies: newData, editingKey: '' })
	})
	// 添加
	const addTable = useMemoizedFn(() => {
		let newRol: Item = {
			key: (tabData.length + 1).toString(),
			code: undefined,
			topCode: undefined,
			model: undefined,
			unit: undefined,
			qty: undefined,
			warningMsg: undefined,
			signalCode: undefined,
			type: tabData.length ? '1' : '3',
			isEdit: false
		}
		const newData = [...tabData]
		newData.push(newRol)
		setTabData(newData)
		form.setFieldsValue({
			key: (tabData.length + 1).toString(),
			code: undefined,
			topCode: undefined,
			model: undefined,
			unit: undefined,
			qty: undefined,
			warningMsg: undefined,
			signalCode: undefined,
			type: tabData.length ? '1' : '3',
			isEdit: false
		})
		setEditingKey((tabData.length + 1).toString())
		addons.setValueByPath(addons.dataPath, { pricingReplies: newData, editingKey: (tabData.length + 1).toString() })
		console.log('tabData', tabData)
	})
	const getBaanComDetail = useMemoizedFn(async (value: string) => {
		console.log(value);

		if (!value) return
		// 如果输入的有重复，提示生产用编码存在重复
		if (tabData.findIndex(v => v.key != editingKey && v.code == value) > -1) {
			form.setFields([{ name: 'code', errors: ['生产用编码存在重复'] }])
			setCodeStatus({ isErr: true, msg: '生产用编码存在重复' })
			return
		}
		let type = form?.getFieldValue('type')
		console.log('type', type, /^[A-Za-z]/.test(value), dict)

		if (
			(['1', '2'].includes(type) && /^\d/.test(value)) ||
			(['4', '5'].includes(type) && /^[A-Za-z]/.test(value)) ||
			(type == '3' && value)
		) {
			let { data } = await getBaanCommodity({ skuCode: value })
			console.log(data)

			if (data.tipMsg) {
				console.log('设置错误')

				form.setFields([{ name: 'code', errors: [data.tipMsg] }])
				setCodeStatus({ isErr: true, msg: data.tipMsg, getIng: false })
				// form.setFieldValue('code', value)
			} else if (data.warningMsg) {
				form.setFields([{ name: 'code', warnings: [data.warningMsg], errors: [] }])
				setCodeStatus({ isErr: false, msg: '', getIng: false })
				form.setFieldsValue({
					warningMsg: data?.warningMsg,
					signalCode: data?.signalCode,
					model: ['3', '4', '5'].includes(type) ? data?.model : data.skuName,
					topCode: data?.commodityCode,
					unit: data?.unit,
					code: value
				})
			} else {
				setCodeStatus({ isErr: false, msg: '', getIng: false })
				// 如果当前是参考机型，型号/名称取model，否则取skuName
				form.setFieldsValue({
					model: ['3', '4', '5'].includes(type) ? data?.model : data.skuName,
					topCode: data?.commodityCode,
					warningMsg: void 0,
					signalCode: data?.signalCode ?? '',
					unit: data?.unit,
					code: value
				})
			}
		} else {
			setCodeStatus({ getIng: false })
		}
	})
	// 导入结果
	const handleImportItems = (data: any[]) => {
		console.log(data, tabData)

		let hasReference = data?.findIndex(v => v.type == 3) > -1
		if (!hasReference) {
			data.unshift(
				tabData?.length
					? tabData.find(v => v.type == '3')
					: {
						key: (tabData.length + 1).toString(),
						code: undefined,
						topCode: undefined,
						model: undefined,
						unit: undefined,
						qty: undefined,
						warningMsg: undefined,
						signalCode: undefined,
						type: '3',
						isEdit: false
					}
			)
		}
		let newData = data
			?.sort((a, b) => {
				if (a?.type?.toString() === '3') return -1
				if (b?.type?.toString() === '3') return 1
				return 0 // 其余元素位置不变
			})
			?.map((v, index) => {
				return {
					...v,
					code: v?.productionCode,
					model: [3, 4, 5].includes(Number(v?.type)) ? v?.model : v?.skuName,
					topCode: v?.commodityCode,
					type: v?.type?.toString(),
					key: (index + 1).toString()
				}
			})
		console.log('newData', newData)
		if (!hasReference) {
			form.setFieldsValue({
				key: (tabData.length + 1).toString(),
				code: undefined,
				topCode: undefined,
				model: undefined,
				unit: undefined,
				qty: undefined,
				warningMsg: undefined,
				signalCode: undefined,
				type: '3',
				isEdit: false
			})
		}
		// return
		// let newData = data
		setEditingKey(!hasReference ? '1' : '')
		setCodeValue('')
		setShowImportModal(false)
		setTabData(newData)
		addons.setValueByPath(addons.dataPath, { pricingReplies: newData, editingKey: !hasReference ? '1' : '' })
	}
	const thisEditRecord = useMemo(() => {
		if (editingKey) {
			return tabData?.find(v => v.key == editingKey)
		}
	}, [editingKey])

	const codeChange = useMemoizedFn(e => {
		console.log(e)
		setCodeValue(e.target?.value)
	})
	const columns: myColumnsType<Item> = [
		{
			title: '操作',
			dataIndex: 'operation',
			width: 150,
			render: (_: any, record: Item) => {
				const editable = isEditing(record)
				return editable ? (
					<Space size={'middle'}>
						<Typography.Link onClick={() => save(record)} style={{ marginRight: 8 }}>
							保存
						</Typography.Link>
						{record.type != '3' && (
							<Popconfirm
								title="确认取消?"
								onConfirm={() => {
									setEditingKey('')
									if (!record.code) {
										del(record)
									} else {
										addons.setValueByPath(addons.dataPath, { editingKey: '' })
									}
								}}
							>
								<Button type="text" danger>
									取消
								</Button>
							</Popconfirm>
						)}
						<Form.Item hidden name={'warningMsg'}>
							<Input />
						</Form.Item>
						<Form.Item hidden name={'signalCode'}>
							<Input />
						</Form.Item>
					</Space>
				) : (
					<Space size={'middle'}>
						<Typography.Link disabled={editingKey !== ''} onClick={() => edit(record)}>
							编辑
						</Typography.Link>
						{record.type != '3' && (
							<Popconfirm title="确认删除?" disabled={editingKey !== ''} onConfirm={e => del(record)}>
								<Typography.Link type="danger">删除</Typography.Link>
							</Popconfirm>
						)}
					</Space>
				)
			}
		},
		{
			title: <span className={modules.requiredTit}>类型</span>,
			placeholder: '类型',
			dataIndex: 'type',
			widget: 'select',
			options:
				editingKey == '1'
					? dict?.map?.consult_adjustment_type
					: dict?.map?.consult_adjustment_type?.filter(v => v.value != '3'),
			width: 180,
			editable: true,
			disabled: editingKey == '1',
			rules: [{ required: true, message: '请选择类型' }],
			render: text => dict?.consult_adjustment_type?.[text]
		},
		{
			title: <span className={modules.requiredTit}>生产用编码</span>,
			placeholder: '生产用编码',
			dataIndex: 'code',
			widget: 'selectCode',
			maxLength: 32,
			rules: [
				{
					validator: async (rule, value, callback) => {
						console.log(rule, value, form?.getFieldValue('type'))
						let type = form?.getFieldValue('type')
						if (
							((['1', '2'].includes(type) && /^\d/.test(value)) ||
								(['4', '5'].includes(type) && /^[A-Za-z]/.test(value)) ||
								(type == '3' && value)) &&
							/^[a-zA-Z0-9]+$/.test(value)
						) {
							return true
						} else {
							throw new Error(
								`请输入正确${['1', '2'].includes(type) ? '物料' : ['4', '5'].includes(type) ? '设备' : '参考机型'
								}`
							)
						}
					}
				}
			],
			onChangeValue: codeChange,
			width: 160,
			editable: true,
			render: (text, record) => {
				return (
					<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
						<div>{text}</div>
						{record?.warningMsg && (
							<div style={{ color: '#faad14' }}>
								<ExclamationCircleOutlined style={{ marginRight: '3px' }} />
								{record?.warningMsg}
							</div>
						)}
					</div>
				)
			}
		},
		{
			title: '型号/名称',
			dataIndex: 'model',
			widget: 'txtShow',
			editable: true,
			width: 130,
			render: text => text ?? '--'
		},
		{
			title: '商品编码(顶层码)',
			dataIndex: 'topCode',
			widget: 'txtShow',
			editable: true,
			width: 140,
			render: text => text ?? '--'
		},
		{
			title: '单位',
			dataIndex: 'unit',
			widget: 'txtShow',
			editable: true,
			width: 100,
			render: text => text ?? '--'
		},
		{
			title: <span className={modules.requiredTit}>数量</span>,
			placeholder: '数量',
			dataIndex: 'qty',
			widget: 'inputNumber',
			width: 120,
			max: 99999.99,
			min: 0.01,
			rules: [
				{
					validator: async (_: any, value: any) => {
						if (!/^\d{1,5}(\.\d{1,2})?$/.test(value) || !value) {
							throw new Error('请输入整数最大5位，小数位2位的数量')
						}
					}
				}
			],
			editable: true
		}
	]
	const mergedColumns = columns.map((col: any) => {
		col.align = 'center'
		if (!col.editable) {
			return col
		}
		return {
			...col,
			onCell: (record: Item) => ({
				record,
				dataIndex: col.dataIndex,
				placeholder: col.placeholder,
				title: col.title,
				align: 'center',
				widget: col?.widget,
				options: col?.options,
				maxLength: col?.maxLength,
				max: col?.max,
				min: col?.min,
				disabled: col?.disabled,
				onChangeValue: col?.onChangeValue,
				rules: col?.rules,
				editing: isEditing(record)
			})
		}
	})
	return (
		<div>
			<Form
				form={form}
				component={false}
				onValuesChange={(changedValues, allValues) => {
					console.log(changedValues, allValues)
					if (changedValues.code) {
						setCodeStatus({ getIng: true })
					}
				}}
			>
				<Space style={{ marginBottom: '16px' }}>
					<Button type="primary" icon={<PlusOutlined />} onClick={addTable} disabled={editingKey !== ''}>
						添加
					</Button>
					<Button type="primary" onClick={() => setShowImportModal(true)}>
						导入
					</Button>
				</Space>
				<Table
					size="small"
					components={{
						body: {
							cell: EditableCell
						}
					}}
					rowKey={(record: any) => JSON.stringify(record)}
					bordered
					dataSource={tabData}
					columns={mergedColumns}
					rowClassName="editable-row"
					pagination={false}
				/>
			</Form>
			{showImportModal && (
				<ImportModal
					visible={showImportModal}
					title={'加减物料明细'}
					hasTip={true}
					template={{
						api: consultOrderTemplateUrl,
						name: `货期价格咨询-核价物料明细-导入模板`
					}}
					columns={[]}
					uploadConfig={{
						accept: '.xlsx',
						postName: 'file',
						max: 1,
						importFile: uploadConsultOrderTemplateUrl
					}}
					handleFile={getConsultOrderImportSuccessData}
					getSuccessData={data => handleImportItems(data)}
					downloadFailedFile={getMaterialFailData}
					onClose={() => setShowImportModal(false)}
				/>
			)}
		</div>
	)
}
