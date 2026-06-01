import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useRef, useState } from '@shared/deps/react'
import { Button, Divider, Spin, Table, message } from '@shared/deps/antd'
import { getColumns, pagination, getSchema, getFormSchema, detailColumns } from './config'
import type { HistoryState, FormData, Pagination, Columns } from './interface'
import { useSetState } from '@shared/deps/ahooks'

// import { getTableInfo } from '@/api/order-management/shipment-tracking'
import { getBtnJurisdiction } from '@/utils/common'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import ReactBus from '@/utils/react-bus'
import style from './style.module.scss'
import { getCategoryTree } from '@/api/commodity'
import Drawer, { DrawerProps } from '@/components/drawer'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import {
	delConsultSeriesMaintenance,
	getConsultSeriesMaintenanceDetail,
	getConsultSeriesMaintenancePage,
	saveConsultSeriesMaintenance
} from '@/api/system/consult-config'
import { getAuthOrgTree } from '@/api/auth-management'
import lodash from '@shared/deps/lodash'
import { FormDetail } from '@/views/auth-management/common-components/form-detail'
import AuthWrapper from '@/components/auth-wrapper'
import { PlusOutlined } from '@/assets/images/icons'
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
	const [orgTreeData, setOrgTreeData] = useState([])
	const [detail, setDetail] = useState()
	const [state, setState] = useSetState({ loading: false, data: [], total: 0, pagination })
	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		width: 650,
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
		getConsultSeriesMaintenancePage(params ?? pagination)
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
	}

	const init = () => {
		getCateData()
		const { formData, params } = HistoryState ?? {}
		form.current?.setValues(formData)
		getDataSource({ params })
		getOrgList()
	}
	const getOrgList = async () => {
		let res: any = await getAuthOrgTree({})
		setOrgTreeData(res?.data ?? [])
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
		let res: any = await getConsultSeriesMaintenanceDetail(record.id!)
		console.log(res)
		setDetail(res.data)
		setDrawerConfig({ loading: false })
	}
	// 编辑
	const editAuth = async (record: Columns) => {
		let res: any = await getConsultSeriesMaintenanceDetail(record.id!)
		setDrawerConfig({
			id: record?.id,
			open: true,
			title: '编辑',
			closeButtonProps: { show: true }
		})
		form2.current?.setValues({
			categoryIdList: res.data?.categoryVO?.map((v: { path: string }) => {
				return v?.path?.split('/').map((item: string) => Number(item) * 1)
			}),
			orgIdList: res.data?.orgVO?.map((v: { orgId: number }) => v.orgId)
		})
	}
	// 删除
	const delItem = async (record: Columns) => {
		await delConsultSeriesMaintenance(record.id!)
		message.success('删除成功！')
		const { params } = HistoryState ?? {}
		getDataSource({ params })
	}
	//保存修改
	const submit = async () => {
		if (drawerConfig.title === '详情') {
			setDrawerConfig({ open: false })

			return
		}
		let formData = await form2?.current?.validateFields()
		console.log(formData)

		let categoryIdList: number[] = []
		formData?.categoryIdList?.map((v: number[]) => {
			categoryIdList.push(v[v?.length - 1])
		})

		let param = { ...formData, categoryIdList, id: drawerConfig?.id }
		setDrawerConfig({ okButtonProps: { loading: true } })
		try {
			let res: any = await saveConsultSeriesMaintenance(param)
			if (!res.data.existCategoryMap) {
				setDrawerConfig({ okButtonProps: { loading: false }, open: false })
				message.success(drawerConfig?.id ? '修改成功' : '提交成功')
				const { params } = HistoryState ?? {}
				getDataSource({ params })
			} else {
				setResultModalConfig({
					open: true,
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
						list: Object.values(res.data.existCategoryMap)?.map(v => ({ name: v }))
					}
				})
				setDrawerConfig({ okButtonProps: { loading: false } })
			}
		} catch (error) {
			setDrawerConfig({ okButtonProps: { loading: false } })
		}
	}
    const {id, ...rest} = drawerConfig
	return (
		<div className="shipment-tracking">
			<FormRender
				ref={form}
				disabled={state.loading}
				schema={getSchema(cateOptions)}
				widgets={{ searchBtnPage }}
				watch={watch}
				onMount={init}
			/>
			<Divider style={{ marginTop: 8, marginBottom: 16 }} />
			<AuthWrapper permissionId="/system/consult-org-rule/add">
				<Button
					type="primary"
					icon={<PlusOutlined />}
					style={{ marginBottom: '16px' }}
					onClick={() => setDrawerConfig({ open: true, title: '新增' })}
				>
					新增规则
				</Button>
			</AuthWrapper>

			<Table
				rowKey="id"
				className={style.table}
				loading={state.loading}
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
				onOk={() => submit()}
				onClose={() => {
					setDrawerConfig({ open: false, id: void 0, closeButtonProps: { show: true } })
					form2.current?.resetFields()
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
						ref={form2}
					/>
				)}
			</Drawer>
			<ResultModal {...resultModalConfig} onOk={() => setResultModalConfig({ open: false })}></ResultModal>
		</div>
	)
}

export default Index
