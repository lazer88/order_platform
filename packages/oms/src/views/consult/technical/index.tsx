import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import TableRender, { TableRefProps } from '@/components/table-render'
import { properties, tabColumns, Columns, CONSULT_TECHNICAL_PERMISSION, defaultTime, State, EXPORT_TYPE_MAP, EXPORT_TYPE } from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { DrawerProps } from '@/components/drawer'
import { TShowType } from '../consult-order/futures'
import { useNavigate } from 'react-router-dom'
import { Button, Cascader, Dropdown, Form, message, Tooltip } from '@shared/deps/antd'
import { getCategoryTree } from '@/api/commodity'
import { consultTechnologyPage, receiveOrder } from '@/api/consult/technical'
import ProductSelection from './product-selection'
import Detail from './other-technology/detail'
import Approval from './other-technology/approval'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import { dict } from '@shared/src/views/consult-technology/product-selection/config'
import { getBtnJurisdiction, ReactBus } from '@/utils'
import { pagination } from '@/const'
import AuthWrapper from '@/components/auth-wrapper'
import productRange from './components/product-range'
import dayjs from '@shared/deps/dayjs'
import { getInvoiceExport } from '@/api/finance/invoicing'
import { useCountDown } from '@/hooks'
import _ from '@shared/deps/lodash'
import { CloudDownloadOutlined } from '@ant-design/icons'

export interface MyDrawerProps extends DrawerProps {
	type: number
	state: TShowType //see 是查看，receive 是接单， approve 是审批
	loading?: boolean
	statusActionList?: string[]
}

