import { dict, getStatusColor } from './const'
import { Button, Form, Input, Radio, Select, Space, Table, Typography, message } from '@shared/deps/antd'
import { drawerStateType, modalDataType } from '../interface'
import { CloseOutlined, PlusOutlined } from '@ant-design/icons'
import { useEffect, useState } from '@shared/deps/react'
import expandedTableModules from './index.module.scss'
import Drawer from '@/components/drawer'
import OverLine from '@/components/overLine'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { columns } from '@/components/approval/config'
import { getContractInfoByProjectId } from '@/api/finance/price-apply'
import OperateModal from '../operate-modal'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getFileCustomName, ModalTypeEnum, EX_MODE } from '../const'
import dayjs from '@shared/deps/dayjs'
import { getLatestRejectTaskByInstance } from '@/api/approval'
import { downloadFileFromStream, inputLimitedReg, isImage, showStringByLength } from '@/utils/common'
import InlineUpload from '@/components/form-render/widgets/inline-upload'
import _ from '@shared/deps/lodash'
import { downloadLargeFile } from '@shared/src/views/price-apply/config'
import { viewApplyExtension, extensionCreate, extensionUpdate } from '@/api/finance/apply-extension'

interface DataType {
	key: string
	type?: string
	status?: number
	extensionDays?: number
	applicationReason?: string
	endTimeBeforeExtension?: string
	applicantName?: string
	applicationTime?: string
	id?: number
	processInstanceId?: string
	processInstanceName?: string
	contractOption?: number
	supplementaryContractOption?: number
	consultInfoSelect?: number
	contractId?: number
	consultInfoFile?: { name: string; size: number; src: string }[]
	contractFileVO?: { name: string; size: number; src: string }
	extensionMode?: number
}
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
	editing: boolean
	dataIndex: string
	name: string
	inputType: 'input' | 'select'
	record: DataType
	index: number
	options: any
	children: React.ReactNode
}

interface extensionParamsType {
	applicationReason: string
	forecastQuotationId: number
	supplementaryContractOption?: number
	consultInfoSelect?: number
	contractId?: number
	contractFile?: {
		id?: number
		name: string
		ossUrl: string
		type: number
	}
}

