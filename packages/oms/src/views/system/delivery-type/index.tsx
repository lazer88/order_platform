import useLocation from '@/hooks/use-location'
import { Key, useEffect, useRef, useState } from '@shared/deps/react'
import { Columns, LocationState, detailSchema, dict, tabColumns, useConditionList } from './config'
import modules from './index.module.scss'
import FormRender, { FormInstance } from '@/components/form-render'
import {
	Button,
	Cascader,
	Descriptions,
	Form,
	Modal,
	PaginationProps,
	Radio,
	Row,
	Select,
	Spin,
	Table,
	TreeSelect,
	message
} from '@shared/deps/antd'
import ReactBus from '@/utils/react-bus'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'

import { PlusOutlined } from '@/assets/images/icons'
import DrawerView from '@/components/drawer-view'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import { getTreesFromUsageScenario } from '@/api/system/line-config'
import { getCongigPage, getTypeConfig, saveTypeConfig, updateTypeConfig } from '@/api/system/delivery-type'
import AuthWrapper from '@/components/auth-wrapper'

type TabState = {
	loading: boolean
	data: Columns[]
	total: number
}

type CreateState = {
	visible: boolean
	status: 'add' | 'see' | 'edit'
	title: string
	disabled: boolean
	loading: boolean
	id: number
}

interface CompanyProps {
	id: number
	name: string
	children?: CompanyProps[]
}

type CheckInfo = {
	deliveryType?: number
	useCondition?: number
	deliveryMethodList?: number[][]
	useConditionValueList?: any
}

// 查询公司
const companyList = await new Promise<CompanyProps[]>(resolve => {
	getTreesFromUsageScenario({ rangeType: 1 })
		.then(({ data }) => {
			resolve(data)
		})
		.catch(() => {
			resolve([])
		})
})

