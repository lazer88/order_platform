import React, { useEffect, useRef, useState } from '@shared/deps/react'
import FormRender, { FormInstance } from '@/components/form-render'
import modules from './index.module.scss'
import { Columns, schemaContarct, tabColumns } from './config'
import { Button, PaginationProps, Space, Table } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import AuthWrapper from '@/components/auth-wrapper'
import { PlusOutlined } from '@/assets/images/icons'
import CreateStore from './create-store'
import DetailStore from './detail-store'
import { changeStoreStatus, detailStore, getStoreList } from '@/api/auth-management'
import { getDictInfo } from '@/utils/common'
import { getFourLevelAddress } from '@/api/request'
type IPageOption = {
	search: {
		warehouseName?: string
	}
	total: number
	current: number
	size: number
	loading: boolean
}
export type TDrawer = {
	open: boolean
	title: string
	type: number
	editId?: number
	loading: boolean
}

export default function index() {
	const myRef = useRef<{ editAddressOption: (e: any) => void }>(null)
	const [detailOpen, setDetailOpen] = useSetState({ open: false, detailId: 0 })
	const [drawerObj, setDrawerObj] = useSetState<TDrawer>({
		type: 1, // 1-新增 2-修改
		open: false,
		loading: false,
		editId: undefined,
		title: ''
	})
	const [pageOption, setPageOption] = useSetState<IPageOption>({
		search: {
			warehouseName: undefined
		},
		current: 1,
		size: 10,
		total: 0,
		loading: false
	})
	const [tableData, setTableData] = useState<Columns[]>([])
	const formRef = useRef<FormInstance>(null)

	useEffect(() => {
		getList()
	}, [pageOption.search, pageOption.size, pageOption.current])

	const getList = async () => {
		setPageOption({ loading: true })
		let res: any = await getStoreList({
			warehouseNameLike: pageOption.search?.warehouseName,
			isPhoneNumberDesensitization: true,
			page: pageOption.current,
			size: pageOption.size
		})
		setPageOption({ loading: false, total: res?.data?.total })
		setTableData(res?.data?.records)
		console.log(res)
	}
	const onReset = () => {
		formRef.current?.resetFields()
		setPageOption({
			search: {
				warehouseName: undefined
			},
			loading: false,
			size: 10,
			current: 1
		})
	}
	const onSearch = async () => {
		const search = (await formRef.current?.validateFields()) as unknown as {}
		setPageOption({
			search: {
				...search
			},
			current: 1
		})
	}
	const seeDetail = (e: Columns) => {
		setDetailOpen({ open: true, detailId: e.id })
	}
	const editAuth = (e: Columns) => {
		console.log(e, myRef)
		setDrawerObj({
			type: 2,
			title: '修改仓库',
			editId: e.id,
			open: true,
			loading: true
		})
	}
	const changeStatus = async (e: Columns) => {
		console.log(e)
		await changeStoreStatus({ id: e.id, isEnable: !e.isEnable })
		getList()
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
	return (
		<div>
			<FormRender
				ref={formRef}
				className={modules['header-search']}
				schema={schemaContarct}
				widgets={{ searchBtnPage }}
			/>
			<Space style={{ margin: '16px 0 16px' }}>
				<AuthWrapper permissionId="/auth-management/outside-store/create">
					<Button type="primary" onClick={() => setDrawerObj({ open: true, title: '新增仓库', type: 1 })}>
						<PlusOutlined />
						新增
					</Button>
				</AuthWrapper>
			</Space>
			<Table
				className="my-table"
				columns={tabColumns({ seeDetail, editAuth, changeStatus })}
				dataSource={tableData}
				scroll={{ x: 1400 }}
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
			<DetailStore detailOpen={detailOpen} setDetailOpen={setDetailOpen}></DetailStore>
			<CreateStore getList={getList} drawerObj={drawerObj} setDrawerObj={setDrawerObj}></CreateStore>
		</div>
	)
}