const ExtensionDrawer = (props: { drawerState: drawerStateType; setDrawerState: Function; onClose: Function }) => {
	const { drawerState, onClose } = props
	const [form] = Form.useForm()
	const { user } = useSelector((store: StoreState) => store.counter)

	const [fileDownStatus, setFileDownStatus] = useState(true)
	const downloadLargeFilefn = useMemoizedFn((val: { ossUrl: string; name: string }) => {
		if (fileDownStatus) {
			setFileDownStatus(false)
			downloadLargeFile({ fileUrl: val.ossUrl, fileName: val.name }).finally(() => {
				setFileDownStatus(true)
			})
		} else {
			message.warning('文件下载中，请稍后')
		}
	})
	const [config, setConfig] = useSetState<any>({
		contractOptionType: 0,
		canApplyExtension: false,
		loading: false,
		expandedLoading: false,
		editingKey: '',
		expandedRows: [],
		contractOption: []
	})

	const [editingList, setEditingList] = useState<DataType>()

	const [tableData, setTableData] = useState<DataType[]>([])

	const [expandedTableData, setExpandedTableData] = useState<any>([])

	const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '编辑保存失败', msg: '此预报单已不存在', warningMsg: '保存失败，请检查！' }
	})
	const isEditing = (record: DataType) => record.key == config.editingKey

	const goCancel = useMemoizedFn((record: DataType) => {
		if (record?.type === 'new') {
			let newData = tableData.filter((item: DataType) => item.key != record.key)
			setTableData(newData)
		}
		setConfig({ editingKey: '' })
		form.resetFields()
	})

	const getErr = useMemoizedFn((err: any) => {
		if (err.response?.data?.popupType == 2 || err.popupType == 2) {
			setModalData({
				visible: true,
				operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
				failData: {
					title: '提交延期申请',
					msg: err.response?.data?.msg || err?.msg
				},
				loading: false
			})
		}
	})
	const goSaveSuccess = useMemoizedFn(() => {
		message.success('提交延期申请单成功')
		getInfo()
		setModalData({ type: '', visible: false })
		setConfig({ editingKey: '', expandedRows: [] })
	})

	const goSave = useMemoizedFn(async () => {
		try {
			const row = (await form.validateFields()) as any
			let params: extensionParamsType = {
				applicationReason: row.applicationReason ?? '',
				forecastQuotationId: drawerState.id ?? ''
			}
			if ([1, 3].includes(drawerState?.sceneType ?? 0)) {
				params.supplementaryContractOption = row.supplementaryContractOption
				if (row.supplementaryContractOption === 1) {
					params.contractId = row.consultInfoSelect ?? 0
				}
				if (row.supplementaryContractOption === 2) {
					const { name, src, id } = row.consultInfoFile?.[0] ?? {}
					params.contractFile = {
						name: name ?? '',
						ossUrl: src ?? '',
						type: name ? (isImage(name ?? '') ? 1 : 2) : 1
					}
					id && params.contractFile ? (params.contractFile.id = id) : null
				}
			}
			showCURRENT(true, true)
			if (editingList?.id) {
				extensionUpdate({ ...params, id: editingList.id })
					.then(res => {
						goSaveSuccess()
					})
					.catch(err => {
						getErr(err)
					})
			} else {
				extensionCreate(params)
					.then(res => {
						goSaveSuccess()
					})
					.catch(err => {
						getErr(err)
					})
			}
		} catch (errInfo) {
			console.log('Validate Failed:', errInfo)
		}
	})

	const goOpen = useMemoizedFn((record: DataType) => {
		setConfig({ expandedLoading: true, expandedRows: [record.key] })
		getLatestRejectTaskByInstance({ processInstanceId: record.processInstanceId })
			.then(({ data }) => {
				const list = [data]?.map((col: object, index: number) => ({ ...col, key: index + 1 }))
				setExpandedTableData(list)
			})
			.finally(() => setConfig({ expandedLoading: false }))
	})

	const goClose = useMemoizedFn((record: DataType) => {
		setConfig({ expandedRows: [] })
	})

	const goEdit = useMemoizedFn((record: DataType) => {
		form.setFieldsValue({
			...record,
			supplementaryContractOption: record.supplementaryContractOption,
			consultInfoSelect: record.contractId,
			consultInfoFile: record.consultInfoFile
		})
		setTableData(
			tableData?.map(i => {
				if (record.key == i.key) {
					return {
						...i,
						supplementaryContractOption: record.supplementaryContractOption,
						consultInfoSelect: record.contractId,
						consultInfoFile: record.consultInfoFile
					}
				} else {
					return i
				}
			})
		)
		setConfig({ editingKey: record.key })
		setEditingList(record)
	})

	const showCURRENT = useMemoizedFn((visible?: boolean, loading?: boolean) => {
		setModalData({
			visible: visible ?? false,
			operateType: ModalTypeEnum.CURRENT,
			failData: {
				title: '提交确认',
				descriptionTitle: '延期申请',
				msg: '提交后不可修改',
				warningMsg: '请确认，是否继续？',
				cancelButtonProps: { show: true },
				okButtonProps: { show: true, value: '提交' }
			},
			loading
		})
	})

	const TableColumns = [
		{
			title: '序号',
			width: 70,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 160,
			render: (text: string, record: DataType, index: number) => {
				const editTable = isEditing(record)
				return editTable ? (
					<Space>
						<a onClick={() => goCancel(record)}>取消</a>
						<a
							onClick={() => {
								form.validateFields().then(res => {
									showCURRENT(true)
								})
							}}
						>
							提交
						</a>
					</Space>
				) : (
					<Space>
						{record?.status === 23 ? (
							<>
								{(config.expandedRows?.[0] !== record.key || config.expandedRows?.length === 0) && (
									<>
										<Typography.Link onClick={() => goOpen(record)}>审批记录</Typography.Link>

										<Typography.Link onClick={() => goEdit(record)}>编辑</Typography.Link>
									</>
								)}
								{config.expandedRows?.[0] === record.key && config.expandedRows?.length > 0 && (
									<Typography.Link onClick={() => goClose(record)}>收起</Typography.Link>
								)}
							</>
						) : (
							'--'
						)}
					</Space>
				)
			}
		},
		{
			title: '状态',
			width: 180,
			dataIndex: 'status',
			render: (text: number, record: DataType) => (
				<div>
					<div style={{ color: getStatusColor(text), fontWeight: 600 }}>
						{record.status
							? dict?.finance_forecast_quotation_extension_application_status?.[text] ?? ''
							: '--'}
					</div>
					{/* <div>
                    {record?.status == 22 ? <span style={{ fontSize: '12px', color: '#666666' }}>({showStringByLength(record?.processInstanceName, 8)})</span> : null}
                </div> */}
				</div>
			)
		},
		{
			title: '延期方式',
			width: 150,
			dataIndex: 'extensionMode',
			render: (text: string) =>
				text ? dict?.finance_forecast_quotation_extension_application_extension_mode?.[text] ?? text : ''
		},
		{
			title: '延期信息',
			width: 150,
			dataIndex: 'extensionMode',
			render: (text: string, record: any) => {
				const extensionModeval = text
					? dict?.finance_forecast_quotation_extension_application_extension_mode?.[text] ?? text
					: ''
				if (extensionModeval === EX_MODE.DAYS) {
					return `延期${record.extensionDays ?? 60}天`
				}
				if (extensionModeval === EX_MODE.DATE) {
					const extensionDate = record.extensionDate ? dayjs(record.extensionDate).format('YYYY-MM-DD') : ''
					return `延期至${extensionDate}`
				}
				return record.extensionDays ?? ''
			}
		},
		{
			title: '申请原因',
			name: '申请原因',
			width: 220,
			inputType: 'input',
			dataIndex: 'applicationReason',
			render: (text: string, record: DataType) => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '补充合同',
			width: 250,
			dataIndex: 'consultInfo',
			hidden: ![1, 3].includes(drawerState?.sceneType ?? 0), //【场景类型=渠道公司申报、总部战略项目申报】时，才有此字段，非必填；
			span: ![1, 3].includes(drawerState?.sceneType ?? 0) ? 0 : 1,
			render: (text: string, record: any) => {
				const { id, name } = record.contractFileVO ?? {}
				const fn = () => {
					if (record?.supplementaryContractOption == 3) {
						return <>{'已有合同'}</>
					} else {
						if (record?.supplementaryContractOption == 1) {
							// 关联合同
							return (
								<div>
									<div style={{ color: '#9D9D9D', fontWeight: 'bold' }}>关联合同</div>
									<div>{showStringByLength(record.contractName, 12)}</div>
								</div>
							)
						} else if (record?.supplementaryContractOption == 2) {
							return (
								<div className={expandedTableModules.expandedTableUploads}>
									<div style={{ color: '#9D9D9D', fontWeight: 'bold' }}>合同文件</div>
									<InlineUpload
										maxNum={1}
										singleMaxSize={10}
										singleDocumentMaxSize={100}
										allMaxSize={100}
										style={{ display: 'flex' }}
										value={
											id
												? [
														{
															name: name ?? '',
															customName: getFileCustomName(name),
															size: 0,
															id: id,
															src: ''
														}
												  ]
												: []
										}
										downloadFileFromID={(id: number) => {
											downloadLargeFilefn(record.contractFileVO)
											// financeFileDownLoad(id).then(({ data }) => {
											// 	downloadFileFromStream(data, name ?? '')
											// })
										}}
										disable={true}
									/>
								</div>
							)
						} else {
							return '--'
						}
					}
				}
				return fn()
			}
		},
		{
			title: '延期前有效期',
			width: 175,
			dataIndex: 'endTimeBeforeExtension',
			render: (text: number, record: DataType) =>
				record.type === 'new' ? text : text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
		},
		{
			title: '申请人',
			width: 120,
			dataIndex: 'applicantName',
			render: (text: string, record: DataType) => <OverLine overLine={1}>{text}</OverLine>
		},
		{
			title: '申请时间',
			width: 175,
			dataIndex: 'applicationTime',
			render: (text: number, record: DataType) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
		}
	]
	const setTableDatas = useMemoizedFn((record: { key: string }, index: string, val: any) => {
		const List = tableData?.map(i => {
			if (record.key === i.key) {
				return {
					...i,
					[index]: val
				}
			} else {
				return i
			}
		})
		setTableData(List)
	})
	const EditableCell: React.FC<EditableCellProps> = ({
		editing,
		dataIndex,
		name,
		inputType,
		record,
		index,
		children,
		hidden,
		...restProps
	}) => {
		const obj: { [key: string]: JSX.Element } = {
			applicationReason: (
				<Form.Item
					name={dataIndex}
					style={{ margin: 0 }}
					rules={[
						{
							required: true,
							message: `请输入${name}! `
						},
						{
							required: true,
							validator: async (_: any, value: string) => {
								if (value && inputLimitedReg(7).test(value)) {
									throw new Error('请输入中英文、数字、标点符号、特殊符号')
								}
							}
						}
					]}
				>
					<Input.TextArea
						style={{ minHeight: '64px' }}
						placeholder="请输入申请原因（800字符内）"
						maxLength={800}
					/>
				</Form.Item>
			),
			consultInfo: (
				<div>
					{[1, 2].includes(config.contractOptionType) ? (
						'已有合同'
					) : (
						<>
							<Form.Item name={'supplementaryContractOption'}>
								<Radio.Group
									options={[
										{ value: 1, label: '关联合同' },
										{ value: 2, label: '手动上传' }
									]}
									onChange={val => {
										setTableDatas(record, 'supplementaryContractOption', val?.target?.value)
									}}
								></Radio.Group>
							</Form.Item>
							{record?.supplementaryContractOption == 1 ? (
								<Form.Item
									name={'consultInfoSelect'}
									rules={[{ required: true, message: '请选择合同' }]}
								>
									<Select
										style={{ width: '100%' }}
										placeholder="请选择"
										options={config.contractOption ?? []}
									></Select>
								</Form.Item>
							) : record?.supplementaryContractOption == 2 ? (
								<Form.Item name={'consultInfoFile'} rules={[{ required: true, message: '请上传文件' }]}>
									<div className={expandedTableModules.expandedTableUpload}>
										<InlineUpload
											accept={'.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg'}
											singleMaxSize={10}
											maxNum={1}
											upName={'上传文件'}
											singleDocumentMaxSize={100}
											allMaxSize={100}
											value={
												record?.consultInfoFile?.length ? record?.consultInfoFile : undefined
											}
											addons={{
												dataPath: 'consultInfoFile',
												setValues: val => {
													setTableDatas(record, 'consultInfoFile', [
														{
															...val.consultInfoFile[0],
															customName: getFileCustomName(val.consultInfoFile[0]?.name)
														}
													])
													form?.setFieldsValue({
														consultInfoFile: val.consultInfoFile
													})
												},
												setValueByPath: val => {
													setTableDatas(record, 'consultInfoFile', undefined)
												},
												...({} as any)
											}}
										/>
									</div>
								</Form.Item>
							) : null}
						</>
					)}
				</div>
			)
		}
		return !hidden ? <td {...restProps}>{editing ? obj[dataIndex] : children}</td> : <></>
	}

	const mergedColumns = useMemoizedFn(() => {
		const columns: any = []
		TableColumns.map(col => {
			if (!col.hidden) {
				if (['consultInfo', 'applicationReason'].includes(col.dataIndex ?? '')) {
					columns.push({
						...col,
						onCell: (record: DataType) => ({
							record,
							dataIndex: col.dataIndex,
							name: col.name,
							inputType: col.inputType,
							editing: isEditing(record),
							hidden: col.hidden
						})
					})
				} else {
					columns.push(col)
				}
			}
		})
		return columns
	})

	const expandedRowRender = useMemoizedFn((myprops: DataType) => {
		return (
			<div className={expandedTableModules.expandedTable}>
				<Table
					className="table-wrapper-margin"
					rowKey="id"
					columns={columns}
					dataSource={expandedTableData}
					pagination={false}
					loading={config.expandedLoading}
				/>
			</div>
		)
	})

	const getInfo = useMemoizedFn(async () => {
		setConfig({ loading: true })
		viewApplyExtension(drawerState.id)
			.then(({ data }) => {
				const { canApplyExtension, extensionApplicationList, contractOption } = data
				let editContract = false
				setConfig({
					canApplyExtension: canApplyExtension,
					contractOptionType: contractOption
				})
				setTableData(
					extensionApplicationList?.map((i: any) => {
						i.status == 23 ? (editContract = true) : null
						return {
							...i,
							key: i.id,
							consultInfoFile: i.contractFileVO ? [i.contractFileVO] : []
						}
					})
				)
				if (
					(data.contractOption === 3 || data.contractOption === null) &&
					(canApplyExtension || editContract) &&
					data.projectId &&
					drawerState?.sceneType !== 2
				) {
					getContractInfoByProjectId(data.projectId).then(res => {
						setConfig({
							contractOption: res.data?.map((i: any) => {
								return { label: i.contractName, value: i.id }
							})
						})
					})
				}
			})
			.finally(() => setConfig({ loading: false }))
	})

	useEffect(() => {
		if (drawerState.open) {
			getInfo()
		} else {
			setConfig({ editingKey: '', expandedRows: [] })
			form.resetFields()
		}
	}, [drawerState.open])
	return (
		<div>
			<Drawer
				title={
					<div className="header-node">
						<span>申请延期</span>
						<CloseOutlined onClick={() => onClose()} />
					</div>
				}
				// open={true}
				open={drawerState.open}
				width={1200}
				onClose={() => onClose()}
				okButtonProps={{
					show: false
				}}
				// onOk={() => setDrawerState({ type: '', open: false })}
			>
				{config.canApplyExtension && (
					<Space size={16} style={{ marginBottom: '16px' }}>
						<Button
							type="primary"
							disabled={config.editingKey ? true : false}
							onClick={() => {
								const time = new Date().getTime().toString()
								// form.resetFields()
								setTableData([
									...tableData,
									{
										key: time,
										type: 'new',
										status: 0,
										extensionDays: 60,
										applicationReason: '',
										endTimeBeforeExtension: drawerState.time,
										applicantName: user.nickname,
										applicationTime: '',
										// supplementaryContractOption: 2,
										extensionMode: 1
									}
								])
								form.setFieldsValue({ applicationReason: undefined })
								setConfig({ editingKey: time })
								setEditingList({ id: 0, key: time })
							}}
						>
							<PlusOutlined />
							新增
						</Button>
					</Space>
				)}
				<Form form={form} component={false}>
					<Table
						components={{
							body: {
								cell: EditableCell
							}
						}}
						expandable={{
							expandedRowKeys: config.expandedRows ?? [],
							expandedRowRender,
							showExpandColumn: false
						}}
						columns={mergedColumns()}
						dataSource={tableData}
						loading={config.loading}
						scroll={{
							x: 1600
						}}
						rowKey={(record: any) => record.key}
						pagination={false}
					/>
				</Form>
			</Drawer>
			<OperateModal
				{...modalData}
				submit={goSave}
				onClose={() => setModalData({ visible: false, operateType: '' })}
			/>
		</div>
	)
}
export default ExtensionDrawer
