import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { Pagination, State, TFormData, HistoryState, Columns } from './interface'
import { getColumns, getSchema, pagination } from './config'
import { ReactBus } from '@/utils/common'
import { Button, Checkbox, Divider, Drawer, Form, message, Space, Table } from '@shared/deps/antd'

import { STANDARD_SALES_APPROVAL_PERMISSION } from '../config'
import SingleSubmit from '../components/single-submit'
import Stock from '../components/stock'
import {
	getDetailForUpdate,
	produceBatchSubmit,
	salesStandardOrder,
	stockFull
} from '@/api/produce-center/sales-approval'
import TableConfig from '@/components/table-config'
import AuthWrapper from '@/components/auth-wrapper'
import ResultModal, { ModalState } from '@/views/auth-management/common-components/result-modal'
import Submit from '../components/submit'
import { useBoolean } from '@/hooks'
import useDepartmentOptions from '../hooks'
export default function index() {
	let form = useRef<FormInstance>(null)
	let [tabForm] = Form.useForm()
	const navigate = useNavigate()
	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<Columns[]>([])
	const [isDisplayHandled, setIsDisplayHandled] = useState(
		HistoryState?.tab?.standardOrder?.params?.isDisplayHandled || false
	)
	const [batchBtnLoading, setBatchBtnLoading] = useBoolean(false)
	let [state, setState] = useSetState<Partial<State>>({
		loading: false,
		data: [],
		total: 0,
		pagination
	})

	const [submitOpen, setSubmitOpen] = useSetState({
		open: false,
		orderType: 1,
		isEdit: false,
		id: 0
	})
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '操作确认',
		open: false,
		loading: false,
		tips: true,
		contTxt: undefined,
		children: <></>
	})
	const [singleOpen, setSingleOpen] = useSetState({
		isEdit: false,
		deliveryTime: 0,
		open: false,
		id: 0
	})
	const [stockOpen, setStockOpen] = useSetState({
		open: false,
		machineType: 0,
		id: 0
	})
	const [departmentOptions] = useDepartmentOptions()

	const searchBtnPage: React.FC<WidgetProps> = () => {
		const onReset = () => {
			form.current?.resetFields()
			setSelectedRowKeys([])
			setSelectedRows([])
			ReactBus.$emit('update-sub-menu', {
				tabKey: HistoryState?.tabKey,
				pagination,
				tab: {
					...HistoryState?.tab,
					standardOrder: null
				}
			})
			getDataSource({ params: { isDisplayHandled }, data: { pagination } })
		}
		const onSearch = (e: React.MouseEvent) => {
			e.preventDefault()
			form.current?.validateFields().then(formData => {
				ReactBus.$emit('update-sub-menu', {
					tabKey: HistoryState?.tabKey,
					pagination,
					tab: {
						...HistoryState?.tab,
						standardOrder: {
							params: {
								...formData,
								...pagination,
								isDisplayHandled
							},
							formData
						}
					}
				})
				getDataSource({
					params: {
						...formData,
						...pagination,
						isDisplayHandled
					},
					data: { pagination }
				})
			})
		}
		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}
	const getDataSource = useMemoizedFn((value?: Partial<{ params: object; data: object }>) => {
		const { params, data } = value ?? {}
		setState({ loading: true, ...data })
		setSelectedRowKeys([])
		setSelectedRows([])
		tabForm?.resetFields()
		tabForm?.setFields([])
		console.log('params', params)

		salesStandardOrder(params ?? pagination)
			.then(({ data }) => {
				const { records, total } = data ?? {}
				// records[0].statusActionList = ['查看', '审批']
				setState({
					data: records,
					total
				})
			})
			.finally(() => {
				setState({ loading: false })
			})
	})
	const getParams = useMemoizedFn((info: Partial<{ formData: Partial<TFormData>; pagination: Pagination }>) => {
		const { formData, pagination } = info ?? {}

		const params = {
			...formData,
			...pagination
		}
		const history = {
			pagination,
			tabKey: HistoryState?.tabKey,
			tab: {
				...HistoryState?.tab,
				standardOrder: {
					formData,
					pagination,
					params
				}
			}
		}
		ReactBus.$emit('update-sub-menu', history)
		return params
	})
	const init = () => {
		ReactBus.$emit('update-sub-menu', {
			...HistoryState,
			tabKey: 'standardOrder'
		})
		getPageList()
	}
	const [firstGet, setFristGet] = useState(true)
	useEffect(() => {
		const { tab, tabKey } = HistoryState ?? {}
		console.log(HistoryState)

		if (firstGet) {
			setFristGet(false)
		} else {
			getDataSource({
				params: { ...tab?.standardOrder?.params, ...pagination, isDisplayHandled },
				data: { pagination: pagination }
			})
		}
		const history = {
			pagination,
			tabKey,
			tab: {
				...tab,
				standardOrder: {
					formData: { ...tab?.standardOrder?.formData, ...pagination, isDisplayHandled },
					pagination: pagination,
					params: { ...tab?.standardOrder?.params, ...pagination, isDisplayHandled }
				}
			}
		}
		ReactBus.$emit('update-sub-menu', history)
	}, [isDisplayHandled])
	// 获取数据
	const getPageList = useMemoizedFn(() => {
		const { tab } = HistoryState ?? {}
		let { formData, pagination: hisPagination, params } = tab?.standardOrder ?? {}
		form.current?.setValues(formData)
		console.log(formData)

		setIsDisplayHandled(!!params?.isDisplayHandled)
		setSelectedRowKeys([])
		setSelectedRows([])
		console.log(hisPagination)

		getDataSource({
			params: { ...params, ...pagination, ...hisPagination, isDisplayHandled },
			data: { pagination: hisPagination ?? pagination }
		})
	})
	const watch = {
		'#': (formData: object) => {
			const { tab } = HistoryState ?? {}
			let { pagination: hisPagination, params } = tab?.standardOrder ?? {}
			ReactBus.$emit('update-sub-menu', {
				...HistoryState,
				tab: {
					...tab,
					standardOrder: {
						formData: { ...formData, isDisplayHandled },
						pagination: hisPagination ?? pagination,
						params: { ...params, ...formData, isDisplayHandled }
					}
				}
			})
		}
	}
	const handleMap = {
		查看: {
			key: 'check',
			permissionId: STANDARD_SALES_APPROVAL_PERMISSION.DETAIL,
			fn: (e: Columns) => see(e)
		},
		提交: {
			key: 'submit',
			permissionId: STANDARD_SALES_APPROVAL_PERMISSION.SUBMIT,
			fn: (e: Columns) =>
				setSubmitOpen({
					open: true,
					isEdit: false,
					id: e.id
				})
		},
		库存充足: {
			key: 'stock',
			permissionId: STANDARD_SALES_APPROVAL_PERMISSION.FULL_STOCK,
			fn: (e: Columns) => {
				setModal_obj({
					open: true,
					tips: false,
					width: 500,
					onOk: async () => {
						await stockFull([e?.id])
						message.success('生产任务单状态更新成功')
						setModal_obj({ open: false })
						getPageList()
					},
					contTxt: {
						title: '库存充足',
						txt: '此商品无需排产，库存数量满足',
						warn: '确认后此订单商品无法进行排产，是否继续？'
					}
				})
			}
		},
		单机提交: {
			key: 'onesubmit',
			permissionId: STANDARD_SALES_APPROVAL_PERMISSION.ONE_MACHINE_SUBMIT,
			fn: (e: Columns) => submit(e)
		},
		查看库存: {
			key: 'checkstock',
			permissionId: STANDARD_SALES_APPROVAL_PERMISSION.DETAIL,
			fn: (e: Columns) => {
				console.log(e)

				setStockOpen({ open: true, id: e.id, machineType: e.machineType })
			}
		},
		修订: {
			key: 'edit',
			permissionId: STANDARD_SALES_APPROVAL_PERMISSION.EDIT,
			fn: async (e: Columns) => {
				// let res = await getDetailForUpdate(e.id)
				if (e?.productionScheduleType === 1) {
					setSubmitOpen({ open: true, isEdit: true, id: e.id })
				} else {
					setSingleOpen({ open: true, isEdit: true, id: e.id })
				}
			}
		}
	}
	const see = (e: Columns) => {
		navigate('/produce-center/sales-approval/detail', {
			state: { id: e.id, orderType: 1, productionScheduleType: e.productionScheduleType }
		})
	}
	const submit = (e: Columns) => {
		console.log(e)
		setSingleOpen({
			open: true,
			isEdit: false,
			deliveryTime: e.deliveryDate,
			id: e.id
		})
	}
	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		setSelectedRowKeys([])
		setSelectedRows([])
		const { tab } = HistoryState ?? {}
		const pagination = { ...state.pagination, page: size === state.pagination?.size ? page : 1, size }
		const params = getParams({ formData: tab?.standardOrder?.formData, pagination })
		getDataSource({ params: { ...params, isDisplayHandled }, data: { pagination } })
	})
	const onSelectChange = useMemoizedFn((newSelectedRowKeys: React.Key[], newSelectedRows: Columns[]) => {
		if (newSelectedRowKeys?.length > 20) {
			message.error('批量提交每次操作不能超过20条')
		}
		setSelectedRowKeys(newSelectedRowKeys)
		setSelectedRows(newSelectedRows)
	})
	const rowSelection = {
		selectedRowKeys,
		getCheckboxProps: (record: Columns) => ({
			disabled: ![138, 23].includes(record?.productionScheduleStatus)
		}),
		onChange: onSelectChange
	}
	/*批量提交*/
	const batchSubmit = useMemoizedFn(() => {
		if (selectedRowKeys?.length > 20) {
			return message.error('批量提交每次操作不能超过20条')
		}
		tabForm?.validateFields().then(async res => {
			console.log(res)
			setModal_obj({
				open: true,
				tips: false,
				title: '操作确认',
				width: 500,
				onOk: async () => {
					let list = []
					for (let key in res) {
						if (res[key]?.productionBatch) {
							list.push({ id: key, ...res[key] })
						}
					}
					try {
						setBatchBtnLoading.on()
						await produceBatchSubmit(list)
						setModal_obj({ open: false })
						setBatchBtnLoading.off()
						message.success('批量提交成功')
						getPageList()
					} catch (error) {
						setBatchBtnLoading.off()
					}
				},
				contTxt: {
					title: '批量操作',
					txt: '请核对所勾选内容生产数量是否正确？',
					warn: '确认后所勾选内容进入生产环节，是否继续？'
				}
			})
		})
	})
	/*批量库存充足*/
	const batchFillStock = useMemoizedFn(() => {
		setModal_obj({
			open: true,
			tips: false,
			title: '操作确认',
			width: 500,
			onOk: async () => {
				await stockFull(selectedRowKeys)
				message.success('生产任务单状态更新成功')
				setModal_obj({ open: false })
				getPageList()
			},
			contTxt: {
				title: '库存充足',
				txt: '所勾选内容库存均满足么？',
				warn: '确认后勾选内容无法在进行排产，是否继续？'
			}
		})
	})
	return (
		<div>
			<FormRender
				ref={form}
				disabled={state.loading}
				schema={getSchema(departmentOptions)}
				widgets={{ searchBtnPage }}
				watch={watch}
				onMount={init}
			/>
			<Divider style={{ marginTop: '8px', marginBottom: '16px' }} />
			<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
				<Space>
					<AuthWrapper permissionId={STANDARD_SALES_APPROVAL_PERMISSION?.BATCH_SUBMIT!}>
						{selectedRows?.filter(v => v.statusActionList.includes('批量提交'))?.length ==
							selectedRows?.length && selectedRows?.length > 0 ? (
							<Button
								type="primary"
								loading={batchBtnLoading}
								disabled={selectedRowKeys?.length === 0}
								onClick={e => batchSubmit()}
							>
								批量提交
							</Button>
						) : (
							<></>
						)}
					</AuthWrapper>
					<AuthWrapper permissionId={STANDARD_SALES_APPROVAL_PERMISSION?.BATCH_FULL_STOCK!}>
						{selectedRows?.filter(v => v.statusActionList.includes('库存充足'))?.length ==
							selectedRows?.length && selectedRows?.length > 0 ? (
							<Button
								type="primary"
								loading={batchBtnLoading}
								disabled={selectedRowKeys?.length === 0}
								onClick={e => batchFillStock()}
							>
								库存充足
							</Button>
						) : (
							<></>
						)}
					</AuthWrapper>
				</Space>
				<Space size={16}>
					{Boolean(selectedRowKeys?.length) && (
						<div>
							已选择
							<span style={{ fontWeight: 'bold', color: '#503FA6' }}>{selectedRowKeys?.length}</span>项
						</div>
					)}
					<Checkbox
						checked={isDisplayHandled}
						onChange={e => {
							console.log(e)
							setIsDisplayHandled(e?.target?.checked)
						}}
					>
						显示已处理
					</Checkbox>
				</Space>
			</div>

			<Form form={tabForm}>
				<TableConfig
					columns={getColumns(handleMap, selectedRowKeys)}
					dataSource={state?.data}
					rowSelection={rowSelection}
					rowKey={record => record?.id}
					loading={state?.loading}
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						current: state.pagination?.page,
						pageSize: state.pagination?.size,
						total: state.total,
						showTotal: total => `共 ${total} 条`,
						onChange: onPaginationChange
					}}
					scroll={{ x: 1920 }}
				></TableConfig>
			</Form>
			<SingleSubmit
				orderType={1}
				openData={singleOpen}
				setOpen={setSingleOpen}
				updataList={getPageList}
			></SingleSubmit>
			<Submit updataPage={getPageList} submitOpen={submitOpen} setSubmitOpen={setSubmitOpen}></Submit>

			<Stock stockOpen={stockOpen} setStockOpen={setStockOpen}></Stock>
			<ResultModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				footer={modal_obj.footer}
				{...modal_obj}
			>
				{modal_obj.children}
			</ResultModal>
		</div>
	)
}
