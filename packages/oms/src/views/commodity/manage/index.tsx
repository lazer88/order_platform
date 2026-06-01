import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath, storageKey } from '@/const'
import { useLocalStorageState, useMemoizedFn, useMount } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { QuestionCircleFilled, EditOutlined } from '@ant-design/icons'
import {
	Table,
	Switch,
	Button,
	message,
	Space,
	Typography,
	Badge,
	Tag,
	Form,
	Select,
	Dropdown,
	Tooltip
} from '@shared/deps/antd'
import {
	getCategoryTree,
	getCommodityPage,
	handleOperate,
	updateCommodity,
	getNotGreeCommodityPage,
	updateCommodityGree,
	handleSetting,
	putBatchOperation,
	setCommodityApplicationDimension,
	batchDimension,
	batchAttribute
} from '@/api/commodity'
import type { ColumnsType, TableRowSelection } from '@shared/deps/antd'
import { getBtnJurisdiction, getDictInfo, showStringByLength } from '@/utils/common'
import CompConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import AuthWrapper from '@/components/auth-wrapper'
import { CounterState } from '@/store'
import { useSelector } from 'react-redux'
import dayjs from '@shared/deps/dayjs'
import ResultModal, { IProps } from '@/components/result-modal'
import ChooseTable from './components/choose-table'
import {
	DIMENSION_TO_GROUNDING_KEY,
	ManualStatusColor,
	SPECIAL_MANAGE_ERROR_CODE,
	SPECIAL_MANAGE_ERROR_CODE_LIST,
	formInputList,
	multiSettingConf
} from './config'
import SettingDrawer from './components/setting-drawer'
import PropertyDrawer from './components/property-drawer'
import InputGoodsDrawers from './components/input-goods-drawer'
import Styles from './index.module.scss'
import DimensionDrawer from './components/dimension-drawer'
import { getProductionStateOptions } from '@/api/commodity-management'
import TableRender, { TableRefProps } from '@/components/table-render'
import useConfirmModal from '@/hooks/use-confirm-modal'
import { Item, Param } from './interface'

