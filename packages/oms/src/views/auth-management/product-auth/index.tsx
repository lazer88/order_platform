import useLocation from '@/hooks/use-location'
import React, { ChangeEvent, ReactNode, useEffect, useRef, useState } from '@shared/deps/react'

import FormRender from '@/components/form-render'
import type { FormInstance, Schema } from '@shared/deps/form-render'
import {
	Button,
	ButtonProps,
	Modal,
	PaginationProps,
	Radio,
	RadioChangeEvent,
	RadioProps,
	Space,
	Table,
	message
} from '@shared/deps/antd'
import { ExclamationCircleOutlined, CloseOutlined } from '@ant-design/icons'
import { useSetState } from '@shared/deps/ahooks'
import { PlusOutlined } from '@/assets/images/icons'
import DrawerView from '@/components/drawer'
import authObjView from './components/auth-obj'
import authProductView from './components/auth-product'
import modules from './index.module.scss'
import AuthModal, { ModalState } from '../common-components/result-modal'
import ReactBus from '@/utils/react-bus'
import AddTeam from '@/components/organ-drawer-tree/addTeam'
import { authSchema, schemaSearch, tabColumns } from './config'
import type { productColumns } from './config'
import { getDictInfo } from '@/utils/common'
import {
	createAuth,
	delProductAuth,
	doPutEditAuth,
	getAuthOrgTree,
	getAuthProductDetail,
	getAuthUserTree,
	getAuthorizedOrgList,
	getAuthorizedUserList,
	getProductPage,
	getProductTree
} from '@/api/auth-management'
import AuthWrapper from '@/components/auth-wrapper'
import { STRUCTURE } from '@/utils/dict.handler'

type IPageOption = {
	search: {
		objectType?: number
		orgName?: number
		userName?: string
		commodityName?: string
		createdByName?: string
		updatedTime?: string[]
	}
	total: number
	current: number
	size: number
	loading: boolean
}

type DrawerFormState = {
	objectType: { type?: string; userList?: any[]; orgList?: any[]; disabled: boolean }
	commodityName: { type?: string; productList?: number[]; options: any[]; disabled: boolean }
}

export type { DrawerFormState }
const dict = await getDictInfo('tool_authorization_type,tool_authorization_object_type', false, STRUCTURE.OBJECT_MAP)
console.log('dict', dict)

