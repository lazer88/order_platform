// 未接入通用模板代码
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { CONSULT_TECHNICAL_PERMISSION, Columns, LocationState, searchSchema, tabColumns } from './config'
import modules from './index.module.scss'
import FormRender, { FormInstance } from '@/components/form-render'
import {
	Button,
	Cascader,
	Checkbox,
	Dropdown,
	Form,
	MenuProps,
	PaginationProps,
	Popover,
	Table,
	Tooltip,
	message
} from '@shared/deps/antd'
import ReactBus from '@/utils/react-bus'
import { useSetState } from '@shared/deps/ahooks'

import ProductSelection from './product-selection'
import { getCategoryTree } from '@/api/commodity'
import { consultTechnologyPage, receiveOrder } from '@/api/consult/technical'
import Detail from './other-technology/detail'
import Approval from './other-technology/approval'
import AuthWrapper from '@/components/auth-wrapper'
import { useBoolean } from '@/hooks'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import { DrawerProps } from '@/components/drawer'
import { TShowType } from '../consult-order/futures'
import dayjs from '@shared/deps/dayjs'
import { dict } from '@shared/src/views/consult-technology/product-selection/config'
import TableConfig from '@/components/table-config'
// import Right from './right'

type TabState = {
	loading: boolean
	data: Columns[]
	total: number
}

type SingleValueType = (string | number)[]

type cationList = {
	id: number
	key: number
	level: number
	name: string
	parentId: number
	children: cationList[]
}

export interface MyDrawerProps extends DrawerProps {
	type: number
	state: TShowType //see 是查看，receive 是接单， approve 是审批
	loading?: boolean
	statusActionList?: string[]
}

