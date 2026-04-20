import dayjs from '@shared/deps/dayjs'
import { FormDatasColumns } from '../../../consult/components/form-detail'
import { PARTICIPATIONMODEMAP, projectProgessDict } from '../../config'
import { DictHandler, toPrice } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'
import { ColumnsType, Form, FormInstance, Input, InputNumber, Select, Typography } from '@shared/deps/antd'
import { TProductColumns } from './interface'
import { User } from '@/store/features/counter'
const dict = await DictHandler(`oppty_project_type,consult_commodity_unit`, {
	structure: STRUCTURE.OBJECT_MAP
})
// 申请信息
const applyDataColumns = (user: User) => {
	const columns: FormDatasColumns = [
		{
			value: 'consultCode',
			label: '咨询单号:',
			span: 8
		},
		{
			value: 'createdByName',
			label: '申请人:',
			span: 8,
			render: value => (value ? value : user?.nickname)
		},
		{
			value: 'createdTime',
			label: '申请时间:',
			span: 8,
			render: value => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--')
		}
	]
	return columns
}
// 项目信息
const getProjectColumns = () => {
	const columns: FormDatasColumns = [
		{
			value: 'projectCode',
			label: '项目编号:',
			span: 8
		},
		{
			value: 'name',
			label: '项目名称:',
			span: 8
		},
		{
			value: 'participationMode',
			label: '总部参与方式:',
			span: 8,
			render: text => (text ? PARTICIPATIONMODEMAP[text].label : '')
		},
		{
			value: 'projectType',
			label: '项目类型:',
			span: 8,
			render: text => (text ? dict?.oppty_project_type?.[text] : '')
		},
		{
			value: 'contractUnit',
			label: '合同单位:',
			span: 8
		},
		{
			value: 'executiveSubject',
			label: '执行单位:',
			span: 8
		},
		{
			value: 'executiveSubjectContactName',
			label: '执行单位联系人:',
			span: 8
		},
		{
			value: 'executiveSubjectContactNo',
			label: '联系人手机号:',
			span: 8
		},
		{
			value: 'industryCategoryName',
			label: '行业大类:',
			span: 8
		},
		{
			value: 'industrySegmentationName',
			label: '行业细分:',
			span: 8
		},
		{
			value: 'projectUseName',
			label: '项目用途:',
			span: 8
		},
		{
			value: 'projectProgress',
			label: '工程项目进展:',
			span: 8,
			render: val => (val ? projectProgessDict[val] : '--')
		},
		{
			value: 'engineeringDescription',
			label: '工程详细说明:',
			span: 24
		},
		{
			value: 'estimatedAmount',
			label: '预计金额(万):',
			span: 24,
			render: (value: number) => {
				return value ? toPrice(value / 10000) : undefined
			}
		}
	]
	return columns
}
const getErleiColumns = ({
	isErleiApply,
	handletableDel,
	editableFieldTags,
	system,
	commodityCodeBlur
}: {
	isErleiApply?: boolean
	handletableDel: (index: number) => void
	editableFieldTags: string[]
	system?: 'oms' | 'ordering'
	commodityCodeBlur: (
		event: React.FocusEvent<HTMLInputElement>,
		id: number,
		name: 'purchaseCode' | 'commodityCode'
	) => void
}) => {
	const columns: ColumnsType<TProductColumns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'index',
			render: (value, record, index) => {
				return (
					<div>
						{index + 1}
						<Form.Item noStyle name={['erlei', index, 'series']} initialValue={record.series}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={['erlei', index, 'id']} initialValue={record.id}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={['erlei', index, 'secondMsgType']} initialValue={record.secondMsgType}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={['erlei', index, 'secondMsg']} initialValue={record.secondMsg}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
					</div>
				)
			}
		},
		...(isErleiApply
			? [
					{
						title: '操作',
						width: 150,
						render: (_: any, record: TProductColumns, index: number) => {
							return (
								<Typography.Text
									type="danger"
									style={{ cursor: 'pointer' }}
									onClick={() => handletableDel?.(index)}
								>
									删除
								</Typography.Text>
							)
						}
					}
			  ]
			: []),
		{
			width: 130,
			title: '机组名称（系列）',
			dataIndex: 'series',
			render: text => <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>{text}</div>
		},
		{
			width: 130,
			title: '设备编号',
			dataIndex: 'deviceNum',
			render: text => <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>{text}</div>
		},
		{
			width: 130,
			title: '机组型号',
			dataIndex: 'unitModel',
			render: text => <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>{text}</div>
		},
		{
			width: 130,
			title: '商品型号',
			dataIndex: 'commodityModel',
			render: text => <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>{text}</div>
		},
		{
			width: 130,
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: (value, record, index) => {
				if (editableFieldTags?.includes('importApplyResult')) {
					return (
						<Form.Item
							name={['erlei', index, 'commodityCode']}
							rules={[
								{
									validator: (_, value) => {
										console.log('record', record, value)
										if (value && record.secondMsg && record.secondMsgType == 1) {
											return Promise.reject(new Error(record.secondMsg))
										} else if (!value) {
											return Promise.reject(new Error('请输入商品编码'))
										}
										return Promise.resolve()
									}
								}
							]}
							initialValue={value}
						>
							<Input
								max={100}
								placeholder="请输入"
								onBlur={e => commodityCodeBlur(e, record?.id, 'commodityCode')}
							></Input>
						</Form.Item>
					)
				} else {
					return value ? value : '--'
				}
			}
		},
		{
			width: 130,
			title: '单位',
			dataIndex: 'unit',
			render: (value, record, index) => {
				if (editableFieldTags?.includes('importApplyResult')) {
					return (
						<Form.Item
							name={['erlei', index, 'unit']}
							rules={[{ required: true, message: '请选择单位' }]}
							initialValue={value?.toString()}
						>
							<Select placeholder="请选择" options={dict?.map?.consult_commodity_unit ?? []}></Select>
						</Form.Item>
					)
				} else {
					return value ? dict?.consult_commodity_unit?.[value] : '--'
				}
			}
		},
		...(system == 'oms'
			? [
					{
						width: 130,
						title: 'ERP-商品型号',
						dataIndex: 'erpCommodityModel',
						render: (text: string) => (
							<div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>{text}</div>
						)
					}
			  ]
			: [])
	]
	return columns
}
const getToolColumns = ({
	isToolApply,
	handletableDel,
	editableFieldTags,
	system,
	commodityCodeBlur,
	form
}: {
	isToolApply?: boolean
	handletableDel: (index: number) => void
	editableFieldTags: string[]
	system?: 'oms' | 'ordering'
	commodityCodeBlur: (
		event: React.FocusEvent<HTMLInputElement>,
		id: number,
		name: 'purchaseCode' | 'commodityCode'
	) => void
	form: FormInstance<any>
}) => {
	const columns: ColumnsType<TProductColumns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'index',
			render: (value, record, index) => {
				return (
					<div>
						{index + 1}
						<Form.Item noStyle name={['tool', index, 'series']} initialValue={record.series}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={['tool', index, 'id']} initialValue={record.id}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={['tool', index, 'secondMsgType']} initialValue={record.secondMsgType}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item
							noStyle
							name={['tool', index, 'commercialCodeMsg']}
							initialValue={record.commercialCodeMsg}
						>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item
							noStyle
							name={['tool', index, 'purchaseCodeMsg']}
							initialValue={record.purchaseCodeMsg}
						>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
					</div>
				)
			}
		},
		...(isToolApply
			? [
					{
						title: '操作',
						width: 150,
						render: (_: any, record: TProductColumns, index: number) => {
							return (
								<Typography.Text
									type="danger"
									style={{ cursor: 'pointer' }}
									onClick={() => handletableDel?.(index)}
								>
									删除
								</Typography.Text>
							)
						}
					}
			  ]
			: []),
		{
			width: 130,
			title: '产品系列',
			dataIndex: 'series'
		},
		{
			width: 130,
			title: '物料名称',
			dataIndex: 'materialName',
			render: value => (value ? value : '--')
		},
		{
			width: 130,
			title: '商品型号',
			dataIndex: 'commodityModel',
			render: (value, record, index) => {
				if (editableFieldTags?.includes('importApplyResult')) {
					return (
						<Form.Item
							name={['tool', index, 'commodityModel']}
							rules={[
								{
									validator: (_, value) => {
										console.log(value)
										const rows = form.getFieldValue('tool')
										// 检查当前值是否与其他行重复
										const duplicates = rows.filter(
											(row: { commodityModel: any }, key: number) =>
												index !== key && row?.commodityModel === value
										)
										if (duplicates.length > 0 && value) {
											return Promise.reject(new Error('商品型号已存在，不可重复'))
										}
										if (!value) {
											return Promise.reject(new Error('请输入商品型号'))
										}
										return Promise.resolve()
									}
								}
							]}
						>
							<Input max={80} placeholder="请输入"></Input>
						</Form.Item>
					)
				} else {
					return value ? value : '--'
				}
			}
		},

		{
			width: 130,
			title: '厂家',
			dataIndex: 'brand',
			render: (value, record, index) => {
				if (editableFieldTags?.includes('importApplyResult')) {
					return (
						<Form.Item
							name={['tool', index, 'brand']}
							rules={[{ required: true, message: '请输入厂家名称' }]}
						>
							<Input max={100} placeholder="请输入"></Input>
						</Form.Item>
					)
				} else {
					return value ? value : '--'
				}
			}
		},
		{
			width: 130,
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: (value, record, index) => {
				if (editableFieldTags?.includes('importApplyResult')) {
					return (
						<Form.Item
							name={['tool', index, 'commodityCode']}
							rules={[
								{
									validator: (_, value) => {
										const rows = form.getFieldValue('tool')
										// 检查当前值是否与其他行重复
										const duplicates = rows.filter(
											(row: { commodityCode: any }, key: number) =>
												index !== key && row?.commodityCode === value
										)
										if (duplicates.length > 0 && value) {
											return Promise.reject(new Error('商品编码已存在，不可重复'))
										}
										if (value && record.commercialCodeMsg) {
											return Promise.reject(new Error(record.commercialCodeMsg))
										} else if (!value) {
											return Promise.reject(new Error('请输入商品编码'))
										}
										return Promise.resolve()
									}
								}
							]}
						>
							<Input
								max={100}
								placeholder="请输入"
								onBlur={e => commodityCodeBlur(e, record?.id, 'commodityCode')}
							></Input>
						</Form.Item>
					)
				} else {
					return value ? value : '--'
				}
			}
		},
		{
			width: 130,
			title: '采购编码',
			dataIndex: 'purchaseCode',
			render: (value, record, index) => {
				if (editableFieldTags?.includes('importApplyResult')) {
					return (
						<Form.Item
							name={['tool', index, 'purchaseCode']}
							rules={[
								{
									validator: (_, value) => {
										const rows = form.getFieldValue('tool')
										// 检查当前值是否与其他行重复
										const duplicates = rows.filter(
											(row: { purchaseCode: any }, key: number) =>
												index !== key && row?.purchaseCode === value
										)
										console.log(duplicates, record)

										if (duplicates.length > 0 && value) {
											return Promise.reject(new Error('采购编码已存在，不可重复'))
										}
										if (value && record.purchaseCodeMsg) {
											return Promise.reject(new Error(record.purchaseCodeMsg))
										} else if (!value) {
											return Promise.reject(new Error('请输入采购编码'))
										}
										return Promise.resolve()
									}
								}
							]}
						>
							<Input
								max={100}
								placeholder="请输入"
								onBlur={e => commodityCodeBlur(e, record?.id, 'purchaseCode')}
							></Input>
						</Form.Item>
					)
				} else {
					return value ? value : '--'
				}
			}
		},
		{
			width: 130,
			title: '单位',
			dataIndex: 'unit',
			render: value => (value ? dict?.consult_commodity_unit?.[value] : '--')
		},
		{
			width: 130,
			title: '申购数量',
			dataIndex: 'applyQty',
			render: (value, record, index) => {
				if (isToolApply) {
					return (
						<Form.Item
							name={['tool', index, 'applyQty']}
							rules={[{ required: true, message: '请输入申购数量' }]}
						>
							<InputNumber min={1} max={100000} placeholder="请输入"></InputNumber>
						</Form.Item>
					)
				} else {
					return value
				}
			}
		}
	]
	return columns
}
export { getProjectColumns, applyDataColumns, getErleiColumns, getToolColumns }