export default function index() {
	const formRef = useRef<FormInstance>(null)
	const drawerRef = useRef(null)
	const formRef2 = useRef<FormInstance>(null)
	const [addTeamVisible, setAddTeamVisible] = useSetState<{
		open: boolean
		delOrgIds: {
			objectId: number
			id: number
		}[]
	}>({
		open: false,
		delOrgIds: []
	})
	const [addUserVisible, setAddUserVisible] = useSetState<{
		open: boolean
		delIds: {
			objectId: number
			id: number
		}[]
	}>({ open: false, delIds: [] })
	const [orgTreeData, setOrgTreeData] = useState<any>([])
	const [userTreeData, setUserTreeData] = useState<any>([])
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '删除确认',
		open: false,
		loading: false,
		tips: true,
		contTxt: undefined,
		children: <></>
	})
	const { state } = useLocation() as { state: IPageOption }
	const [flag, setFlag] = useState(true)

	const defaultSelectedKeys: never[] = []
	const [drawerForm, setDrawerForm] = useSetState<DrawerFormState>({
		objectType: {
			type: '1',
			disabled: false,
			userList: [],
			orgList: []
		},
		commodityName: {
			type: '1',
			disabled: false,
			productList: [],
			options: []
		}
	})
	const [drawerObj, setDrawerObj] = useSetState<{
		open: boolean
		title: string
		type: number
		editId?: number
		loading: boolean
	}>({
		type: 1, // 1-新增 2-修改 3-详情
		open: false,
		loading: false,
		editId: undefined,
		title: ''
	})
	const [tables, setTables] = useSetState<{ data: productColumns[] }>({
		data: []
	})
	const [pageOption, setPageOption] = useSetState<IPageOption>({
		search: {
			objectType: undefined,
			orgName: undefined,
			userName: undefined,
			commodityName: undefined,
			createdByName: undefined,
			updatedTime: undefined
		},
		current: 1,
		size: 10,
		total: 0,
		loading: false
	})

	const onReset = () => {
		formRef.current?.resetFields()
		setPageOption({
			search: {
				objectType: undefined,
				orgName: undefined,
				userName: undefined,
				commodityName: undefined,
				createdByName: undefined,
				updatedTime: undefined
			},
			loading: false,
			size: 10,
			current: 1
		})
	}
	const onSearch = async () => {
		try {
			const search = (await formRef.current?.validateFields()) as unknown as {}
			setPageOption({
				search: {
					...search
				},
				current: 1
			})
		} catch {}
	}
	useEffect(() => {
		console.log(state)
		setFlag(false)
		if (state) {
			setPageOption({ ...state })
			formRef.current?.setValues({
				...state?.search
			})
		} else {
			getList()
		}
	}, [])
	useEffect(() => {
		if (flag) return
		getList()
	}, [pageOption.search, pageOption.current, pageOption.size])
	useEffect(() => {
		if (!drawerObj.open) {
			setDrawerForm({
				objectType: {
					type: '1',
					disabled: false,
					userList: [],
					orgList: []
				},
				commodityName: {
					type: '1',
					disabled: false,
					productList: [],
					options: drawerForm.commodityName.options
				}
			})
			formRef2.current?.setValues({
				objectType: {
					type: '1',
					disabled: false,
					userList: [],
					orgList: []
				},
				commodityName: {
					type: '1',
					disabled: false,
					productList: [],
					options: drawerForm.commodityName.options
				}
			})
			setDrawerObj({ editId: undefined })
		}
	}, [drawerObj.open])
	//请求列表数据
	const getList = async () => {
		ReactBus.$emit('update-sub-menu', { ...pageOption })
		console.log(pageOption)
		setPageOption({ loading: true })
		let { search } = pageOption
		try {
			let res: any = await getProductPage({
				createdByNameAllLike: search?.createdByName,
				objectType: search?.objectType,
				orgNameAllLike: search?.orgName,
				userNameAllLike: search?.userName,
				categoryPathAllLike: search?.commodityName,
				updatedTimeFrom: search?.updatedTime ? +new Date(search?.updatedTime[0] + ' 00:00:00') : undefined,
				updatedTimeTo: search?.updatedTime ? +new Date(search?.updatedTime[1] + ' 23:59:59') : undefined,
				page: pageOption.current,
				size: pageOption.size
			})
			console.log(res)
			if (res.code === '00000') {
				setTables({ data: res.data.records })
				setPageOption({ loading: false, total: res.data.total })
			} else {
				setPageOption({ loading: false })
			}
		} catch (error) {
			setPageOption({ loading: false })
		}
	}
	//表单头搜索按钮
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
						loading={pageOption.loading}
						style={{ marginLeft: 16 }}
						onClick={onSearch}
					>
						查询
					</Button>
				</div>
			</div>
		)
	}

	//商品授权表单初始化
	const onFormMount2 = async () => {
		let res: any = await getProductTree()
		console.log(res)
		// formRef2.current?.setSchemaByPath()
		if (res.code === '00000') {
			drawerForm.commodityName.options = res.data
		}
		console.log(drawerForm)

		formRef2.current?.setValues(drawerForm)
	}

	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
		setPageOption({
			current,
			size
		})
	}
	//新增商品授权
	const addAuthProduct = async () => {
		setDrawerObj(state => ({ ...state, open: true, title: '新增商品授权', type: 1 }))
	}
	const submit = () => {
		formRef2?.current?.validateFields().then(async res => {
			console.log(res)
			let params: any = {
				type: 1,
				objectType: res.objectType?.type,
				objectIdList:
					res.objectType?.type == 1
						? res.objectType?.orgList.map((v: { id: any }) => v.id)
						: res.objectType?.userList.map(
								(v: { key: string; id: number }) => v?.key?.split('-')[1] || v?.id
						  ),
				detailType: res.commodityName?.type,
				detailIdList: res.commodityName?.type == 2 ? res.commodityName?.productList : undefined
			}
			setDrawerObj({
				loading: true
			})
			if (drawerObj.type == 2) {
				try {
					params.id = drawerObj?.editId
					let result: any = await doPutEditAuth(params)
					if (result.code === '00000') {
						if (result.data?.authorizationFailVO?.failureReason) {
							return setModal_obj({
								open: true,
								title: '编辑保存失败',
								closeButtonProps: { show: false },
								okButtonProps: { value: '确定', loading: false },
								tips: false,
								loading: false,
								onOk: () => setModal_obj({ open: false }),
								contTxt: {
									title: '编辑商品授权',
									txt: result.data?.authorizationFailVO?.failureReason,
									warn: '保存失败，请检查！',
									list: result.data?.authorizationFailVO?.orgOrUsernameList.map((v: any) => {
										return { name: v }
									})
								}
							})
						}
						setDrawerObj({ open: false, loading: false })
						message.success('商品授权编辑成功！')
						getList()
					}
				} catch (error: any) {
					console.log(error)
					setDrawerObj({ loading: false })
					if (
						['G1451', 'G1443'].includes(error?.response?.data?.code) ||
						['G1451', 'G1443'].includes(error?.code)
					) {
						setModal_obj({
							open: true,
							tips: false,
							title: '编辑保存失败',
							closeButtonProps: { show: false },
							okButtonProps: { value: '确定' },
							loading: false,
							onOk: () => {
								setModal_obj({ open: false })
							},
							width: 360,
							contTxt: {
								title: '编辑商品授权',
								txt: error?.response?.data?.msg || error?.msg,
								warn: '保存失败，请检查！'
							}
						})
					}
					// if(error?.code)
				}
			} else {
				try {
					let result: any = await createAuth(params)
					if (result.code === '00000') {
						if (result.data?.authorizationFailVO?.failureReason) {
							setModal_obj({
								open: true,
								title: '新增失败',
								tips: false,
								closeButtonProps: { show: false },
								okButtonProps: { value: '确定', loading: false },
								onOk: () => setModal_obj({ open: false }),
								loading: false,
								contTxt: {
									title: '新增商品授权',
									txt: result.data?.authorizationFailVO?.failureReason,
									warn: '新增失败，请检查！',
									list: result.data?.authorizationFailVO?.orgOrUsernameList.map((v: any) => {
										return { name: v }
									})
								}
							})
							setDrawerObj({ loading: false })
						} else {
							setDrawerObj({ open: false, loading: false })
							message.success('商品授权新增成功！')
							getList()
						}
					}
				} catch (error) {
					setDrawerObj({ loading: false })
				}
			}
		})
	}
	const onMount = () => {
		formRef.current?.setSchemaByPath('objectType', {
			props: {
				options: dict.map?.tool_authorization_object_type
			}
		})
	}
	// 确认删除回调
	const handle_Ok = async (record: productColumns) => {
		console.log('去删除', modal_obj, record)
		setModal_obj({
			loading: true
		})
		try {
			let res: any = await delProductAuth(record.id)
			if (res.code === '00000') {
				message.success('商品授权删除成功')
				setModal_obj({ open: false, loading: false })
				onReset()
			}
		} catch (error: any) {
			console.log(error)

			setModal_obj({ open: false, loading: false })
			if (
				['G1451', 'G1452', 'G1443'].includes(error?.response?.data?.code) ||
				['G1451', 'G1452', 'G1443'].includes(error?.code)
			) {
				setModal_obj({
					open: true,
					tips: false,
					title: '删除失败',
					closeButtonProps: { show: false },
					okButtonProps: { value: '确定' },
					onOk: () => {
						setModal_obj({ open: false })
						getList()
					},
					width: 360,
					contTxt: {
						title: '删除商品授权',
						txt: error?.response?.data?.msg || error?.msg,
						warn:
							error?.response?.data?.code == 'G1451' || error?.code == 'G1451'
								? '不可重复删除，请检查！'
								: '删除失败，请检查！'
					}
				})
			}
		}
	}

	useEffect(() => {
		if (addTeamVisible.open) {
			getOrgSelectIds()
		}
	}, [addTeamVisible])
	useEffect(() => {
		if (addUserVisible.open) {
			getUserSelectIds()
		}
	}, [addUserVisible])
	// 先获取已经选择过的机构id
	const getOrgSelectIds = async () => {
		try {
			let res: any = await getAuthorizedOrgList()
			console.log(res)
			getOrgTree(res?.data ? res?.data : [])
		} catch (error) {}
	}
	// 先获取已经选择过的人员id
	const getUserSelectIds = async () => {
		let res: any = await getAuthorizedUserList()
		console.log(res)
		getUserTree(res?.data ? res?.data : [])
	}
	// 获取组织树
	const getOrgTree = async (ids: number[]) => {
		console.log(ids)
		try {
			let data = formRef2.current?.getValues()
			console.log(data)

			let res: any = await getAuthOrgTree({
				orgIds: [
					...(data?.objectType?.orgList?.map((v: { id: any }) => v?.id) ?? []),
					...ids.filter(v => {
						return addTeamVisible.delOrgIds.findIndex(item => item.id == v || item.objectId == v) == -1
					})
				]
			})
			console.log(res)
			if (res.code === '00000') {
				setOrgTreeData(res.data)
			}
		} catch (error) {
			console.log(error)
		}
	}
	// 获取组织人员树
	const getUserTree = async (ids: number[]) => {
		let data = formRef2.current?.getValues()
		console.log('data.objectType.userList', data?.objectType?.userList, addUserVisible)

		let res: any = await getAuthUserTree({
			userIds: [
				...(data?.objectType?.userList?.map((v: { key: string; id: any }) => v?.key?.split('-')[1] || v.id) ??
					[]),
				...ids.filter(v => {
					return addUserVisible.delIds.findIndex(item => item.id == v || item.objectId == v) == -1
				})
			]
		})
		console.log(res)
		if (res.code === '00000') {
			setUserTreeData(res.data)
		}
	}
	// 获取到的机构或人员信息
	const getOrgArr = (e: any) => {
		console.log(e, formRef2.current?.getValues())
		let formdata = formRef2.current?.getValues()
		formdata.objectType.orgList = [...e, ...(formdata.objectType.orgList ?? [])]
		formRef2.current?.setValues(formdata)
		setDrawerForm(formdata)
		setAddTeamVisible({ open: false })
	}
	const getUserArr = (e: any) => {
		console.log(e)
		let formdata = formRef2.current?.getValues()
		formdata.objectType.userList = [...e, ...(formdata.objectType.userList ?? [])]
		formRef2.current?.setValues(formdata)
		setDrawerForm(formdata)
		setAddUserVisible({ open: false })
	}
	// 查看授权详情
	const seeDetail = async (record: productColumns) => {
		console.log('查看详情', record)

		fillForm(record)
	}
	// 编辑授权
	const editAuth = async (record: productColumns) => {
		console.log('编辑授权', record)
		fillForm(record, true)
	}
	// 回填授权表单操作
	const fillForm = async (record: productColumns, edit?: boolean) => {
		try {
			let res: any = await getAuthProductDetail(record.id)
			if (res.code === '00000') {
				let { data } = res
				let list = data.categoryDetailVOList?.map((v: { path: string }) => {
					return v.path.split('/').map((item: string) => Number(item) * 1)
				})
				list = list?.map((v: any) => {
					return v[v.length - 1]
				})
				let form = {
					objectType: {
						type: data.objectType.toString(),
						disabled: !edit,
						userList:
							data.objectType == 2
								? data.objectInfoList.map(
										(v: { id: any; objectId: any; label: any; objectName: any }) => {
											v.id = v.objectId
											v.label = v.objectName
											return v
										}
								  )
								: [],
						orgList:
							data.objectType == 1
								? data.objectInfoList.map(
										(v: { id: any; objectId: any; label: any; objectName: any }) => {
											v.id = v.objectId
											v.label = v.objectName
											return v
										}
								  )
								: []
					},
					commodityName: {
						type: data.detailType.toString(),
						disabled: !edit,
						options: drawerForm.commodityName.options,
						productList: list
					}
				}
				setDrawerForm(form)

				formRef2.current?.setValues(form)
				setDrawerObj({
					open: true,
					title: edit ? '编辑授权' : '授权详情',
					editId: edit ? record.id : undefined,
					type: edit ? 2 : 3
				})
				// 传分类数据到实例里面
				if (!edit) {
					formRef2.current?.setSchemaByPath('commodityName', {
						props: {
							categoryList: data.categoryDetailVOList
						}
					})
				}
			}
		} catch (error: any) {
			console.log(error)
			if (['G1443'].includes(error?.code)) {
				getList()
			}
		}
	}
	// 删除授权
	const delAuth = (record: productColumns) => {
		console.log('删除授权', record)
		setModal_obj({
			open: true,
			title: '删除确认',
			tips: true,
			okButtonProps: { value: '删除' },
			onOk: () => handle_Ok(record),
			contTxt: {
				title: '删除商品授权',
				txt: '删除后数据不可恢复',
				warn: '请确认，是否继续删除？'
			}
		})
	}
	return (
		<div className={modules['product-auth']}>
			<FormRender
				ref={formRef}
				className={modules['header-search']}
				schema={schemaSearch}
				widgets={{ searchBtnPage }}
				onMount={onMount}
			/>
			<Space style={{ margin: '16px 0 16px' }}>
				<AuthWrapper permissionId="/auth-management/product-auth/add">
					<Button type="primary" onClick={addAuthProduct}>
						<PlusOutlined />
						新增
					</Button>
				</AuthWrapper>
			</Space>
			<Table
				className="product-table"
				columns={tabColumns({ seeDetail, editAuth, delAuth })}
				dataSource={tables.data}
				scroll={{ x: 1500 }}
				loading={pageOption.loading}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: pageOption.size,
					current: pageOption.current,
					total: pageOption.total,
					showTotal: () => `共 ${pageOption.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: onPaginationChange
				}}
				rowKey={record => record.id}
			/>

			<DrawerView
				ref={drawerRef}
				title={drawerObj.title}
				open={drawerObj.open}
				closable={true}
				onClose={() => setDrawerObj(state => ({ ...state, open: false }))}
				onOk={submit}
				okButtonProps={{
					value: drawerObj.type == 2 ? '修改' : '新增',
					show: drawerObj.type !== 3,
					loading: drawerObj.loading
				}}
				closeButtonProps={{
					value: drawerObj.type == 3 ? '关闭' : '取消',
					ghost: drawerObj.type == 3 ? false : true
				}}
				width={720}
				// maskClosable={addTeamVisible ? false : true}
			>
				<p
					style={{
						height: '25px',
						lineHeight: '25px',
						color: '#FF0000',
						backgroundColor: '#FFE0E0',
						padding: '0 10px',
						fontSize: '12px',
						position: 'absolute',
						left: 0,
						top: '0',
						width: '680px',
						zIndex: 2
					}}
				>
					<ExclamationCircleOutlined style={{ marginRight: '5px' }} />
					商品授权将关系用户【商品中心】【商城管理】【投放管理】【价格管理】的商品范围
				</p>
				<div className={modules.product}>
					<FormRender
						ref={formRef2}
						schema={authSchema(setAddTeamVisible, setAddUserVisible)}
						widgets={{ authObjView, authProductView }}
						onMount={onFormMount2}
					/>
				</div>
				<AddTeam
					// ref={drawerRef}
					width={400}
					checkable
					isChildrenDrawer={true}
					treeData={orgTreeData}
					setTreeData={setOrgTreeData}
					ifGetOrg={true}
					special
					title={'添加指定组织'}
					placeholder="输入组织进行查询"
					visible={addTeamVisible.open}
					defaultSelectedKeys={defaultSelectedKeys}
					getUserArr={getOrgArr}
					onClose={() => setAddTeamVisible({ open: false })}
				/>
				<AddTeam
					ref={drawerRef}
					width={400}
					checkable
					isChildrenDrawer={true}
					treeData={userTreeData}
					setTreeData={setUserTreeData}
					ifGetOrg={false}
					title={'添加指定人员'}
					placeholder="输入名称进行查询"
					visible={addUserVisible.open}
					defaultSelectedKeys={defaultSelectedKeys}
					getUserArr={getUserArr}
					onClose={() => setAddUserVisible({ open: false })}
				/>
			</DrawerView>

			<AuthModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				footer={modal_obj.footer}
				{...modal_obj}
			>
				{modal_obj.children}
			</AuthModal>
		</div>
	)
}
