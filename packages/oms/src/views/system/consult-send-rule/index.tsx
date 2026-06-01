import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { Button, Divider, Popconfirm, Space, Spin, Table, message } from '@shared/deps/antd'
import { getColumns, pagination, getSearchSchema, getFormSchema, detailColumns } from './config'
import type { HistoryState, FormData, Pagination, Columns } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'

import { getAuthOrgTree } from '@/api/auth-management'
import {
	batchDelDispatchRule,
	delSendConsultConfig,
	getSendConsultConfig,
	getSendConsultConfigPage,
	saveSendConsultConfig
} from '@/api/system/consult-config'
import { getBtnJurisdiction, getDictInfo } from '@/utils/common'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import ReactBus from '@/utils/react-bus'
import style from './style.module.scss'
import { getCategoryTree } from '@/api/commodity'
import Drawer, { DrawerProps } from '@/components/drawer'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import lodash from '@shared/deps/lodash'
import { FormDetail } from '@/views/auth-management/common-components/form-detail'
import Template from '@/components/template'
import AuthWrapper from '@/components/auth-wrapper'
import { PlusOutlined } from '@/assets/images/icons'
import relatedList from './related-list'
interface MyDrawerProps extends Omit<DrawerProps, 'id'> {
	id?: number
	loading?: boolean
}
const Index: React.FC = () => {
	const navigate: any = useNavigate()
	const form = useRef<FormInstance>(null)
	const form2 = useRef<FormInstance>(null)
	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [cateOptions, setCateOptions] = useState<null | any[]>(null)
	const [state, setState] = useSetState({ loading: false, data: [], total: 0, pagination })
	const [orgTreeData, setOrgTreeData] = useState([])
	const [detail, setDetail] = useState()
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		width: 850,
		title: '新增',
		open: false,
		loading: false,
		okButtonProps: { loading: false }
	})
	const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({
		title: '操作失败',
		open: false,
		closeButtonProps: { show: false },
		contTxt: {
			title: '提交失败',
			txt: '以下产品系列已有所属组织',
			warn: '操作失败，请检查！',
			columns: [
				{
					title: '产品系列',
					dataIndex: 'name'
				}
			],
			list: [{ name: 'sss' }]
		}
	})
	const watch = {
		'#': (formData: object) => {
			ReactBus.$emit('update-sub-menu', {
				...HistoryState,
				formData
			})
		}
	}
	//获取类目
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
	const searchBtnPage: React.FC<WidgetProps> = () => {
		const onReset = () => {
			form.current?.resetFields()
			ReactBus.$emit('update-sub-menu')
			getDataSource({ data: { pagination } })
		}
		const onSearch = (e: React.MouseEvent) => {
			e.preventDefault()
			form.current?.validateFields().then(formData => {
				console.log(formData)

				const params = getParams({ formData, pagination })
				getDataSource({ params, data: { pagination } })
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

	const getParams = (info: Partial<{ formData: Partial<FormData>; pagination: Pagination }>) => {
		const { formData, pagination } = info ?? {}
		const { ..._formData } = formData ?? {}

		let list: number[] = []
		formData?.categoryIdList?.map((v: number[]) => {
			list.push(v[v?.length - 1])
		})
		const params = {
			..._formData,
			...pagination,
			categoryIdList: list
			// createdTimeFrom: timeStart ? new Date(timeStart) : null,
			// createdTimeTo: timeEnd ? new Date(timeEnd) : null
		}
		const history = {
			formData,
			pagination,
			params
		}
		ReactBus.$emit('update-sub-menu', history)
		return params
	}

	const getDataSource = (value?: Partial<{ params: object; data: object }>) => {
		const { params, data } = value ?? {}
		setState({ loading: true, ...data })
		getSendConsultConfigPage(params ?? pagination)
			.then(({ data }) => {
				const { records, total } = data ?? {}
				setState({ data: records, total })
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	const onPaginationChange = (page: number, size: number) => {
		const { formData } = HistoryState ?? {}
		const pagination = { ...state.pagination, page: size === state.pagination.size ? page : 1, size }
		const params = getParams({ formData, pagination })
		getDataSource({ params, data: { pagination } })
		setSelectedRowKeys([])
	}

	const init = () => {
		getCateData()
		const { formData, params } = HistoryState ?? {}
		form.current?.setValues(formData)
		setState({
			pagination: {
				...state.pagination,
				page: params?.page ?? pagination.page,
				size: params?.size ?? pagination.size
			}
		})
		getDataSource({ params })
		getOrgList()
	}
	const getOrgList = async () => {
		let res: any = await getAuthOrgTree({})
		setOrgTreeData(res?.data ?? [])
	}
	const submit = async () => {
		if (drawerConfig.title === '详情') {
			setDrawerConfig({ open: false })
			return
		}
		let formData = await form2?.current?.validateFields()
		console.log(formData, cateOptions)

		let categoryIdList: number[] = []
		formData?.categoryIdList?.map((v: number[]) => {
			categoryIdList.push(v[v?.length - 1])
		})
		categoryIdList = lodash.uniq(categoryIdList)
		let orgIdList = lodash.uniq(formData?.orgIdList)
		let param = {
			categoryIdList,
			id: drawerConfig?.id,
			orgIdList,
			consultTypeList: formData.consultTypeList.map((v: string) => Number(v)),
			dispatchRuleSaveInfoDTOList: formData.list
				? formData.list?.map((v: { projectParticipationMode: string; opptyChannelOutletsType: string }) => ({
						projectParticipationMode: Number(v.projectParticipationMode),
						opptyChannelOutletsType: Number(v.opptyChannelOutletsType)
				  }))
				: []
		}
		setDrawerConfig({ okButtonProps: { loading: true } })

		try {
			let res: any = await saveSendConsultConfig(param)
			if (res.data.result) {
				setDrawerConfig({ okButtonProps: { loading: false }, open: false })
				message.success(drawerConfig?.id ? '修改成功' : '提交成功')
				const { formData } = HistoryState ?? {}
				console.log(formData)
				// const pagination = { ...state.pagination, page: state.pagination.page - 1 }
				let pa = getParams({ formData, pagination: state?.pagination })
				getDataSource({ params: pa })
				// form2.current?.resetFields()
			} else {
				setResultModalConfig({
					open: true,
					contTxt: {
						title: '提交失败',
						txt: '以下产品系列已有接单组织',
						warn: '操作失败，请检查！',
						columns: [
							{
								title: '产品系列',
								dataIndex: 'name'
							}
						],
						list: res.data?.repeatCategoryNameList?.map((v: string) => ({ name: v }))
					}
				})
				setDrawerConfig({ okButtonProps: { loading: false } })
			}
		} catch (error) {
			setDrawerConfig({ okButtonProps: { loading: false } })
		}
	}
	//查看详情
	const seeDetail = async (record: Columns) => {
		console.log(record)
		setDrawerConfig({
			open: true,
			title: '详情',
			loading: true,
			closeButtonProps: { show: false }
		})
		let res: any = await getSendConsultConfig(record.id!)
		console.log(res)
		setDetail(res.data)
		setDrawerConfig({ loading: false })
	}
	// 编辑
	const editAuth = async (record: Columns) => {
		console.log(record)
		let res: any = await getSendConsultConfig(record.id!)
		setDrawerConfig({
			id: record?.id,
			open: true,
			title: '编辑',
			closeButtonProps: { show: true }
		})
		form2.current?.setValues({
			...res.data,
			categoryIdList: res.data?.pathList?.map((v: string) => {
				return v.split('/').map((item: string) => Number(item) * 1)
			}),
			consultTypeList: [res.data?.consultType.toString()],
			list: [
				{
					projectParticipationMode: res.data.projectParticipationMode,
					opptyChannelOutletsType: res.data.opptyChannelOutletsType?.toString()
				}
			]
		})
	}
	// 删除
	const delItem = async (record: Columns) => {
		await delSendConsultConfig(record.id!)
		message.success('删除成功！')
		const { formData } = HistoryState ?? {}
		let params: any
		console.log(state.data)

		if (state.data.length == 1) {
			const pagination = {
				...state.pagination,
				page: state.pagination.page - 1 == 0 ? 1 : state.pagination.page - 1
			}
			setState({
				pagination: {
					...state.pagination,
					page: pagination.page
				}
			})
			params = getParams({ formData, pagination })
		} else {
			params = getParams({ formData, pagination: state?.pagination })
		}

		getDataSource({ params })
	}
	// 批量删除
	const batchDel = async () => {
		try {
			await batchDelDispatchRule(selectedRowKeys)
			message.success('删除成功！')
			const { formData } = HistoryState ?? {}
			console.log(HistoryState)

			let params: any
			if (selectedRowKeys?.length == state.data?.length) {
				const pagination = {
					...state.pagination,
					page: state.pagination.page - 1 == 0 ? 1 : state.pagination.page - 1
				}
				setState({
					pagination: {
						...state.pagination,
						page: pagination.page
					}
				})
				params = getParams({ formData, pagination })
			} else {
				params = getParams({ formData, pagination: state?.pagination })
			}
			getDataSource({ params })
			setSelectedRowKeys([])
		} catch (error) {}
	}
	const { id, ...rest } = drawerConfig
	useEffect(() => {
		if (!drawerConfig.open) {
			form2.current?.resetFields()
		}
	}, [drawerConfig.open])

	const onSelectChange = useMemoizedFn((newSelectedRowKeys: React.Key[]) => {
		setSelectedRowKeys(newSelectedRowKeys)
	})
	const rowSelection = {
		selectedRowKeys,
		onChange: onSelectChange
	}
	return (
		<div className="shipment-tracking">
			<FormRender
				ref={form}
				disabled={state.loading}
				schema={getSearchSchema(cateOptions)}
				widgets={{ searchBtnPage }}
				watch={watch}
				onMount={init}
			/>
			<Divider style={{ marginTop: 8, marginBottom: 16 }} />
			<Space>
				<AuthWrapper permissionId="/system/consult-send-rule/add">
					<Button
						type="primary"
						icon={<PlusOutlined />}
						style={{ marginBottom: '16px' }}
						onClick={() => setDrawerConfig({ open: true, title: '新增' })}
					>
						新增派单规则
					</Button>
				</AuthWrapper>
				<AuthWrapper permissionId="/system/consult-send-rule/batch-del">
					{Boolean(selectedRowKeys?.length) ? (
						<Popconfirm
							title="删除提示"
							description="是否继续删除已勾选的规则？"
							onConfirm={batchDel}
							okText="是"
							cancelText="否"
						>
							<Button type="primary" style={{ marginBottom: '16px' }}>
								批量删除
							</Button>
						</Popconfirm>
					) : (
						<></>
					)}
				</AuthWrapper>
			</Space>

			<Table
				rowKey="id"
				className={style.table}
				loading={state.loading}
				rowSelection={rowSelection}
				columns={getColumns({ seeDetail, editAuth, delItem })}
				dataSource={state.data}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					current: state.pagination.page,
					pageSize: state.pagination.size,
					total: state.total,
					showTotal: total => `共 ${total} 条`,
					onChange: onPaginationChange
				}}
			/>
			<Drawer
				{...rest}
				// okButtonProps={{ value: '啥啥啥' }}
				onOk={submit}
				onClose={() => {
					setDrawerConfig({ open: false, id: void 0 })
				}}
			>
				{drawerConfig.title === '详情' ? (
					<Spin spinning={drawerConfig.loading}>
						<FormDetail
							labelStyle={{ width: '160px' }}
							valueStyle={{ maxWidth: 'calc(100% - 170px)' }}
							columns={detailColumns}
							datas={detail}
						></FormDetail>
					</Spin>
				) : (
					<FormRender
						disabled={drawerConfig.loading}
						schema={getFormSchema(cateOptions, orgTreeData)}
						widgets={{ relatedList }}
						ref={form2}
					/>
				)}
			</Drawer>
			<ResultModal {...resultModalConfig} onOk={() => setResultModalConfig({ open: false })}></ResultModal>
		</div>
	)
}

export default Index