const dict = await getDictInfo(
	'commodity_status,commodity_data_type,commodity_handle_status,commodity_support_authorization_status,commodity_attribute,commodity_source,commodity_manual_entry_status,commodity_manual_entry_category_type,commodity_machine_type,commodity_application_dimension,commodity_application_dimension_status',
	false,
	void 0
)
export default () => {
	const navigate = useNavigate()
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const formHeader = useRef<TableRefProps>(null)
	const [form] = Form.useForm()

	const [showDrawer, setShowDrawer] = useState<number | object>(0)
	const [showDimensionDrawer, setShowDimensionDrawer] = useState<number | object>(0)

	const [record, setRecord] = useState<any>()
	const [cateOptions, setCateOptions] = useState<null | any[]>(null)
	const [productionOptions, setProductionOptions] = useState<null | any[]>(null)
	const [resultData, setResultData] = useState<Omit<IProps, 'visible' | 'onOk'>>({
		tableColumns: [],
		single: true
	})
	const [showResult, setShowResult] = useState(false)
	const [modal, ModalDOM] = useConfirmModal()
	const [showChooseModal, chooseModal] = useBoolean()
	// 属性弹窗
	const [propertyDrawer, setPropertyDrawer] = useState<string>('')

	const [inputDrawerOpen, setInputDrawerOpen] = useBoolean()
	const [inputDrawerData, setInputDrawerData] = useState<any>()
	const [, setLocalValue] = useLocalStorageState(storageKey(DIMENSION_TO_GROUNDING_KEY))

	const onChangeStatus = (id: number, type: boolean, record: any) => {
		// 启用报错时候用
		setRecord(record)
		showConfirmModal(id, type ? 'start' : 'disabled')
	}

	const onRequest = (values: Partial<Param>) => {
		return new Promise<{ records: Partial<Item>[]; total: number }>(async (resolve, reject) => {
			const { time, categoryIdList, ...rest } = values
			const [timeStart, timeEnd] = time ?? []
			const params = {
				...rest,
				updatedTimeFrom: timeStart ? dayjs(timeStart).format('YYYY-MM-DD') + ' 00:00:00' : null,
				updatedTimeTo: timeEnd ? dayjs(timeEnd).format('YYYY-MM-DD') + ' 23:59:59' : null,
				categoryIdList: categoryIdList?.map((i: any) => {
					return i[i.length - 1]
				})
			}
			const res = user.customerType == 1 ? await getCommodityPage(params) : await getNotGreeCommodityPage(params)

			resolve(res.data)
		})
	}

	const typeConf: { [key: string]: { title: string; permissionId: string; func: (e: Item) => void } } = {
		view: {
			title: '查看',
			permissionId: '/commodity/manage/detail',
			func: (record: Item) => navigate(toAdminPath('/commodity/manage/detail'), { state: { id: record.id } })
		},
		edit: {
			title: '设置',
			permissionId: '/commodity/manage/setting',
			func: (record: Item) => setShowDrawer(record)
		},
		dimension: {
			title: '应用维度',
			permissionId: '/commodity/manage/dimension',
			func: (record: Item) => setShowDimensionDrawer(record)
		},
		property: {
			title: '属性',
			permissionId: '/commodity/manage/property',
			func: (record: Item) => setPropertyDrawer(String(record.id))
		},
		approval: {
			title: '审批单',
			permissionId: '/commodity/manage/approval',
			func: (record: Item) =>
				navigate(toAdminPath('/commodity/manage/approval'), {
					state: { id: record.manualEntryId, processInstanceId: record.manualEntryProcessInstanceId }
					// navigate(toAdminPath('/approval/commodity/view'), {
					// 	state: { businessKey: record.manualEntryId, processInstanceId: record.manualEntryProcessInstanceId }
				})
		},
		manualEdit: {
			title: '录入编辑',
			permissionId: '/commodity/manage/commodity-manual-edit',
			func: (record: Item) => {
				setInputDrawerOpen.on()
				setInputDrawerData(String(record.manualEntryId))
			}
		}
	}

	const handleToApproval = useMemoizedFn((record: Item) => {
		if (!getBtnJurisdiction('/commodity/manage/approval') || !record.statusActionList?.includes('审批单')) {
			message.error('无审批单')
			return
		}
		navigate(toAdminPath('/commodity/manage/approval'), {
			state: { id: record.manualEntryId, processInstanceId: record.manualEntryProcessInstanceId }
			// navigate(toAdminPath('/approval/commodity/view'), {
			// 	state: { businessKey: record.manualEntryId, processInstanceId: record.manualEntryProcessInstanceId }
		})
	})

	const columns: ColumnsType<Item> = [
		{
			title: '序号',
			dataIndex: 'id',
			align: 'center',
			width: 100,
			fixed: true,
			render: (_: any, record: Item, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'id',
			fixed: true,
			className: 'ignore-drag',
			width: 380,
			render: (_: any, record: Item) => {
				const order = ['查看', '设置', '应用维度', '属性', '禁用', '启用', '审批单', '录入编辑']
				const sortList = record.statusActionList?.sort((a, b) => order.indexOf(a) - order.indexOf(b))
				// customerType是否为1 字段值为1则所在组织的总公司为格力 有权限则显示属性按钮
				const authList: string[] = user.customerType === 1 ? sortList : sortList.filter(item => item !== '属性')
				return (
					<Space>
						{authList?.map(o =>
							['启用', '禁用'].includes(o) ? (
								<AuthWrapper key={o} permissionId="/commodity/manage/change-status">
									<Switch
										// 手工录入且审批未通过的需要禁用
										disabled={record.source === 2 && record.manualEntryStatus !== 24}
										size="small"
										checkedChildren="已启用"
										unCheckedChildren="已禁用"
										checked={
											dict['commodity_status']?.find(
												(i: { value: string | number }) => i.value == record.status
											)?.label === '启用'
										}
										onChange={val => onChangeStatus(record.id, val, record)}
									/>
								</AuthWrapper>
							) : (
								<AuthWrapper
									key={o}
									permissionId={Object.values(typeConf).find(i => i.title == o)?.permissionId || ''}
								>
									<Typography.Link
										key={o}
										{...(o == '删除' ? { type: 'danger' } : {})}
										onClick={() =>
											Object.values(typeConf)
												.find(i => i.title == o)
												?.func(record)
										}
									>
										{Object.values(typeConf).find(i => i.title == o)?.title}
									</Typography.Link>
								</AuthWrapper>
							)
						)}
					</Space>
				)
			}
		},
		{
			title: '状态',
			dataIndex: 'status',
			width: 80,
			render: (_: any, record: Item) => (
				<>
					{dict['commodity_status']?.find((i: { value: string | number }) => i.value == record.status)
						?.label == '启用' ? (
						<span style={{ color: '#45af2e' }}>启用</span>
					) : (
						<span style={{ color: '#9D9D9D' }}>禁用</span>
					)}
				</>
			)
		},
		...(user.customerType == 1
			? [
					{
						title: '中台商品状态',
						dataIndex: 'dataType',
						width: 160,
						render: (_: any, record: Item) => {
							if (!record.dataType) {
								return '--'
							}
							const statusLabel = dict['commodity_handle_status']?.find(
								(i: { value: string | number }) => i.value == record.handleStatus
							)?.label
							return (
								<div className={Styles['data-type']} style={{ paddingLeft: 12 }}>
									<Badge
										dot
										offset={[-35, 12]}
										color={({ 1: 'purple', 2: 'gold', 3: 'gray' } as any)[_]}
									>
										{
											dict['commodity_data_type']?.find(
												(i: { value: string | number }) => i.value == record.dataType
											)?.label
										}
									</Badge>
									<Tag color={statusLabel === '已处理' ? 'success' : 'error'}>{statusLabel}</Tag>
								</div>
							)
						}
					}
			  ]
			: [
					{
						title: '授权状态',
						dataIndex: 'authorizationStatus',
						width: 130,
						render: (_: any, record: Item) => (
							<>
								{
									dict['commodity_support_authorization_status']?.find(
										(i: { value: string | number }) => i.value == record.authorizationStatus
									)?.label
								}
							</>
						)
					}
			  ]),
		{
			title: '单机/整机',
			width: 280,
			dataIndex: 'machineType',
			render: (_, record) => {
				if (!record.machineType) {
					return '--'
				}
				return (
					<>
						{
							dict['commodity_machine_type']?.find(
								(i: { value: string | number }) => i.value == record.machineType
							)?.label
						}
					</>
				)
			}
		},
		{
			title: '类目',
			width: 280,
			dataIndex: 'categoryPathName',
			sorter: (a, b) => a.categoryPathName?.localeCompare(b?.categoryPathName)
		},
		{
			title: '品牌',
			dataIndex: 'brand',
			width: 100,
			render: (text: string, record: any) => showStringByLength(text, 12) || '--'
		},
		{
			title: '型号',
			dataIndex: 'model',
			width: 200
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			width: 200,
			render: v => v || '--'
		},
		{
			title: '应用维度',
			dataIndex: 'applicationDimension',
			width: 200,
			render: (text: string) =>
				text ? (
					<div>
						{dict['commodity_application_dimension']?.find(
							(o: { label: string; value: string }) => o.value == text
						)?.label ?? '--'}
					</div>
				) : (
					'--'
				)
		},
		{
			title: '属性',
			width: 100,
			dataIndex: 'attribute',
			render: (text: string) =>
				text ? (
					<b style={{ color: Number(text) == 1 ? '#503fa6' : '#F3B617' }}>
						{
							dict['commodity_attribute']?.find((o: { label: string; value: string }) => o.value == text)
								?.label
						}
					</b>
				) : (
					'--'
				)
		},
		...(user.customerType == 1
			? [
					{
						title: '商品来源',
						dataIndex: 'source',
						width: 130,
						render: (_: any, record: Item) => (
							<div>
								{
									dict['commodity_source']?.find(
										(i: { value: string | number }) => i.value == record.source
									)?.label
								}
							</div>
						)
                    },
                    {
                        title: '咨询子单号',
                        dataIndex: 'consultationItemCode',
                        width: 200,
                        render: (_: string) => _ || '-'
                    },
					{
						title: '录入审批',
						dataIndex: 'manualEntryStatus',
						width: 130,
						render: (value: any, record: Item) => {
							if (value) {
								const text = dict['commodity_manual_entry_status']?.find(
									(i: { value: string | number }) => i.value == value
								)?.label
								const processInstanceName = record?.manualEntryProcessInstanceName
								if (text) {
									return (
										<div
											onClick={() => handleToApproval(record)}
											style={{ display: 'flex', flexDirection: 'column' }}
										>
											<span style={{ color: ManualStatusColor[text] }}>{text}</span>
											{processInstanceName ? (
												<span style={{ color: '#666666' }}>{`(${processInstanceName})`}</span>
											) : null}
										</div>
									)
								}
							}
							return '--'
						}
					},
					{
						title: '生产状态',
						dataIndex: 'productionStateName',
						width: 130,
						render: (v: any, record: Item) => v || '--'
					}
			  ]
			: []),
		{
			title: '单位',
			width: 80,
			dataIndex: 'unit',
			render: (text: string, record: any) => showStringByLength(text, 5)
		},
		{
			title: '更新人',
			width: 130,
			dataIndex: 'updatedByName',
			render: (text: string, record: any) => showStringByLength(text, 5)
		},
		{
			title: '更新时间',
			width: 210,
			render: (_: any, record: Item) => (
				<>{record.updatedTime ? dayjs(record.updatedTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			),
			sorter: (a: any, b: any) => {
				let aTime = new Date(a.updatedTime).getTime()
				let bTime = new Date(b.updatedTime).getTime()
				return aTime - bTime
			}
		},
		...(user.customerType == 1
			? [
					{
						title: (
							<>
								自动启用上架{' '}
								<Tooltip
									className={Styles['tooltip']}
									styles={{
										body: {
											color: '#333'
										}
									}}
									color="#fff"
									placement="top"
									zIndex={1000}
									title={
										'具备【大小类系列、标品/非标、应用维度、生产信息、商品标题、主图】且【状态=未上架】时，是否自动启用上架'
									}
								>
									<QuestionCircleFilled style={{ color: '#9d9d9d' }} />
								</Tooltip>
							</>
						),
						width: 180,
						dataIndex: 'autoEnableShelf',
						render: (_: any, record: Item) => <>{_ == 1 ? '是' : '否'}</>
					}
			  ]
			: [])
	]

	// 启用，禁用，删除
	const handleItem = (ids: React.Key[] | React.Key, type: number) => {
		const operateTypeConf: { [key: number]: string } = {
			1: '启用',
			2: '禁用',
			3: '删除'
		}
		handleOperate({
			id: ids,
			operationType: type
		})
			.then((res: any) => {
				formHeader.current?.tableInit()
				modal.close()

				if (res.code == '00000') {
					message.success(`已成功${operateTypeConf[type]}商品`)
				} else {
					message.error(`${res.msg}`)
				}
			})
			.catch(err => {
				if (err.response.data.popupType == 2) {
					console.log('code', err.response.data.code)
					let btnText = '确定'
					if (SPECIAL_MANAGE_ERROR_CODE_LIST.includes(err.response.data.code)) {
						btnText = '去处理'
					}
					modal.open({
						width: 360,
						title: '操作失败',
						onCancel: () => modal.close(),
						description: `${operateTypeConf[type]}商品`,
						content: (
							<div style={{ marginBottom: 8, fontSize: 12, color: '#333' }}>{err.response.data.msg}</div>
						),
						warningMsg: '操作失败，请检查！',
						footer: [
							{
								key: 'submit',
								type: 'primary',
								onClick: () => handleOperateError(err.response.data.code),
								btnText
							}
						]
					})
				} else {
					message.error(`${err.response.data.msg}`)
				}
			})
	}

	// 启用，禁用错误处理
	const handleOperateError = useMemoizedFn((code: string) => {
		modal.close()
		if (code === SPECIAL_MANAGE_ERROR_CODE.SETTING) {
			if (getBtnJurisdiction('/commodity/manage/setting')) {
				setShowDrawer(record)
			} else {
				message.error('没有【商品中心-商品管理-设置】菜单权限')
			}
		}
		if (code === SPECIAL_MANAGE_ERROR_CODE.DIMENSION) {
			if (getBtnJurisdiction('/commodity/manage/dimension')) {
				setShowDimensionDrawer(record)
			} else {
				message.error('没有【商品中心-商品管理-应用维度】菜单权限')
			}
		}
	})

	const handleBatchItems = (param: object, type: number) => {
		const fn = async (param: object, type: number) => {
			const apiConf: { [key: number]: Function } = {
				1: putBatchOperation,
				2: putBatchOperation,
				3: batchDimension,
				4: batchAttribute
			}

			const res: {
				data: {
					failCommodityList: {
						brand: string
						category: string
						code: string
						failReason: string
						id: number
						model: string
						unit: string
					}[]
					failNum: number
					successNum: number
				}
			} = await apiConf[type](param)
			// formHeader.current?.tableInit()
			modal.close()
			const { failCommodityList, failNum, successNum } = res.data
			const typeConf: { [key: number]: string } = {
				1: '启用',
				2: '禁用',
				3: '操作',
				4: '操作'
			}
			// if (!failCommodityList.length) message.success(`已成功${typeConf[type]}商品`)
			// if (failCommodityList.length && failNum) {
			setResultData({
				tableColumns: [
					{
						title: '类目',
						dataIndex: 'categoryPathName',
						render: (v: string) => v || '--'
					},
					{
						title: '商品型号',
						dataIndex: 'model',
						render: (v: string) => v || '--'
					},
					{
						title: '商品编码',
						dataIndex: 'code',
						render: (v: string) => v || '--'
					},
					{
						title: '失败原因',
						dataIndex: 'failReason',
						render: (v: string) => v || '--'
					}
				],
				title: '批量操作结果',
				single: true,
				successCount: successNum,
				failureCount: failNum,
				failList: failCommodityList
			})
			setShowResult(true)
			// }
			formHeader.current?.tableInit()
			setTableSelectedRowKeys([])
			setTableSelectedRows([])
		}
		if (type > 2) {
			form.validateFields().then(() => fn(param, type))
		} else {
			fn(param, type)
		}
	}

	const showConfirmModal = (ids: React.Key[] | React.Key, type: string) => {
		const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
			start: {
				title: '启用确认',
				description: '启用商品',
				warningMsg: (
					<>
						商品启用后，可被各业务模块选择。 <br />
						你还要继续吗？
					</>
				),
				footer: [
					{
						key: 'back',
						onClick: () => modal.close(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						onClick: () => handleItem(ids, 1),
						btnText: '启用'
					}
				]
			},
			disabled: {
				title: '禁用确认',
				description: '禁用商品',
				content: <>商品禁用后，各业务模块将无法选择。</>,
				warningMsg: '你还要继续吗？',
				footer: [
					{
						key: 'back',
						ghost: true,
						type: 'primary',
						onClick: () => modal.close(),
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleItem(ids, 2),
						btnText: '禁用'
					}
				]
			},
			update: {
				title: '更新确认',
				description: '更新商品',
				content: (
					<>
						<ul>
							<li>列表已存在的商品仅更新数据，状态不变；</li>
							<li>列表不存在的商品将新增，且状态默认“禁用”；</li>
						</ul>
					</>
				),
				warningMsg: '请确认，是否继续更新？',
				num: (ids as React.Key[]).length,
				footer: [
					{
						key: 'back',
						onClick: () => modal.close(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						showLoading: true,
						onClick: () => updateSubmit(ids),
						btnText: '更新'
					}
				]
			},
			batchStart: {
				title: '批量-启用确认',
				description: '启用商品',
				content: <>启用后，商品可被各模块选择</>,
				warningMsg: '请确认，是否继续？',
				num: (ids as React.Key[]).length,
				footer: [
					{
						key: 'back',
						onClick: () => modal.close(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						showLoading: true,
						onClick: () => handleBatchItems({ idList: ids as number[], operationType: 1 }, 1),
						btnText: '批量启用'
					}
				]
			},
			batchDisabled: {
				title: '批量-禁用确认',
				description: '禁用商品',
				content: <>禁用后，商品不可被各模块选择</>,
				warningMsg: '请确认，是否继续？',
				num: (ids as React.Key[]).length,
				footer: [
					{
						key: 'back',
						onClick: () => modal.close(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						ghost: true,
						danger: true,
						showLoading: true,
						onClick: () => handleBatchItems({ idList: ids as number[], operationType: 2 }, 2),
						btnText: '批量禁用'
					}
				]
			},
			dimension: {
				title: '批量-设置',
				description: '设置应用维度',
				content: <>已勾选商品将填入以下【应用维度】</>,
				warningMsg: '请确认，是否继续？',
				num: (ids as React.Key[]).length,
				errList: (
					<Form form={form}>
						<Form.Item
							name={'dimension'}
							label="应用维度"
							rules={[
								{ required: true, message: '请选择应用维度' },
								{
									validator: (_, value) => {
										if (!value || value == 2) {
											return Promise.resolve()
										}
										return Promise.reject(new Error('指定生产用编码只能单个设置'))
									}
								}
							]}
						>
							<Select placeholder="请选择" options={dict['commodity_application_dimension']}></Select>
						</Form.Item>
					</Form>
				),
				footer: [
					{
						key: 'back',
						onClick: () => modal.close(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						onClick: () =>
							handleBatchItems(
								{ applicationDimension: form.getFieldValue('dimension'), commodityIdList: ids },
								3
							),
						btnText: '批量填入'
					}
				]
			},
			nonstandard: {
				title: '批量-设置',
				description: '设置标品/非标',
				content: <>已勾选商品将填入以下【商品属性】</>,
				warningMsg: '请确认，是否继续？',
				num: (ids as React.Key[]).length,
				errList: (
					<Form form={form} validateTrigger="onChange">
						<Form.Item
							name={'attribute'}
							label="商品属性"
							rules={[{ required: true, message: '请选择商品属性' }]}
							validateTrigger="onChange"
						>
							<Select placeholder="请选择" options={dict['commodity_attribute']}></Select>
						</Form.Item>
					</Form>
				),
				footer: [
					{
						key: 'back',
						onClick: () => modal.close(),
						ghost: true,
						type: 'primary',
						btnText: '取消'
					},
					{
						key: 'submit',
						type: 'primary',
						onClick: () =>
							handleBatchItems({ attribute: form.getFieldValue('attribute'), commodityIdList: ids }, 4),
						btnText: '批量填入'
					}
				]
			}
		}
		modal.open({
			...modalOption[type],
			onCancel: () => modal.close()
		})
	}

	const updateSubmit = async (ids: React.Key[] | React.Key) => {
		const res: any = await updateCommodityGree({ idList: ids })
		if (res.code == '00000') {
			chooseModal.off()
			message.success('更新成功')
			modal.close()
			setResultData({
				tableColumns: [
					{
						title: '类目',
						dataIndex: 'categoryNamePath'
					},
					{
						title: '型号',
						dataIndex: 'model'
					},
					{
						title: '商品编码',
						dataIndex: 'code'
					},
					{
						title: '失败原因',
						dataIndex: 'failReason'
					}
				],
				title: '更新商品结果',
				single: true,
				successCount: res.data.successNum,
				failureCount: res.data.failureNum,
				failList: res.data.failureList
			})
			setShowResult(true)
			formHeader.current?.tableInit()
		} else {
			message.error(res.msg)
		}
	}
	useMount(() => {
		getCateData()
		getProductionOpt()
	})
	const getCateData = async () => {
		const res = await getCategoryTree()
		let tempData = res.data
		const convertData = (data: Array<any>) => {
			data.forEach(item => {
				if (item.children) {
					convertData(item.children)
				}
				item.key = item.id
			})
		}
		convertData(tempData)
		setCateOptions(tempData)
	}
	const getProductionOpt = async () => {
		const res = await getProductionStateOptions()
		setProductionOptions(res.data)
	}
	const updateNonGree = () => {
		updateCommodity()
			.then((res: any) => {
				if (res.code == '00000') {
					message.success('更新成功')
					formHeader.current?.tableInit()
				}
			})
			.catch(err => {
				message.error(err.msg)
			})
	}
	const handleSubmitSetting = (data: object) => {
		handleSetting(data)
			.then((resp: any) => {
				if (resp.code == '00000') {
					message.success('设置成功')
					formHeader.current?.tableInit()
					setShowDrawer(0)
				}
			})
			.catch(err => {
				if (err.popupType == 2) {
					modal.open({
						title: '设置失败',
						onCancel: () => modal.close(),
						description: err.msg,
						warningMsg: '设置失败，请检查！',
						footer: [
							{
								key: 'submit',
								type: 'primary',
								onClick: () => modal.close(),
								btnText: '确定'
							}
						]
					})
				}
			})
	}

	const [tableSelectedRowKeys, setTableSelectedRowKeys] = useState<React.Key[]>([])
	const [tableSelectedRows, setTableSelectedRows] = useState<Item[]>([])
	const RenderBatchBtn = () => {
		if (!tableSelectedRowKeys.length) return []
		const uniqueArr = Array.from(new Set(tableSelectedRows.map(i => i.status)))
		if (uniqueArr.length > 1) return []
		const isActive =
			dict['commodity_status'].find((i: { value: string }) => Number(i.value) === uniqueArr[0])?.label === '启用'
		return [
			{
				type: 'html',
				children: (
					<AuthWrapper permissionId="/commodity/manage/change-status">
						<Button
							danger
							onClick={() =>
								showConfirmModal(tableSelectedRowKeys, isActive ? 'batchDisabled' : 'batchStart')
							}
						>
							{isActive ? `批量禁用` : `批量启用`}
						</Button>
					</AuthWrapper>
				)
			}
		]
	}

	const rowSelection: TableRowSelection<Item> = {
		columnWidth: 48,
		selectedRowKeys: tableSelectedRowKeys,
		type: 'checkbox' as 'checkbox',
		onChange: (selectedRowKeys: React.Key[], selectedRows: Item[]) => {
			setTableSelectedRowKeys(selectedRowKeys)
			setTableSelectedRows(selectedRows)
			console.log('tableSelect', selectedRowKeys, selectedRows)
		},
		getCheckboxProps: record => {
			return {
				// 手工录入且审批未通过的需要禁用
				disabled: record.source === 2 && record.manualEntryStatus !== 24
			}
		}
	}

	const handleInputDrawerClose = useMemoizedFn((refresh?: boolean) => {
		if (refresh) {
			formHeader.current?.tableInit()
			getCateData()
		}
		setInputDrawerOpen.off()
		setInputDrawerData(undefined)
	})
	const actions = useMemo(() => {
		return [
			...(user.customerType == 1
				? [
						{
							type: 'primary',
							src: `${stripAdminPath(location.pathname)}/update-gree`,
							text: '更新商品(中台)',
							onClick: () => chooseModal.on()
						},
						{
							type: 'primary',
							src: `${stripAdminPath(location.pathname)}/commodity-manual`,
							children: '手工录入商品',
							onClick: () => setInputDrawerOpen.on()
						},
						{
							type: 'primary',
							src: `${stripAdminPath(location.pathname)}/batch-manage`,
							children: '批量快捷管理',
							onClick: () => navigate(toAdminPath('/commodity/manage/batch-manage'))
						}
				  ]
				: [
						{
							type: 'primary',
							src: `${stripAdminPath(location.pathname)}/update-nogree`,
							text: '更新商品(上游权限)',
							onClick: () => updateNonGree()
						}
				  ]),
			...RenderBatchBtn(),
			...(tableSelectedRowKeys.length > 0 &&
			(getBtnJurisdiction('/commodity/manage/setting') || getBtnJurisdiction('/commodity/manage/dimension'))
				? [
						{
							type: 'html',
							children: (
								<Dropdown
									menu={{
										items: multiSettingConf(
											user.customerType == 1,
											getBtnJurisdiction('/commodity/manage/setting'),
											getBtnJurisdiction('/commodity/manage/dimension')
										).map(o => ({
											key: o.key,
											label: (
												<a onClick={() => showConfirmModal(tableSelectedRowKeys, o.key)}>
													{o.title}
												</a>
											)
										}))
									}}
									placement="bottomLeft"
									arrow
								>
									<Button type="primary">批量设置</Button>
								</Dropdown>
							)
						}
				  ]
				: [])
		]
	}, [user.customerType, tableSelectedRowKeys])
	// 去上下架页面
	const handleToGrounding = useMemoizedFn((data: { groundingId: number; commodityId: string }) => {
		modal.close()
		if (getBtnJurisdiction('/commodity-management/grounding-commodity/edit')) {
			setLocalValue({
				groundingId: data.groundingId,
				commodityId: data.commodityId
			})
			navigate(toAdminPath('/commodity-management/grounding-commodity'))
		} else {
			message.error('没有【商城管理-上下架管理-编辑】菜单权限')
		}
	})

	// 提交应用维度
	const handleSubmitDimension = useMemoizedFn(async (data: any) => {
		setCommodityApplicationDimension(data)
			.then((resp: any) => {
				if (!resp.data) {
					message.success('设置成功')
					formHeader.current?.tableInit()
					setShowDimensionDrawer(0)
				} else {
					modal.open({
						title: '操作失败',
						onCancel: () => modal.close(),
						description: '应用维度设置',
						content: (
							<div style={{ marginBottom: 8, fontSize: 12, color: '#333' }}>
								商品已上架，需先配置上架的生产用编码， (应用维度设置失败，生产用编码状态设置成功)
							</div>
						),
						warningMsg: '操作失败，请检查！',
						footer: [
							{
								key: 'submit',
								type: 'primary',
								onClick: () =>
									handleToGrounding({
										groundingId: resp.data,
										commodityId: data.id
									}),
								btnText: '去处理'
							}
						]
					})
				}
			})
			.catch(err => {
				if (err?.response?.data?.popupType == 2 || err?.popupType === 2) {
					modal.open({
						title: '操作失败',
						onCancel: () => modal.close(),
						description: '应用维度设置',
						content: (
							<div style={{ marginBottom: 8, fontSize: 12, color: '#333' }}>
								{err?.response?.data?.msg ?? err?.msg}
							</div>
						),
						warningMsg: '操作失败，请检查！',
						footer: [
							{
								key: 'submit',
								type: 'primary',
								onClick: () => modal.close(),
								btnText: '确定'
							}
						]
					})
				}
			})
	})

	return (
		<>
			<TableRender
				ref={formHeader}
				query={{ properties: formInputList(user.customerType == 1, cateOptions, productionOptions) }}
				actions={actions}
				columns={columns}
				rowSelection={getBtnJurisdiction('/commodity/manage/change-status') ? rowSelection : undefined}
				scroll={{ x: 2800 }}
				onRequest={onRequest}
				virtual
				onQueryChange={() => {
					setTableSelectedRowKeys([])
					setTableSelectedRows([])
				}}
			/>
			{ModalDOM}
			<ResultModal visible={showResult} {...resultData} onOk={() => setShowResult(false)} />
			<ChooseTable
				options={dict}
				visible={showChooseModal}
				onOk={(ids: React.Key[]) => showConfirmModal(ids, 'update')}
				onCancel={() => chooseModal.off()}
			/>
			{!!showDrawer && (
				<SettingDrawer
					options={dict['commodity_attribute']}
					data={showDrawer as any}
					onSubmit={handleSubmitSetting}
					onClose={() => setShowDrawer(0)}
				/>
			)}

			{!!showDimensionDrawer && (
				<DimensionDrawer
					open={!!showDimensionDrawer}
					options={dict['commodity_application_dimension']}
					statusDict={dict['commodity_application_dimension_status']}
					data={showDimensionDrawer as any}
					onSubmit={handleSubmitDimension}
					onClose={() => setShowDimensionDrawer(0)}
				/>
			)}
			{!!propertyDrawer && (
				<PropertyDrawer open={!!propertyDrawer} onClose={() => setPropertyDrawer('')} code={propertyDrawer} />
			)}
			{inputDrawerOpen && (
				<InputGoodsDrawers
					cateOptions={cateOptions}
					id={inputDrawerData}
					open={inputDrawerOpen}
					onClose={handleInputDrawerClose}
				/>
			)}
		</>
	)
}