export default () => {
	const navigate: any = useNavigate()
	// 产品系列树
	const [cateOptions, setCateOptions] = useState<undefined | cationList[]>(undefined)
	const [projectOpen, setProjectOpen] = useSetState<{
		open: boolean
		detailId: Columns | null
		type: 'check' | 'approve' | 'receive'
	}>({
		open: false,
		detailId: null,
		type: 'check'
	})
	const [otherDrawer, setOtherDrawer] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1200
	})
	const searchRef = useRef<FormInstance>(null)
	const [defaultTime, setDefaultTime] = useState([
		new Date(dayjs().subtract(30, 'days').format('YYYY-MM-DD') + ' 00:00:00').getTime(),
		new Date(dayjs().endOf('day').format('YYYY-MM-DD') + ' 23:59:59').getTime()
	])
	const [loading, setLoading] = useBoolean(false)
	const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
	const [table, setTable] = useSetState<TabState>({ loading: false, data: [], total: 0 })
	const [pagination, setPagination] = useSetState({ page: 1, size: 10 })
	const { state } = useLocation() as { state: LocationState }
	const onPaginationChange: PaginationProps['onChange'] = async (page, size) => {
		const _pagination = { page: pagination.size === size ? page : 1, size }
		const { search } = state || {}
		const searchValue = await searchRef.current?.validateFields()
		ReactBus.$emit('update-sub-menu', { ...state, pagination: _pagination, ...searchValue })
		setPagination(_pagination)
		// 获取列表数据操作 传..._pagination, ...search
		getList({ ..._pagination, ...search, ...searchValue })
	}

	const see = (e: Columns) => {
		if (e.consultType == 1) {
			setProjectOpen({
				open: true,
				detailId: e,
				type: 'check'
			})
		} else {
			setOtherDrawer({
				open: true,
				type: 1,
				state: {
					id: e?.id,
					processInstanceId: '',
					showType: 'see',
					consultType: e?.consultType,
					status: e?.status
				},
				statusActionList: e?.statusActionList,
				footer: void 0
			})
		}
	}

	const approval = (e: Columns) => {
		navigate('/consult/technical', {
			state: { id: e?.id, processInstanceId: e?.todoTasks && e?.todoTasks[0]?.processInstanceId }
		})
		if (e.consultType == 1) {
			setProjectOpen({
				open: true,
				detailId: e,
				type: 'approve'
			})
		} else {
			setOtherDrawer({
				open: true,
				type: 2,
				state: {
					id: e?.id,
					processInstanceId: e?.todoTasks && e?.todoTasks[0]?.processInstanceId,
					showType: 'approve',
					consultType: e?.consultType
					// status: e?.status
				},
				statusActionList: e?.statusActionList,
				footer: void 0
			})
		}
	}
	const takeOrder = (e: Columns) => {
		if (e.consultType == 1) {
			setProjectOpen({
				open: true,
				detailId: e,
				type: 'receive'
			})
		} else {
			setOtherDrawer({
				open: true,
				type: 1,
				state: {
					id: e?.id,
					processInstanceId: e?.todoTasks && e?.todoTasks[0]?.processInstanceId,
					showType: 'receive',
					consultType: e?.consultType,
					status: e?.status
				},
				statusActionList: e?.statusActionList,
				footer: void 0
			})
		}
	}

	const handleMap = useMemo(() => {
		return {
			查看: {
				key: 'check',
				permissionId: CONSULT_TECHNICAL_PERMISSION.CHECK,
				fn: (e: Columns) => see(e)
			},
			审批: {
				key: 'approval',
				permissionId: CONSULT_TECHNICAL_PERMISSION.APPROVAL,
				fn: (e: Columns) => approval(e)
			},
			接单: {
				key: 'receive',
				permissionId: CONSULT_TECHNICAL_PERMISSION.RECEIVE,
				fn: (e: Columns) => takeOrder(e)
			}
		}
	}, [])

	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<Columns[]>([])
	const onSelect = (record: Columns, selected: boolean) => {
		if (selected === true) {
			setSelectedRowKeys([...selectedRowKeys, record?.id])
			setSelectedRows([...selectedRows, record])
		} else {
			setSelectedRowKeys(selectedRowKeys.filter(item => item !== record.id))
			setSelectedRows(selectedRows.filter(item => item.id !== record.id))
		}
	}
	const onSelectAll = (selected: boolean, selectedRows: Columns[], changeRows: Columns[]) => {
		if (selected === true) {
			let newSelectedRowKeys: React.Key[] = changeRows.map(item => item.id)
			setSelectedRowKeys(Array.from(new Set([...selectedRowKeys, ...newSelectedRowKeys])))
			setSelectedRows(Array.from(new Set([...selectedRows, ...changeRows])))
		} else {
			let newSelectedRowKeys: React.Key[] = changeRows.map(item => item.id)
			// setSelectedRowKeys([])
			setSelectedRowKeys(selectedRowKeys.filter(item => !newSelectedRowKeys.includes(item)))
			setSelectedRows(selectedRows.filter(item => !changeRows.includes(item)))
		}
	}
	const rowSelection = {
		selectedRowKeys,
		onSelect,
		onSelectAll
	}
	// 新增
	const addValue = async () => {
		setLoading.on()
		try {
			// 增加可以接单判断
			let takeArr = selectedRows?.filter(v => v.status === 124)
			let res: any = await receiveOrder({ idList: takeArr?.map(v => v.id) })
			setLoading.off()
			// console.log(res.data.failConsultList)
			if (res.data.failConsultList && res.data.failConsultList?.length) {
				setResultModalConfig({
					title: '接单失败',
					open: true,
					closeButtonProps: { show: false },
					contTxt: {
						title: '接单失败',
						txt: '以下咨询单接单失败',
						warn: '操作失败，请检查！',
						columns: [
							{
								title: '咨询单号',
								dataIndex: 'consultCode'
							},
							{
								title: '错误原因',
								dataIndex: 'failReason'
							}
						],
						list: res.data.failConsultList
					}
				})
			} else {
				// message.success('接单成功!')
				message.success('接单成功!')
				setSelectedRowKeys([])
				setSelectedRows([])
				onReset()
				setProjectOpen({ open: false })
			}
		} catch (error) {
			console.log(error)

			setLoading.off()
		}
	}
	// 重置
	const onReset = () => {
		searchRef.current?.resetFields()
		ReactBus.$emit('update-sub-menu')
		new Promise<void>(e => e()).then(() => {
			const _pagination = { page: 1, size: 10 }
			setTable({ data: [], total: 0 }) // 解决报错：`dataSource `长度小于`pagination.total`，但大于`paginating.pageSize`
			setPagination(_pagination)
			//  获取列表数据操作 传..._pagination
			getList({ ..._pagination, creeateTime: defaultTime })
			searchRef.current?.setValues({
				creeateTime: defaultTime
			})
		})
	}
	// 搜索
	const onSearch = async () => {
		try {
			const search = (await searchRef.current?.validateFields()) as unknown as {}
			// console.log(search);

			ReactBus.$emit('update-sub-menu', { ...state, search })
			setPagination({ page: 1 })
			//  获取列表数据操作 传...search, page: 1, size: pagination.size
			getList({ ...search, page: 1, size: pagination.size })
		} catch (e) {
			console.log(e)
		}
	}
	const searchBtnPage = () => {
		return (
			<div style={{ width: '100%' }}>
				<div style={{ display: 'flex', justifyContent: 'flex-end' }}>
					<Button type="primary" ghost onClick={onReset}>
						重置
					</Button>
					<Button
						type="primary"
						htmlType="submit"
						loading={table.loading}
						style={{ marginLeft: 16 }}
						onClick={onSearch}
					>
						搜索
					</Button>
				</div>
			</div>
		)
	}

	const productRange = (props: {
		id: number | string
		value: any
		disabled: boolean
		onChange: (e: SingleValueType[]) => void
		className: string
		placeholder: string
	}) => {
		console.log(props)
		const { id, value, disabled, onChange, className, placeholder } = props
		console.log(value)

		const [popValue, setPopValue] = useState<any>(null)
		const getPopValue = (changeValue: SingleValueType[]) => {
			console.log('changeValue', changeValue)

			let endList = []
			for (let i in changeValue) {
				let labels: string[] = []
				const traverse = (nodes?: cationList[]) => {
					console.log(nodes)
					nodes?.forEach((node: cationList) => {
						if (changeValue[i].includes(node.key)) {
							console.log(node.name)

							labels.push(node.name)
						}
						if (node.children) {
							traverse(node.children)
						}
					})
				}
				traverse(cateOptions)
				endList.push(labels.join('/'))
			}
			endList.length > 0
				? setPopValue(
						endList.map((item, index) => {
							return <div key={index}>{item}</div>
						})
				  )
				: setPopValue(null)
		}
		useEffect(() => {
			getPopValue(value)
		}, [value])
		return (
			<Form.Item name={id} style={{ width: 200, marginBottom: 0 }}>
				<Tooltip
					color="#fff"
					title={popValue && <div style={{ color: '#333' }}>{popValue}</div>}
					styles={{
						root: {
							maxWidth: 'none', // 移除最大宽度限制，让宽度根据内容自适应
							wordBreak: 'break-all', // 允许在任意字符间断开
							whiteSpace: 'normal' // 允许文本自动换行
						}
					}}
					// trigger={['click']}
				>
					{/* <Popover content={popValue} title=""> */}
					<Cascader
						placeholder={placeholder}
						displayRender={(label, selectedOptions) => {
							let resultList: string[] = []
							for (let i in label) {
								if (i === '0' || i === String(label.length - 1)) {
									resultList.push(label[i])
								} else {
									resultList.push('...')
								}
							}
							return resultList.join('/')
						}}
						options={cateOptions}
						fieldNames={{
							label: 'name',
							value: 'key',
							children: 'children'
						}}
						value={value}
						showCheckedStrategy="SHOW_CHILD"
						allowClear
						multiple
						maxTagCount="responsive"
						onChange={e => {
							getPopValue(e)
							onChange(e)
						}}
					></Cascader>
					{/* </Popover> */}
				</Tooltip>
			</Form.Item>
		)
	}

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

	const getList = async (params: any) => {
		// console.log(params?.categoryIdList.flat());
		// let list = []
		let endParams = {
			...params,
			createdTimeFrom: new Date(params?.creeateTime?.[0]).getTime(),
			createdTimeTo: new Date(params?.creeateTime?.[1]).getTime(),
			categoryIdList: params?.categoryIdList?.flat()
		}
		if (endParams.creeateTime) {
			delete endParams.creeateTime
		}
		// console.log(endParams);
		consultTechnologyPage(endParams).then(({ data: { records, total } }) => {
			setTable({
				loading: false,
				data: records,
				total: total
			})
		})
	}

	const defatulPage = (search?: any) => {
		getList({ creeateTime: defaultTime, ...search, page: 1, size: 10 })
	}

	useEffect(() => {
		getCateData()
		searchRef.current?.setValues({
			creeateTime: defaultTime
		})
		if (state) {
			console.log(state)
			ReactBus.$emit('update-sub-menu', { ...state })
			const { search, pagination }: LocationState = state
			searchRef.current?.setValues(search)
			if (pagination) {
				setPagination(pagination)
				getList({ ...search, ...pagination })
			} else {
				defatulPage(search)
			}
		} else {
			defatulPage()
		}
	}, [])

	return (
		<>
			<div className={modules['index']}>
				<FormRender
					// initialValues={{
					// 	creeateTime: [dayjs().subtract(30, 'days'), dayjs().endOf('day')]
					// }}
					ref={searchRef}
					schema={searchSchema}
					widgets={{ searchBtnPage, productRange }}
				/>
				<div style={{ borderTop: '1px solid #f0f0f0', marginBottom: '16px' }}></div>
				<AuthWrapper permissionId={handleMap['接单']?.permissionId}>
					{selectedRows?.findIndex(v => v.status === 124 && v.statusActionList?.includes('接单')) > -1 ? (
						<div className="btn-page">
							<Button type="primary" className="add-btn" onClick={() => addValue()}>
								接单
							</Button>
						</div>
					) : (
						<></>
					)}
				</AuthWrapper>
				{/* <div className="btn-page">
                <Button
                    className="add-btn"
                    type="primary"
                    disabled={table.loading}
                    // icon={<PlusOutlined />}
                    onClick={addValue}
                >
                    接单
                </Button>
			</div> */}
				{/* <div>
				快捷筛选：<Checkbox.Group options={[{ label: '待我审批', value: 1 }, { label: '我已审批的', value: 2}]}></Checkbox.Group>
			</div> */}
				{/* <Table
					rowKey={'id'}
					loading={table.loading}
					scroll={{ x: 1300 }}
					pagination={{
						responsive: true,
						showQuickJumper: true,
						showSizeChanger: true,
						current: pagination.page,
						pageSize: pagination.size,
						total: table.total,
						showTotal: total => `共${total}条`,
						onChange: onPaginationChange
					}}
					columns={tabColumns({ handleMap })}
					dataSource={table.data}
					rowSelection={rowSelection}
				/> */}
				<TableConfig
					rowKey={'id'}
					loading={table.loading}
					scroll={{ x: 1300 }}
					pagination={{
						responsive: true,
						showQuickJumper: true,
						showSizeChanger: true,
						current: pagination.page,
						pageSize: pagination.size,
						total: table.total,
						showTotal: total => `共${total}条`,
						onChange: onPaginationChange
					}}
					columns={tabColumns({ handleMap })}
					dataSource={table.data}
					rowSelection={rowSelection}
				/>
				{projectOpen?.open ? (
					<ProductSelection
						projectOpen={projectOpen}
						setProjectOpen={setProjectOpen}
						onReset={onReset}
						dict={dict}
					></ProductSelection>
				) : (
					<></>
				)}

				{/* 其他技术 */}
				{otherDrawer.type == 1 && otherDrawer.open ? (
					<Detail
						otherDrawer={otherDrawer}
						setOtherDrawer={setOtherDrawer}
						state={{ ...otherDrawer?.state }}
						getPageList={onReset}
					></Detail>
				) : (
					<></>
				)}
				{otherDrawer.type == 2 && otherDrawer.open ? (
					<Approval
						otherDrawer={otherDrawer}
						setOtherDrawer={setOtherDrawer}
						state={{ ...otherDrawer?.state }}
						getPageList={onReset}
					></Approval>
				) : (
					<></>
				)}
				<ResultModal
					{...resultModalConfig}
					onOk={() => {
						setResultModalConfig({ open: false })
						onReset()
					}}
				></ResultModal>
			</div>
		</>
	)
}
