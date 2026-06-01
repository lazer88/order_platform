import React, { ChangeEvent, ReactNode, useEffect, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { useLocation, useNavigate } from 'react-router-dom'
import FormRender from '@/components/form-render'
import type { FormInstance, Schema } from '@shared/deps/form-render'
import { Button, PaginationProps, Space, Table, message } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import AuthWrapper from '@/components/auth-wrapper'
import OverLine from '@/components/overLine'
import ReactBus from '@/utils/react-bus'
import modules from './index.module.scss'
import { columns, schemaContarct, tabColumns } from './config'
import { PlusOutlined } from '@/assets/images/icons'
import { delDelivery, getDeliveryPage } from '@/api/auth-management'
import { getDictInfo } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'
import AuthModal, { ModalState } from '../common-components/result-modal'

type IPageOption = {
	search: {
		objectType?: number
		detailType?: number
		responsible?: string
		customerTypeList?: number[]
		customerName?: string
		categoryPath?: string
		model?: string
		sign_time?: string[]
		updatedTime?: string[]
	}
	total: number
	current: number
	size: number
	loading: boolean
}
// tool_authorization_detail_type-商品范围 tool_delivery_object_type-投放对象
const dict = await getDictInfo(
	'tool_delivery_object_type,tool_delivery_detail_type,tool_authorization_delivery_customer_type',
	false,
	STRUCTURE.OBJECT_MAP
)

export default function index() {
	const navigate: any = useNavigate()
	const [flag, setFlag] = useState(true)
	const { state } = useLocation() as { state: IPageOption }

	const formRef = useRef<FormInstance>(null)
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '删除确认',
		open: false,
		loading: false,
		tips: true,
		contTxt: undefined,
		children: <></>
	})
	const [tables, setTables] = useSetState<{ data: any[] }>({
		data: []
	})
	const [pageOption, setPageOption] = useSetState<IPageOption>({
		search: {
			objectType: undefined,
			detailType: undefined,
			responsible: undefined,
			customerTypeList: undefined,
			customerName: undefined,
			categoryPath: undefined,
			model: undefined,
			sign_time: undefined,
			updatedTime: undefined
		},
		current: 1,
		size: 10,
		total: 0,
		loading: false
	})
	console.log(222)

	const onReset = () => {
		formRef.current?.resetFields()
		setPageOption({
			search: {
				objectType: undefined,
				detailType: undefined,
				responsible: undefined,
				customerTypeList: undefined,
				customerName: undefined,
				categoryPath: undefined,
				model: undefined,
				sign_time: undefined,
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
	const onMount = () => {
		formRef.current?.setSchemaByPath('objectType', {
			props: {
				options: dict.map?.tool_delivery_object_type
			}
		})
		formRef.current?.setSchemaByPath('detailType', {
			props: {
				options: dict.map?.tool_delivery_detail_type
			}
		})
		formRef.current?.setSchemaByPath('customerTypeList', {
			props: {
				options: dict.map?.tool_authorization_delivery_customer_type
			}
		})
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

	const getList = async () => {
		console.log(pageOption)
		setPageOption({ loading: true })
		ReactBus.$emit('update-sub-menu', { ...pageOption })

		try {
			let { search, current: page, size } = pageOption
			let res: any = await getDeliveryPage({
				categoryPathAllLike: search?.categoryPath,
				customerNameAllLike: search?.customerName,
				customerTypeList: search?.customerTypeList,
				modelAllLike: search?.model,
				responsiblePersonNameAllLike: search?.responsible,
				objectType: search?.objectType,
				detailType: search?.detailType,
				updatedTimeFrom: search?.updatedTime ? +new Date(search?.updatedTime[0] + ' 00:00:00') : undefined,
				updatedTimeTo: search?.updatedTime ? +new Date(search?.updatedTime[1] + ' 23:59:59') : undefined,
				page,
				size
			})
			console.log(res)
			if (res.code === '00000') {
				setTables({
					data: res.data.records
				})
				setPageOption({ loading: false, total: res.data.total })
				return
			}
			setPageOption({ loading: false })
		} catch (error) {
			setPageOption({ loading: false })
		}
	}
	const searchBtnPage = () => {
		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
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
		)
	}

	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
		setPageOption({
			current,
			size
		})
	}
	// 新增投放
	const addAuthProduct = () => {
		console.log(33)
		navigate(toAdminPath('/auth-management/launch-management/add'), { state: { type: 1 } })
	}
	//查看详情
	const seeDetail = (e: columns) => {
		console.log('查看详情', e)

		navigate(toAdminPath('/auth-management/launch-management/detail'), { state: { type: 3, disabled: true, id: e.id } })
	}
	// 编辑权限
	const editAuth = (e: columns) => {
		console.log('编辑权限', e)

		navigate(toAdminPath('/auth-management/launch-management/edit'), { state: { type: 2, id: e.id } })
	}
	// 删除授权
	const delAuth = (e: columns) => {
		console.log('删除', e)
		setModal_obj({
			open: true,
			title: '删除确认',
			tips: false,
			okButtonProps: { value: '删除' },
			onOk: () => handle_Ok(e),
			contTxt: {
				title: '删除商品投放',
				txt: '删除后数据不可恢复',
				warn: '请确认，是否继续删除？'
			}
		})
	}
	// 确认删除回调
	const handle_Ok = async (record: columns) => {
		console.log('去删除', record)
		setModal_obj({
			loading: true
		})
		try {
			let res: any = await delDelivery(record.id)
			if (res.code === '00000') {
				message.success('删除投放数据成功')
				setModal_obj({ open: false, loading: false })
				onReset()
			}
		} catch (error: any) {
			console.log(error)

			if (['G1451', 'G1452', 'G1443', 'G1453'].includes(error?.code)) {
				setModal_obj({
					open: true,
					tips: false,
					title: '删除失败',
					closeButtonProps: { show: false },
					okButtonProps: { value: '确定' },
					loading: false,
					onOk: () => {
						setModal_obj({ open: false })
						getList()
					},
					width: 360,
					contTxt: {
						title: '删除商品授权',
						txt: error?.response?.data?.msg || error?.msg,
						warn:
							error?.response?.data?.code == 'G1452' || error?.code == 'G1452'
								? '不可重复删除，请检查！'
								: '删除失败，请检查！'
					}
				})
			}
		}
	}
	return (
		<div className={modules['launch-management']}>
			<FormRender
				ref={formRef}
				className={modules['header-search']}
				schema={schemaContarct}
				widgets={{ searchBtnPage }}
				onMount={onMount}
			/>

			<Space style={{ margin: '16px 0 16px' }}>
				<AuthWrapper permissionId="/auth-management/launch-management/add">
					<Button type="primary" onClick={addAuthProduct}>
						<PlusOutlined />
						新增
					</Button>
				</AuthWrapper>
			</Space>
			<Table
				className="my-table"
				columns={tabColumns({ seeDetail, editAuth, delAuth })}
				dataSource={tables.data}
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
