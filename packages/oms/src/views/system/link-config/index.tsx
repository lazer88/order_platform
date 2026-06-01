import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useEffect, useRef, ChangeEvent, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'

import { useSetState } from '@shared/deps/ahooks'
import { Button, Select, Table } from '@shared/deps/antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { PlusOutlined } from '@/assets/images/icons'
import { schema, columns, versionColumns } from './config'
import { getPageSize, getVersion } from '@/api/system/line-config'
import FormRender, { FormInstance } from '@/components/form-render'
import AuthWrapper from '@/components/auth-wrapper'
import modules from './index.module.scss'
import Drawer from '@/components/drawer'
import ReactBUs from '@/utils/react-bus'
import { Locations } from './interface'

interface PaginationProps {
	page: number
	size: number
	total: number
	onChange: (page: number, size: number) => void
}

const Pagination: React.FC<PaginationProps> = props => {
	const [page, setPage] = useState<number | ''>(props.page)
	const pageRef = useRef<HTMLInputElement>(null)
	const pop = Math.ceil(props.total / props.size)
	const onPrevClick = () => {
		const _page = props.page - 1
		props.onChange(_page, props.size)
	}
	const onNextClick = () => {
		const _page = props.page + 1
		props.onChange(_page, props.size)
	}
	const onInput = (e: ChangeEvent<HTMLInputElement>) => {
		if (e.target.value) {
			e.target.value = e.target.value.replace(/[^\d]/g, '')
			console.log(e.target.value)
			if (Number(e.target.value) > pop) e.target.value = pop.toString()
			setPage(Number(e.target.value))
			return e
		} else {
			setPage('')
		}
	}
	const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = e => {
		if (e.key === 'Enter') {
			const page = Number(pageRef.current?.value) || props.page
			if (page !== props.page) {
				props.onChange(page, props.size)
			}
		}
	}
	const onPageBlur = () => {
		if (pageRef.current) {
			pageRef.current.value = props.page.toString()
			setPage(props.page)
		}
	}
	useEffect(() => {
		setPage(props.page)
	}, [props.page])
	return (
		<ul className={modules.pagination}>
			<li className="pagination-total-text">共 {props.total} 条</li>
			<li className="pagination-prev">
				<Button type="text" icon={<LeftOutlined />} disabled={props.page === 1} onClick={onPrevClick} />
			</li>
			<li className="pagination-item">
				<span>前往</span>
				<div className="pagination-page">
					<input
						ref={pageRef}
						className="page-value"
						value={page}
						onInput={onInput}
						onKeyDown={onKeyDown}
						onBlur={onPageBlur}
					/>
					<span className="page-whole">/{pop}页</span>
				</div>
			</li>
			<li className="pagination-next">
				<Button type="text" icon={<RightOutlined />} disabled={props.page === pop} onClick={onNextClick} />
			</li>
			<li className="pagination-options">
				<Select
					value={props.size}
					options={[
						{ label: '10条/页', value: 10 },
						{ label: '20条/页', value: 20 },
						{ label: '50条/页', value: 50 },
						{ label: '100条/页', value: 100 }
					]}
					onChange={e => props.onChange(1, e)}
				/>
			</li>
		</ul>
	)
}

