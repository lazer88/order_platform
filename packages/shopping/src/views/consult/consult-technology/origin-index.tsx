// 未接入公共模板代码
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useRef, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Columns, dict, LocationState, searchSchema, tabColumns } from './config'
import modules from './index.module.scss'
import FormRender, { FormInstance } from '@/components/form-render'
import { Button, Cascader, Dropdown, Form, MenuProps, PaginationProps, Popover, Table, Tooltip } from '@shared/deps/antd'
import ReactBus from '@/utils/react-bus'
import { useSetState } from '@shared/deps/ahooks'

import { PlusOutlined } from '@/assets/images/icons'
import { DownOutlined, UserOutlined } from '@ant-design/icons'
import { consultTechnologyPage } from '@/api/consult/technical'
import ProdectSelectDraw from './product-selection/see'
import useCategoryOptions from '@/views/consult/consult-order/delivery/order-delivery/hooks'
import OtherDraw from './other/see'
import dayjs from '@shared/deps/dayjs'
import lodash, { cloneDeep } from '@shared/deps/lodash'
import { IDetailValue, IOtherDrawer, IProjectOpen } from './product-selection/interface'
import ConsultTechnology from '@/views/approval/consult/consult-technology'
import { IApprovalView } from './interface'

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

export default () => {
	const navigate: any = useNavigate()
	const searchRef = useRef<FormInstance>(null)
	const [table, setTable] = useSetState<TabState>({ loading: false, data: [], total: 0 })
	const [projectOpen, setProjectOpen] = useSetState<IProjectOpen>({ open: false, detailValue: null, type: 'see' })
	const [otherDrawer, setOtherDrawer] = useSetState<IOtherDrawer>({ open: false, id: 0, processInstanceId: '' })
	// const [cateOptions, setCateOptions] = useState<undefined | any[]>(undefined)
	const [cateOptions] = useCategoryOptions<cationList>()
	// const cateOptions: any = []
	const [pagination, setPagination] = useSetState({ page: 1, size: 10 })
	const [defaultTime, setDefaultTime] = useState([
		new Date(dayjs().subtract(30, 'days').format('YYYY-MM-DD') + ' 00:00:00').getTime(),
		new Date(dayjs().endOf('day').format('YYYY-MM-DD') + ' 23:59:59').getTime()
	])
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
			ReactBus.$emit('update-sub-menu', { ...state, search })
			// console.log(search);

			setPagination({ page: 1 })
			//  获取列表数据操作 传...search, page: 1, size: pagination.size
			getList({ ...search, page: 1, size: pagination.size })
		} catch {}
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
		const { id, value, disabled, onChange, className, placeholder } = props
		let catO: any = cloneDeep(cateOptions)
		const [popValue, setPopValue] = useState<any>(null)
		const getPopValue = (changeValue: SingleValueType[]) => {
			let endList = []
			for (let i in changeValue) {
				let labels: string[] = []
				const traverse = (nodes?: cationList[]) => {
					nodes?.forEach((node: cationList) => {
						if (changeValue[i].includes(node.key)) {
							labels.push(node.name)
						}
						if (node.children) {
							traverse(node.children)
						}
					})
				}
				traverse(cateOptions as any)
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
				>
					{/* <Popover content={popValue} title="" > */}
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
						options={catO}
						fieldNames={{
							label: 'name',
							value: 'id',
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

	const handleMenuClick: MenuProps['onClick'] = e => {
		navigate('/consult/consult-technology/add', { state: { type: e?.key } })
	}

	const menuProps = {
		items: [
			{
				label: <span>产品选型咨询</span>,
				key: 'productSelection'
				// icon: <UserOutlined />,
			},
			{
				label: <span>其他技术咨询</span>,
				key: 'other'
				// icon: <UserOutlined />,
			}
		],
		onClick: handleMenuClick
	}

	const getList = async (params: any) => {
		let endParams = {
			...params,
			createdTimeFrom: new Date(params?.creeateTime?.[0]).getTime(),
			createdTimeTo: new Date(params?.creeateTime?.[1]).getTime(),
			categoryIdList: params?.categoryIdList?.flat()
		}
		if (endParams.creeateTime) {
			delete endParams.creeateTime
		}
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

	// useEffect(() => {
	// 	console.log(getAllParents([{id: 0, children: cateOptions}], 454));

	// },	[cateOptions])

	useEffect(() => {
		searchRef.current?.setValues({
			creeateTime: defaultTime
		})
		if (state) {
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

	const [approvalView, setApprovalView] = useSetState<IApprovalView>({
		open: false,
		onUpdated: onReset,
		onClose: () => setApprovalView({ open: false })
	})

	const openSingleEvaluation = () => {
		
	}

	return (
		<>
			<div className={modules['index']}>
				<FormRender
					// initialValues={{
					// 	creeateTime: [dayjs().subtract(30, 'days'), dayjs().endOf('day')]
					// }}
					ref={searchRef}
					schema={searchSchema(cateOptions)}
					widgets={{ searchBtnPage, productRange }}
				/>
				<div style={{ borderTop: '1px solid #f0f0f0', marginBottom: '16px' }}></div>
				<div style={{ marginBottom: 10 }}>
					{/* <Button
                    className="add-btn"
                    type="primary"
                    disabled={table.loading}
                    icon={<PlusOutlined />}
                    onClick={addValue}
                >
                    新增
                </Button> */}
					<Dropdown menu={menuProps} overlayClassName={'popcascc'}>
						<Button type="primary">
							新建咨询单
							<DownOutlined />
						</Button>
					</Dropdown>
				</div>
				<Table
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
					columns={tabColumns({ setProjectOpen, setOtherDrawer, onReset, setApprovalView, openSingleEvaluation })}
					dataSource={table.data}
				/>
				<ProdectSelectDraw
					projectOpen={projectOpen}
					setProjectOpen={setProjectOpen}
					dict={dict}
				></ProdectSelectDraw>
				<OtherDraw otherDrawer={otherDrawer} setOtherDrawer={setOtherDrawer} dict={dict} />
				<ConsultTechnology {...approvalView}></ConsultTechnology>
			</div>
		</>
	)
}
