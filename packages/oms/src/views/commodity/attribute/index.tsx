import useLocation from '@/hooks/use-location'
import React, { useEffect, useRef } from '@shared/deps/react'

import { useSetState } from '@shared/deps/ahooks'
import { Button, Table, Typography } from '@shared/deps/antd'
import { PlusOutlined } from '@/assets/images/icons'
import { getAttributePage } from '@/api/commodity/attribute'
import { columns, schema } from './config'
import type { Columns, HistoryState } from './interface'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import AuthWrapper from '@/components/auth-wrapper'
import Drawer from './drawer'
import ReactBus from '@/utils/react-bus'
import modules from './style.module.scss'
import { getBtnJurisdiction } from '@/utils/common'

const Index: React.FC = () => {
	const form = useRef<FormInstance>(null)
	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [state, setState] = useSetState({
		loading: false,
		data: [],
		total: 0,
		pagination: { page: 1, size: 10, ...HistoryState?.pagination }
	})
	const [drawer, setDrawer] = useSetState<{ type: number; open: boolean; id?: number }>({ type: 0, open: false })

	const watch = {
		'#': (formData: object) => {
			ReactBus.$emit('update-sub-menu', {
				...HistoryState,
				formData
			})
		}
	}

	// 查询组件
	const searchBtnPage: React.FC<WidgetProps> = p => {
		const onReset = () => {
			form.current?.resetFields()
			getDataSource({ page: 1, size: 10 })
		}
		const onSearch = (e: React.MouseEvent) => {
			e.preventDefault()
			form.current?.validateFields().then(formData => {
				const pagination = { page: 1, size: 10 }
				getDataSource({ ...formData, ...pagination })
			})
		}
		return (
			<div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" loading={state.loading} onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}

	const Operate: React.FC<Columns> = ({ id, actionList }) => {
		const list = [
			{
				name: '查看',
				key: 'see',
				onClick: () => {
					setDrawer({ type: 1, open: true, id })
				}
			},
			{
				name: '编辑',
				key: 'update',
				onClick: () => {
					setDrawer({ type: 3, open: true, id })
				}
			}
		].filter(item => actionList?.includes(item.name) && getBtnJurisdiction(`/commodity/attribute/${item.key}`))

		return (
			<div style={{ display: 'flex', gap: 8 }}>
				{list.map(btn => {
					return (
						<Typography.Link key={btn.key} onClick={btn.onClick}>
							{btn.name}
						</Typography.Link>
					)
				})}
			</div>
		)
	}

	const getDataSource = (params: { page: number; size: number }) => {
		const { page, size, ...formData } = params
		const pagination = { page, size }
		setState({ loading: true, pagination })
		getAttributePage(params)
			.then(({ data: { records, total } }) => {
				setState({ data: records, total })
			})
			.finally(() => {
				setState({ loading: false })
			})
		ReactBus.$emit('update-sub-menu', { ...HistoryState, formData, params, pagination })
	}

	const onPaginationChange = (page: number, size: number) => {
		const { formData } = HistoryState ?? {}
		const pagination = { ...state.pagination, page: size === state.pagination.size ? page : 1, size }
		const params = {
			...formData,
			...pagination
		}
		getDataSource(params)
	}

	useEffect(() => {
		const { formData, params } = HistoryState ?? {}
		form.current?.setValues(formData)
		getDataSource(params ?? state.pagination)
	}, [])

	return (
		<div className={modules.attribute}>
			<FormRender ref={form} schema={schema} widgets={{ searchBtnPage }} watch={watch} />
			<AuthWrapper permissionId="/commodity/attribute/create">
				<Button
					className="create-btn"
					type="primary"
					icon={<PlusOutlined />}
					onClick={() => setDrawer({ type: 2, open: true })}
				>
					新增
				</Button>
			</AuthWrapper>
			<Table
				rowKey="id"
				loading={state.loading}
				columns={columns({ Operate })}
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
				id={drawer.id}
				type={drawer.type}
				open={drawer.open}
				onUpdatePage={() => getDataSource(HistoryState?.params ?? state.pagination)}
				onClose={() => setDrawer({ type: 0, open: false, id: void 0 })}
			/>
		</div>
	)
}

export default Index