const Index: React.FC = () => {
	const formRef = useRef<FormInstance>(null)
	const createBtnRef = useRef<HTMLButtonElement>(null)
	const navigate = useNavigate()
	const { state: HistoryState } = useLocation() as Locations
	const [state, setState] = useSetState({
		loading: false,
		dataSource: [],
		pagination: { page: 1, size: 10, ...HistoryState?.pagination },
		total: 0
	})
	const [historicalVersion, setHistoricalVersion] = useSetState({
		open: false,
		linkId: 0,
		loading: false,
		dataSource: [],
		total: 0,
		page: 1,
		size: 10
	})

	const searchBtnPage = () => {
		const onReset = () => {
			const pagination = { page: 1, size: 10 }
			formRef.current?.resetFields()
			ReactBUs.$emit('update-sub-menu', { formData: null, pagination })
			setState({ pagination })
			getTableDataSource(pagination)
		}

		const onSearch = () => {
			formRef.current
				?.validateFields()
				.then(formData => {
					const pagination = { page: 1, size: 10 }
					const historyState = { formData, pagination }
					ReactBUs.$emit('update-sub-menu', historyState)
					setState({ pagination })
					getTableDataSource({ ...formData, ...pagination })
				})
				.catch(() => {})
		}

		return (
			<div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" loading={state.loading} onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}

	const onVersionPageSizeChange = (page: number, size: number) => {
		const { linkId } = historicalVersion
		const params = { page, size, linkId }
		setHistoricalVersion(params)
		getVersionDataSource(params)
	}

	// 查询版本信息列表数据
	const getVersionDataSource = (obj?: object) => {
		const params = {
			page: 1,
			size: 10,
			...obj
		}
		setHistoricalVersion({ loading: true })
		getVersion(params)
			.then(({ data }) => {
				const dataSource = data.records.map((obj: { key: number }, i: number) => {
					obj.key = i
					return obj
				})
				setHistoricalVersion({ dataSource, total: data.total })
			})
			.finally(() => {
				setHistoricalVersion({ loading: false })
			})
	}

	const onOpenHistoricalVersion = (linkId: number) => {
		setHistoricalVersion({ open: true, linkId })
		getVersionDataSource({ linkId })
	}

	// 获取列表数据
	const getTableDataSource = (obj?: object) => {
		const params = { page: 1, size: 10, ...obj }
		ReactBUs.$emit('update-sub-menu', { ...HistoryState, params })
		setState({ loading: true })
		getPageSize(params)
			.then(({ data }) => {
				const dataSource = data.records.map((obj: { key: number }, i: number) => {
					obj.key = i
					return obj
				})
				setState({
					dataSource,
					total: data.total
				})
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	const onTablePaginationChange = (page: number, size: number) => {
		const pagination = { page: size === state.pagination.size ? page : 1, size }
		ReactBUs.$emit('update-sub-menu', { ...HistoryState, pagination })
		setState({ pagination })
		getTableDataSource({ ...HistoryState?.params, ...pagination })
	}

	useEffect(() => {
		const { formData, params } = HistoryState || {}
		formRef.current?.setValues(formData)
		getTableDataSource(params)
	}, [])

	return (
		<div className={modules.link_config}>
			<FormRender ref={formRef} schema={schema} widgets={{ searchBtnPage }} />
			<AuthWrapper permissionId="/system/link-config/create">
				<Button
					ref={createBtnRef}
					type="primary"
					disabled={state.loading}
					icon={<PlusOutlined />}
					style={{ marginBottom: 16 }}
					onClick={() => navigate('/system/link-config/create', { state: { type: 'create' } })}
				>
					新增
				</Button>
			</AuthWrapper>
			<Table
				className={`is-create-btn-${createBtnRef.current ? 'show' : 'hide'}`}
				columns={columns(onOpenHistoricalVersion)}
				loading={state.loading}
				dataSource={state.dataSource}
				pagination={{
					current: state.pagination.page,
					pageSize: state.pagination.size,
					total: state.total,
					showSizeChanger: true,
					showTotal: total => `共 ${total} 条`,
					onChange: onTablePaginationChange
				}}
			/>
			<Drawer
				title="历史版本"
				open={historicalVersion.open}
				footer={false}
				onClose={() => setHistoricalVersion({ open: false })}
			>
				<Table
					className={modules.drawer_table}
					columns={versionColumns}
					loading={historicalVersion.loading}
					dataSource={historicalVersion.dataSource}
					pagination={false}
				/>
				<Pagination
					page={historicalVersion.page}
					size={historicalVersion.size}
					total={historicalVersion.total}
					onChange={onVersionPageSizeChange}
				/>
			</Drawer>
		</div>
	)
}

export default Index