export default () => {
	const [treeExpandList, setTreeExpandList] = useState<React.Key[]>([])
	const [originExpandList, setOriginExpandList] = useState<React.Key[]>([])
	const searchRef = useRef<FormInstance>(null)
	const createFormRef = useRef<FormInstance>(null)
	const [table, setTable] = useSetState<TabState>({ loading: false, data: [], total: 0 })
	const [pagination, setPagination] = useSetState({ page: 1, size: 10 })
	const { state } = useLocation() as { state: LocationState }
	const [openModal, setOpenModal] = useSetState<{ open: boolean; msg: string }>({ open: false, msg: '' })
	const [size, setSize] = useState(1)
	const [createState, setCreateState] = useSetState<CreateState>({
		visible: false,
		status: 'add',
		title: '',
		disabled: false,
		loading: false,
		id: 0
	})
	const [checkInfo, setCheckInfo] = useSetState<CheckInfo>({})
	const onPaginationChange: PaginationProps['onChange'] = async (page, size) => {
		const _pagination = { page: pagination.size === size ? page : 1, size }
		const { search } = state || {}
		ReactBus.$emit('setLocationsState', { ...state, pagination: _pagination })
		setPagination(_pagination)
		getList({ ..._pagination })
	}

	// 新增
	const addValue = () => {
		setCreateState({
			visible: true,
			status: 'add',
			title: '新增'
		})
		setTimeout(() => {
			createFormRef?.current?.setValues({
				useCondition: 1
			})
			setSize(1)
			setTreeExpandList([])
			setOriginExpandList([])
		}, 100)
	}

	// 重置
	const onReset = () => {
		searchRef.current?.resetFields()
		ReactBus.$emit('setLocationsState')
		new Promise<void>(e => e()).then(() => {
			const _pagination = { page: 1, size: 10 }
			setTable({ data: [], total: 0 }) // 解决报错：`dataSource `长度小于`pagination.total`，但大于`paginating.pageSize`
			setPagination(_pagination)
			getList({ ..._pagination })
		})
	}
	// 搜索
	const onSearch = async () => {
		try {
			const search = (await searchRef.current?.validateFields()) as unknown as {}
			ReactBus.$emit('setLocationsState', { ...state, search })
			setPagination({ page: 1 })
			getList({ ...search, page: 1, size: pagination.size })
		} catch {}
	}
	const searchBtnPage = () => {
		return (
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
		)
	}

	const getList = (params: any) => {
		setTable({
			loading: true
		})
		getCongigPage(params).then(res => {
			const { code, data } = res
			setTable({
				loading: false,
				data: data?.records,
				total: data?.total
			})
		})
	}

	const insertIfUnique = (array: any[], element: any) => {
		if(!array.includes(element)){
			array.push(element)
		}
		return array
	}

	// 操作模块
	const operationsRender = (_: undefined, obj: Columns) => {
		const setDetailed = (status: 'see' | 'edit') => {
			setCreateState({
				loading: true,
				visible: true,
				status,
				title: status === 'see' ? '查看' : '编辑',
				disabled: status === 'see',
				id: obj.id
			})
			getTypeConfig(obj.id).then(({ data }) => {
				let useConditionValueList = []
				setSize(Number(data?.useCondition))
				if (Number(data?.useCondition) === 3) {
					let expandList:React.Key[] = []
					for (let i of data?.useConditionValueList) {
						for(let num of getParentNodes(companyList, i, [])){
							expandList = insertIfUnique(expandList, num)
						}
						// if(companyList && getAllCompany({id: 0, children: companyList }, Number(i))?.children?.length > 0 ){
						// 	expandList.push(Number(i))
						// }
						useConditionValueList.push({
							value: Number(i)
						})
					}
					setTreeExpandList(expandList)
					setOriginExpandList(expandList)
				} else {
					// useConditionValueList = data?.useConditionValueList?.map(Number)
					for(let i of data?.useConditionValueList){
						useConditionValueList.push([Number(i)])
					}
				}
				let deliveryMethodList = []
				for(let i of data?.deliveryMethodList){
					deliveryMethodList.push([Number(i)])
				}
				let params = {
					deliveryType: Number(data?.deliveryType),
					useCondition: Number(data?.useCondition),
					// deliveryMethodList: data?.deliveryMethodList?.map(Number),
					deliveryMethodList,
					useConditionValueList: useConditionValueList
				}
				createFormRef.current?.setValues(params)
				
				setCheckInfo(params)
				setCreateState({ loading: false })
			})
		}
		return (
			<div>
				<AuthWrapper permissionId="/system/delivery-type/see">
					<span className="btn-link" onClick={() => setDetailed('see')}>
						查看
					</span>
				</AuthWrapper>
				<AuthWrapper permissionId="/system/delivery-type/edit">
					<span className="btn-link" onClick={() => setDetailed('edit')}>
						编辑
					</span>
				</AuthWrapper>
			</div>
		)
	}

	const onCreateFormClose = () => {
		createFormRef.current?.resetFields()
		setCreateState({ visible: false, loading: false, disabled: false })
	}

	// 新增修改
	const onDetermine = async () => {
		try {
			const params = await createFormRef.current?.validateFields()
			if (params?.useCondition === 3) {
				let useConditionValueList = []
				for (let i of params?.useConditionValueList) {
					useConditionValueList.push(i.value)
				}
				params.useConditionValueList = useConditionValueList
			}else{
				params.useConditionValueList = params?.useConditionValueList && [].concat(...params?.useConditionValueList)
			}
			params.deliveryMethodList = params?.deliveryMethodList && [].concat(...params?.deliveryMethodList),
			createState.status === 'add'
				? saveTypeConfig(params)
						.then(res => {
							message.success('新增配送类型配置成功')
							onCreateFormClose()
							onSearch()
						})
						.catch(err => {
							if (err.response.data.popupType == 2) {
								setOpenModal({
									open: true,
									msg: err.response.data.msg
								})
							}
						})
				: updateTypeConfig({ id: createState?.id, ...params }).then(res => {
						message.success('修改配送类型配置成功')
						onCreateFormClose()
						onSearch()
						})
						.catch(err => {
							if (err.response.data.popupType == 2) {
								setOpenModal({
									open: true,
									msg: err.response.data.msg
								})
							}
						})
		} catch (e) {
			console.log(e)
		}
	}

	const footerArr: {
		label: string
		onClick: Function
		type?: 'link' | 'text' | 'default' | 'primary' | 'dashed'
		ghost?: boolean
	}[] = [
		{
			type: 'primary',
			label: '取消',
			ghost: true,
			onClick: () => onCreateFormClose()
		},
		{
			type: 'primary',
			label: '确定',
			onClick: () => onDetermine()
		}
	]

	const companyChange = (arr: any, _: React.ReactNode[], extra: {checked?: boolean, triggerValue: number | string}) => {
		if(extra?.checked === true){
			let endArr = []
			let comList = getAllCompany({id: 0, children: companyList }, extra?.triggerValue)?.children
			if(comList?.length > 0){
				for(let i of comList){
					i.value = i.id
					i.label = i.name
				}
				endArr = [...arr, ...comList]
				createFormRef.current?.setValues({
					useConditionValueList: endArr
				})
				setTreeExpandList([...treeExpandList, extra?.triggerValue])
				setOriginExpandList([...treeExpandList, extra?.triggerValue])
			}
			
		}
		
	}
	
	const companyExpand = (keys: React.Key[]) => {
		setTreeExpandList(keys)
		setOriginExpandList(keys)
	}

	const conditionsDom = useMemoizedFn(
		(props: { value: string; disabled: boolean; onChange: any; className: string }) => {
			const { value, disabled, onChange, className } = props

			const radioChange = (e: number) => {
				onChange(e)
				setSize(e)
				createFormRef.current?.setValues({
					useConditionValueList: undefined
				})
				// createFormRef.current?.setErrorFields([
				// 	{
				// 		name: 'useConditionValueList',
				// 		error: [`请选择${useConditionList[e]}`]
				// 	}
				// ])
			}

			const selectDom: Record<number, JSX.Element> = {
				1: (
					<Form.Item
						name="useConditionValueList"
						rules={[
							{
								required: true,
								message: '请选择公司类型'
							}
						]}
					>
						{/* <Select placeholder="请选择公司类型" mode="multiple" options={dict.map.admin_customer_type} showArrow={true} /> */}
						<Cascader 
							className='popcascc'
							placeholder="请选择公司类型" 
							options={dict.map.admin_customer_type} 
							suffixIcon={null}
							// showSearch={true}
							allowClear={true}
							multiple={true}
							popupClassName='popcasc'/>
					</Form.Item>
				),
				2: (
					<Form.Item
						name="useConditionValueList"
						rules={[
							{
								required: true,
								message: '请选择客户类型'
							}
						]}
					>
						{/* <Select placeholder="请选择客户类型" mode="multiple" options={dict.map.customer_type} showArrow={true}/> */}
						
						<Cascader
							className='popcascc'
							placeholder="请选择客户类型"
							options={dict.map.customer_type}
							suffixIcon={null}
							// showSearch={true}
							allowClear={true}
							multiple={true}
							popupClassName='popcasc'/>
					</Form.Item>
				),
				3: (
					<Form.Item
						name="useConditionValueList"
						rules={[
							{
								required: true,
								message: '请选择指定公司'
							}
						]}
					>
						<TreeSelect
							className='popcascc'
							placeholder="请选择指定公司"
							fieldNames={{ label: 'name', value: 'id', children: 'children' }}
							treeData={companyList}
							showSearch
							allowClear
							// multiple
							treeNodeFilterProp="name"
							treeCheckable={true}
							treeCheckStrictly={true}
							popupMatchSelectWidth={false}
							showCheckedStrategy='SHOW_ALL'
							onChange={companyChange}
							onSearch = {searchValue}
							treeExpandedKeys={treeExpandList}
							onTreeExpand={companyExpand}
							maxTagCount="responsive"
							maxTagPlaceholder={(v) => `+ ${v.length}`}
						/>
					</Form.Item>
				)
			}
			return (
				<div>
					<div style={{ marginTop: '5px', marginBottom: '8px' }}>
						<Radio.Group onChange={e => radioChange(e.target.value)} value={value} defaultValue={1}>
							<Radio value={1}>公司类型</Radio>
							<Radio value={2}>客户类型</Radio>
							<Radio value={3}>指定公司</Radio>
						</Radio.Group>
					</div>
					{selectDom[size]}
				</div>
			)
		}
	)

	// 返回公司名字
	const getAllCompany = (node: any, id: string | number) => {
		if (!node) return null
		if (node.id === Number(id)) {
			return node
		}
		for (let i = 0; i < node.children?.length; i++) {
			const found: any = getAllCompany(node.children[i], id)
			if (found) {
				return found
			}
		}
		return null
	}

	// 获取所有父节点
	const getParentNodes = (tree: any, targetId: string | number, parentNodes: any[]) => {
		for (let i = 0; i < tree.length; i++) {
			const node = tree[i];
			if (node.id === Number(targetId)) {
				return parentNodes;
			}
			if (node.children && node.children.length > 0) {
				parentNodes.push(node?.id);
				const result: any = getParentNodes(node.children, targetId, parentNodes);
				if (result) return result;
				parentNodes.pop();
			}
		}
	}

	const getNameParentNodes = (tree: any, name: string, parentNodes: any[]) => {
		for (let i = 0; i < tree.length; i++) {
			const node = tree[i];
			if(node.name.indexOf(name) !== -1) {
				for(let num of getParentNodes(companyList, node.id, [])){
					parentNodes = insertIfUnique(parentNodes, num)
				}
			}
			if (node.children && node.children.length > 0) {
				getNameParentNodes(node.children, name, parentNodes)
			}
		}
		return parentNodes
	}

	const searchValue = (value: string) => {
		if(value){
			setTreeExpandList(getNameParentNodes(companyList, value, []))
		}else{
			setTreeExpandList(originExpandList)
		}
	}

	useEffect(() => {
		if (state) {
			const { search, pagination }: LocationState = state
			searchRef.current?.setValues(search)
			setPagination(pagination)
			getList({ ...search, ...pagination })
		} else {
			getList({ page: 1, size: 10 })
		}
	}, [])

	return (
		<>
			<div className={modules['index']}>
				{/* <FormRender ref={searchRef} schema={searchSchema} widgets={{ searchBtnPage }} /> */}
				<AuthWrapper permissionId="/system/delivery-type/add">
					<div className="btn-page">
						<Button
							className="add-btn"
							type="primary"
							disabled={table.loading}
							icon={<PlusOutlined />}
							onClick={addValue}
						>
							新增配置
						</Button>
					</div>
				</AuthWrapper>

				<Table
					loading={table.loading}
					// scroll={{ x: 1300 }}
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
					rowKey={'id'}
					columns={tabColumns(operationsRender)}
					dataSource={table.data}
				/>
				<DrawerView
					title={`${createState.title}配送类型`}
					loading={createState.loading}
					open={createState.visible}
					footer={
						createState.status !== 'see'
							? footerArr
							: [{ label: '关闭', onClick: onCreateFormClose, type: 'default' }]
					}
					editConfirm
					destroyOnClose
					onClose={onCreateFormClose}
					onDetermine={() => onDetermine()}
				>
					{
						<Spin spinning={createState.loading}>
							{createState.status === 'see' ? (
								<Row>
									<Descriptions
										column={1}
										labelStyle={{ color: '#9d9d9d', justifyContent: 'flex-end', width: 100 }}
										contentStyle={{ marginRight: 20 }}
									>
										<Descriptions.Item label="配送类型名称">
											{dict?.order_delivery_type?.[checkInfo?.deliveryType ?? '']}
										</Descriptions.Item>
										<Descriptions.Item label="配送方式" style={{ paddingBottom: '4px' }}>
											{checkInfo?.deliveryMethodList?.map(
												(item: any, index: Key | null | undefined) => {
													return (
														<span
															key={index}
															style={{
																display: 'inline-block',
																background: '#D9D7E4',
																marginRight: '12px',
																marginBottom: '12px',
																padding: '5px 8px'
															}}
														>
															{dict?.order_delivery_method?.[item]}
														</span>
													)
												}
											)}
										</Descriptions.Item>
										<Descriptions.Item label="使用条件">
											<div>
												<div style={{ marginBottom: '8px' }}>
													{checkInfo?.useCondition &&
														useConditionList?.[checkInfo?.useCondition]}
												</div>
												<div>
													{checkInfo?.useConditionValueList?.map(
														(item: any, index: number) => {
															const conditionDom: Record<number, string> = {
																1: dict?.admin_customer_type?.[item]?.toString() ?? '',
																2: dict?.customer_type?.[item]?.toString() ?? '',
																3: getAllCompany(
																	{ id: 0, children: companyList },
																	item?.value
																)?.name
															}
															return (
																<span
																	key={index}
																	style={{
																		display: 'inline-block',
																		background: '#D9D7E4',
																		marginRight: '12px',
																		marginBottom: '12px',
																		padding: '5px 8px'
																	}}
																>
																	{conditionDom[Number(checkInfo?.useCondition)]}
																</span>
															)
														}
													)}
												</div>
											</div>
										</Descriptions.Item>
									</Descriptions>
								</Row>
							) : (
								<FormRender
									widgets={{ conditionsDom }}
									ref={createFormRef}
									disabled={createState.disabled}
									schema={detailSchema}
								/>
							)}
						</Spin>
					}
				</DrawerView>
				<Modal
					centered
					className='popmodal'
					key={Math.random()}
					style={{ zIndex: 999 }}
					width={'360px'}
					open={openModal.open}
					title={'操作失败'}
					footer={
						<Button type="primary" onClick={() => setOpenModal({ open: false })}>
							确定
						</Button>
					}
				>
					<div style={{ paddingLeft: '10px' }}>
						<div style={{ marginLeft: '19px' }}>
							<div style={{ fontWeight: 'bold' }}>配置提交失败</div>
							<div style={{ margin: '6px 0' }}>{openModal?.msg}</div>
						</div>
						<div>
							<ExclamationCircleTwoTone twoToneColor="#FF5F67" />
							<span style={{ marginLeft: '5px', color: '#FF5F67' }}>不能提交配置，请检查！</span>
						</div>
					</div>
				</Modal>
			</div>
		</>
	)
}
