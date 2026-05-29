import React, { useContext, useMemo, useRef } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Divider, Dropdown, Space } from '@shared/deps/antd'
import { EllipsisOutlined } from '@ant-design/icons'
import { getApplicationPage } from '@/api/send-out-goods/redelivery-application'
import { schema, columns, pagination, CREATE_BTN_MAP, TableContext } from './config'
import { State, type HistoryState, type Locations, type Pagination, type ProgressOptions } from './interface'
import { getProgressKeyOfConfigList } from '@/api/approval'
import { MainContext } from '@/components/layouts'
import { MenuClickEventHandler } from 'rc-menu/lib/interface'
import FoldDocument, { FoldRef } from '@/components/fold-document'
import TableConfig from '@/components/table-config'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import ReactBus from '@/utils/react-bus'
import style from './style.module.scss'
import Template from '@/components/template'
import type { Reference } from 'rc-table'
const Index: React.FC = () => {
	const foldRef = useRef<FoldRef>(null)
	const form = useRef<FormInstance>(null)
	const tableRef = useRef<Reference>(null)
	const navigate = useNavigate()
	const { scrollSize } = useContext(MainContext)
	const { pathname, state: HistoryState } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({
		foldSize: { width: 0, height: 0 },
		loading: true,
		data: [],
		total: 0,
		pagination: HistoryState?.pagination ?? pagination
	})

	const contentStyle = useMemo(() => {
		return {
			'--fold-height': `${state.foldSize?.height ?? 0}px`
		} as React.CSSProperties
	}, [state.foldSize])

	const watch = {
		'#': (formData: object) => {
			ReactBus.$emit('update-sub-menu', {
				...HistoryState,
				formData
			})
		}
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
			<div style={{ flex: 'auto', display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}

	const getParams = (info: Partial<{ formData: HistoryState['formData']; pagination: Pagination }>) => {
		const { formData, pagination } = info ?? {}
		const { createTime, ..._formData } = formData ?? {}
		const [timeStart, timeEnd] = createTime ?? []
		const params = {
			..._formData,
			...pagination,
			createTimeStart: timeStart ? new Date(timeStart) : null,
			createTimeEnd: timeEnd ? new Date(timeEnd) : null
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
		getApplicationPage(params ?? pagination)
			.then(({ data: { records, total } }) => {
				setState({ data: records, total })
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	const onPaginationChange = (page: number, size: number) => {
		const { formData } = HistoryState ?? {}
		const pagination = { page: size === state.pagination?.size ? page : 1, size }
		const params = getParams({ formData, pagination })
		getDataSource({ params, data: { pagination } })
	}

	const onScrollHandler = useMemoizedFn((e: React.UIEvent<HTMLDivElement>) => {
		const { view, setFold } = foldRef.current ?? {}
		const { clientHeight: foldHeight = 0 } = view ?? {}
		const { scrollTop = 0, clientHeight = 0, scrollHeight = 0 } = (e.target as HTMLElement) ?? {}
		if (scrollTop === 0 && clientHeight + scrollTop < scrollHeight) {
			setFold?.(false)
		} else if (scrollTop > 130 && scrollHeight - clientHeight > foldHeight) {
			setFold?.(true)
		}
	})

	const onCreateBtnClick: MenuClickEventHandler = ({ key }) => {
		navigate(toPath('/send-out-goods/redelivery-application/create'), {
			state: { targetPath: pathname, deliveryType: key }
		})
	}

	const init = () => {
		const processKey = 'order_delivery_info_domestic_ship_update'
		getProgressKeyOfConfigList<Partial<ProgressOptions>[] | null>(processKey).then(({ data }) => {
			const options = data?.map(({ progressName }) => progressName)
			const { formData, params } = HistoryState ?? {}
			form.current?.setSchemaByPath('progressName', {
				enum: options,
				enumNames: options,
				disabled: !options?.length
			})
			form.current?.setValues(formData)
			getDataSource({ params })
		})
	}

	return (
		<div data-content-scroll-hide-y className={style.redelivery_application} style={contentStyle}>
			<TableContext.Provider value={{ onUpdate: init }}>
				<FoldDocument
					ref={foldRef}
					onChange={fold => {
						tableRef.current?.scrollTo({ top: fold ? 5 : 0 })
					}}
					onResize={foldSize => {
						setState({ foldSize })
					}}
				>
					<FormRender
						ref={form}
						className={style.search_form}
						disabled={state.loading}
						schema={schema}
						widgets={{ searchBtnPage }}
						watch={watch}
						onMount={init}
					/>
					<Divider style={{ margin: '0 0 16px' }} />
					<Space className={style.actions}>
						<Template type="btn" src={`${location.pathname}/create`}>
							<Dropdown trigger={['hover']} menu={{ items: CREATE_BTN_MAP, onClick: onCreateBtnClick }}>
								<Space.Compact>
									<Button type="primary">新建改发申请</Button>
									<Button type="primary" icon={<EllipsisOutlined />} />
								</Space.Compact>
							</Dropdown>
						</Template>
					</Space>
				</FoldDocument>
				<TableConfig
					ref={tableRef}
					rowKey="id"
					loading={state.loading}
					columns={columns}
					dataSource={state.data}
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						current: state.pagination?.page,
						pageSize: state.pagination?.size,
						total: state.total,
						showTotal: (total: number) => `共 ${total} 条`,
						onChange: onPaginationChange
					}}
					scroll={{
						x: 3000,
						y: (scrollSize?.height ?? 0) - (state.foldSize?.height ?? 0) - 137 + 48,
                    }}
                    onScroll={onScrollHandler}
				/>
			</TableContext.Provider>
		</div>
	)
}

export default Index