const Index: React.FC = () => {
	const navigate: any = useNavigate()
	const form = useRef<TableRefProps>(null)
	// const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	// const [selectedRows, setSelectedRows] = useState<Columns[]>([])
	// const onSelect = (record: Columns, selected: boolean) => {
	// 	if (selected === true) {
	// 		setSelectedRowKeys([...selectedRowKeys, record?.id])
	// 		setSelectedRows([...selectedRows, record])
	// 	} else {
	// 		setSelectedRowKeys(selectedRowKeys.filter(item => item !== record.id))
	// 		setSelectedRows(selectedRows.filter(item => item.id !== record.id))
	// 	}
	// }
	// const onSelectAll = (selected: boolean, selectedRows: Columns[], changeRows: Columns[]) => {
	// 	if (selected === true) {
	// 		let newSelectedRowKeys: React.Key[] = changeRows.map(item => item.id)
	// 		setSelectedRowKeys(Array.from(new Set([...selectedRowKeys, ...newSelectedRowKeys])))
	// 		setSelectedRows(Array.from(new Set([...selectedRows, ...changeRows])))
	// 	} else {
	// 		let newSelectedRowKeys: React.Key[] = changeRows.map(item => item.id)
	// 		// setSelectedRowKeys([])
	// 		setSelectedRowKeys(selectedRowKeys.filter(item => !newSelectedRowKeys.includes(item)))
	// 		setSelectedRows(selectedRows.filter(item => !changeRows.includes(item)))
	// 	}
	// }
	// const rowSelection = {
	// 	selectedRowKeys,
	// 	onSelect,
	// 	onSelectAll
	// }
	const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
	const [projectOpen, setProjectOpen] = useSetState<{
		open: boolean
		detailId: Columns | null
		type: 'check' | 'approve' | 'receive'
	}>({
		open: false,
		detailId: null,
		type: 'check'
	})
	const [otherDrawer, setOtherDrawer] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1200
	})
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})

	const onExport = useMemoizedFn((exportType: 1 | 2, invoiceApplicationIds?: React.Key[]) => {
		return new Promise<void>((resolve, reject) => {
			if (state.total) {
				const formData = form.current?.getParams()
				const { createTime, ...values } = formData ?? {}
				const [timeStart, timeEnd] = createTime ?? []
				const params = _.assign(values, {
					exportType,
					invoiceApplicationIds,
					createdTimeFrom: timeStart ? new Date(timeStart)?.getTime() : null,
					createdTimeTo: timeEnd ? new Date(timeEnd)?.getTime() : null,
					categoryIdList: values?.categoryIdList?.flat()
				})
				getInvoiceExport(params).then(res => {
					try {
						const { data, headers } = res
						const blob = new Blob([data])
						const url = window.URL.createObjectURL(blob)
						const a = document.createElement('a')

						a.href = url
						a.download = `技术咨询单-导出-${EXPORT_TYPE_MAP[exportType]}-${dayjs(headers?.date ?? '').format(
							'YYYY-MM-DD-HHmm'
						)}.xlsx`
						document.body.appendChild(a)
						a.click()
						a.remove()
						resolve()
					} catch (err) {
						message.error(`导出发生错误、请联系管理员`)
						reject()
					}
				}).catch(() => reject())
			} else {
				message.error('暂无可导出数据')
				reject()
			}
		})
	})

	const { timeRemain, loading, disabled, onStart } = useCountDown({ onRequest: onExport })

	// const productRange = (props: {
	// 	id: number | string
	// 	value: any
	// 	disabled: boolean
	// 	onChange: (e: SingleValueType[]) => void
	// 	className: string
	// 	placeholder: string
	// }) => {
	// 	// console.log(props)
	// 	const { id, value, disabled, onChange, className, placeholder } = props
	// 	// console.log(value)

	// 	const [popValue, setPopValue] = useState<any>(null)
	// 	const getPopValue = (changeValue: SingleValueType[]) => {
	// 		let endList = []
	// 		for (let i in changeValue) {
	// 			let labels: string[] = []
	// 			const traverse = (nodes?: cationList[]) => {
	// 				console.log(nodes)
	// 				nodes?.forEach((node: cationList) => {
	// 					if (changeValue[i].includes(node.key)) {
	// 						console.log(node.name)

	// 						labels.push(node.name)
	// 					}
	// 					if (node.children) {
	// 						traverse(node.children)
	// 					}
	// 				})
	// 			}
	// 			traverse(cateOptions)
	// 			endList.push(labels.join('/'))
	// 		}
	// 		endList.length > 0
	// 			? setPopValue(
	// 					endList.map((item, index) => {
	// 						return <div key={index}>{item}</div>
	// 					})
	// 			  )
	// 			: setPopValue(null)
	// 	}
	// 	useEffect(() => {
	// 		getPopValue(value)
	// 	}, [value])
	// 	return (
	// 		<Form.Item name={id} style={{ width: 200, marginBottom: 0 }}>
	// 			<Tooltip
	// 				color="#fff"
	// 				title={popValue && <div style={{ color: '#333' }}>{popValue}</div>}
	// 				styles={{ root: {
    //                     maxWidth: 'none', // 移除最大宽度限制，让宽度根据内容自适应
    //                     wordBreak: 'break-all', // 允许在任意字符间断开
    //                     whiteSpace: 'normal' // 允许文本自动换行
    //                 } }}
	// 				// trigger={['click']}
	// 			>
	// 				{/* <Popover content={popValue} title=""> */}
	// 				<Cascader
	// 					placeholder={placeholder}
	// 					displayRender={(label, selectedOptions) => {
	// 						let resultList: string[] = []
	// 						for (let i in label) {
	// 							if (i === '0' || i === String(label.length - 1)) {
	// 								resultList.push(label[i])
	// 							} else {
	// 								resultList.push('...')
	// 							}
	// 						}
	// 						return resultList.join('/')
	// 					}}
	// 					options={cateOptions}
	// 					fieldNames={{
	// 						label: 'name',
	// 						value: 'key',
	// 						children: 'children'
	// 					}}
	// 					value={value}
	// 					showCheckedStrategy="SHOW_CHILD"
	// 					allowClear
	// 					multiple
	// 					maxTagCount="responsive"
	// 					onChange={e => {
	// 						getPopValue(e)
	// 						onChange(e)
	// 					}}
	// 				></Cascader>
	// 				{/* </Popover> */}
	// 			</Tooltip>
	// 		</Form.Item>
	// 	)
	// }
	const see = (e: Columns) => {
		if (e.consultType == 1) {
			setProjectOpen({
				open: true,
				detailId: e,
				type: 'check'
			})
		} else {
			setOtherDrawer({
				open: true,
				type: 1,
				state: {
					id: e?.id,
					processInstanceId: (e?.todoTasks && e?.todoTasks[0]?.processInstanceId) || e?.processInstanceId,
					showType: 'see',
					consultType: e?.consultType,
					status: e?.status
				},
				statusActionList: e?.statusActionList,
				footer: void 0
			})
		}
	}

	const approval = (e: Columns) => {
		navigate('/admin/consult/technical', {
			state: { id: e?.id, processInstanceId: e?.todoTasks && e?.todoTasks[0]?.processInstanceId }
		})
		if (e.consultType == 1) {
			setProjectOpen({
				open: true,
				detailId: e,
				type: 'approve'
			})
		} else {
			setOtherDrawer({
				open: true,
				type: 2,
				state: {
					id: e?.id,
					processInstanceId: e?.processInstanceId ? e?.processInstanceId : (e?.todoTasks && e?.todoTasks[0]?.processInstanceId),
					showType: 'approve',
					consultType: e?.consultType
					// status: e?.status
				},
				statusActionList: e?.statusActionList,
				footer: void 0
			})
		}
	}
	const takeOrder = (e: Columns) => {
		if (e.consultType == 1) {
			setProjectOpen({
				open: true,
				detailId: e,
				type: 'receive'
			})
		} else {
			setOtherDrawer({
				open: true,
				type: 1,
				state: {
					id: e?.id,
					processInstanceId: e?.todoTasks && e?.todoTasks[0]?.processInstanceId,
					showType: 'receive',
					consultType: e?.consultType,
					status: e?.status
				},
				statusActionList: e?.statusActionList,
				footer: void 0
			})
		}
	}
	const handleMap = useMemo(() => {
		return {
			查看: {
				key: 'check',
				permissionId: CONSULT_TECHNICAL_PERMISSION.CHECK,
				fn: (e: Columns) => see(e)
			},
			审批: {
				key: 'approval',
				permissionId: CONSULT_TECHNICAL_PERMISSION.APPROVAL,
				fn: (e: Columns) => approval(e)
			},
			接单: {
				key: 'receive',
				permissionId: CONSULT_TECHNICAL_PERMISSION.RECEIVE,
				fn: (e: Columns) => takeOrder(e)
			}
		}
	}, [])
	// 重置
	const onReset = () => {
		form?.current?.tableInit()
	}
	const onRequest = (values: Partial<{ createTime: string[]; categoryIdList: any }>) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			const { createTime, ...rest } = values
			const [timeStart, timeEnd] = createTime ?? []
			const params = {
				...rest,
				createdTimeFrom: timeStart ? new Date(timeStart)?.getTime() : null,
				createdTimeTo: timeEnd ? new Date(timeEnd)?.getTime() : null,
				categoryIdList: rest?.categoryIdList?.flat()
			}
			setState({ loading: true })
			consultTechnologyPage(params)
				.then(({ data }) => {
					setState({ total: data.total })
					resolve(data)
				})
				.catch(reject)
				.finally(() => {
					setState({ loading: false })
				})
		})
	}

	// 新增
	const addValue = async () => {
		try {
			// 增加可以接单判断
			let takeArr = state?.selectedRows?.filter(v => v.status === 124)
			let res: any = await receiveOrder({ technologyIdList: takeArr?.map(v => v.id) })
			// console.log(res.data.failConsultList)
			if (res.data.failConsultList && res.data.failConsultList?.length) {
				setResultModalConfig({
					title: '接单失败',
					open: true,
					closeButtonProps: { show: false },
					contTxt: {
						title: '接单失败',
						txt: '以下咨询单接单失败',
						warn: '操作失败，请检查！',
						columns: [
							{
								title: '咨询单号',
								dataIndex: 'consultCode'
							},
							{
								title: '错误原因',
								dataIndex: 'failReason'
							}
						],
						list: res.data.failConsultList
					}
				})
			} else {
				message.success('接单成功!')
				setState({ selectedRowKeys: [], selectedRows: [] })
				// setSelectedRowKeys([])
				// setSelectedRows([])
				onReset()
				setProjectOpen({ open: false })
			}
		} catch (error) {
			console.log(error)
		}
	}

	const isHasSelect = useMemo(() => {
		const isHasSelect = state?.selectedRows && state?.selectedRows?.findIndex(v => v?.status === 124 && v?.statusActionList?.includes('接单')) > -1
		return isHasSelect
	}, [state?.selectedRows, state?.selectedRows])

	const EXPORT_CONTENT = useMemo(() => {
		return (
			<Dropdown
				disabled={disabled}
				menu={{
					items: [
						{
							label: EXPORT_TYPE_MAP[EXPORT_TYPE.PART],
							disabled: (state.selectedRowKeys?.length ?? 0) === 0,
							onClick: () => onStart(EXPORT_TYPE.PART, state.selectedRowKeys),
							key: 1
						},
						{ label: EXPORT_TYPE_MAP[EXPORT_TYPE.ALL], onClick: () => onStart(EXPORT_TYPE.ALL), key: 2 }
					]
				}}
			>
				<Button type="primary" icon={<CloudDownloadOutlined />} loading={loading || state.loading}>
					导出
					{timeRemain}
				</Button>
			</Dropdown>
		)
	}, [state.selectedRowKeys, timeRemain, loading, disabled, state.loading])

	const actions = useMemo(() => {
		return [
			{
				type: 'html',
				children: (
					<AuthWrapper permissionId={handleMap['接单']?.permissionId}>
						{isHasSelect ? (
							<div className="btn-page">
								<Button type="primary" className="add-btn" onClick={() => addValue()}>
									接单
								</Button>
							</div>
						) : (
							<></>
						)}
					</AuthWrapper>
				)
			},
			{
				type: 'html',
				src: `${location.pathname.replaceAll('/admin', '')}/export`,
				children: EXPORT_CONTENT
			}
		]
	}, [EXPORT_CONTENT, isHasSelect])

	const onRowSelect = useMemoizedFn((selectedRowKeys: React.Key[], selectedRows: Columns[] ) => {
		setState({ selectedRowKeys, selectedRows })
	})

	return (
		<>
			<TableRender
				ref={form}
				query={{ properties, widgets: { productRange } }}
				columns={tabColumns({ handleMap })}
				scroll={{ x: 2950 }}
				onRequest={onRequest}
				// rowSelection={rowSelection}
				// actions={getBtnJurisdiction(handleMap['接单']?.permissionId) && isHasSelect ? actions : undefined}
				actions={actions}
				rowSelection={{ type: 'checkbox', selectedRowKeys: state.selectedRowKeys, onChange: onRowSelect }}
				onQueryChange={() => {
					setState({ selectedRowKeys: [], selectedRows: [] })
				}}
			/>
			{projectOpen?.open ? (
				<ProductSelection
					projectOpen={projectOpen}
					setProjectOpen={setProjectOpen}
					onReset={onReset}
					dict={dict}
				></ProductSelection>
			) : (
				<></>
			)}

			{/* 其他技术 */}
			{otherDrawer.type == 1 && otherDrawer.open ? (
				<Detail
					otherDrawer={otherDrawer}
					setOtherDrawer={setOtherDrawer}
					state={{ ...otherDrawer?.state }}
					getPageList={onReset}
				></Detail>
			) : (
				<></>
			)}
			{otherDrawer.type == 2 && otherDrawer.open ? (
				<Approval
					otherDrawer={otherDrawer}
					setOtherDrawer={setOtherDrawer}
					state={{ ...otherDrawer?.state }}
					getPageList={onReset}
				></Approval>
			) : (
				<></>
			)}
			<ResultModal
				{...resultModalConfig}
				onOk={() => {
					setResultModalConfig({ open: false })
					onReset()
				}}
			></ResultModal>
		</>
	)
}

export default Index
