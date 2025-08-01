import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import TableRender, { TableRefProps } from '@/components/table-render'
import { properties, tabColumns, Columns, CONSULT_TECHNICAL_PERMISSION, defaultTime } from './config'
import { useSetState } from '@shared/deps/ahooks'
import { DrawerProps } from '@/components/drawer'
import { TShowType } from '../consult-order/futures'
import { useNavigate } from 'react-router-dom'
import { Button, Cascader, Form, message, Tooltip } from '@shared/deps/antd'
import { getCategoryTree } from '@/api/commodity'
import { consultTechnologyPage, receiveOrder } from '@/api/consult/technical'
import ProductSelection from './product-selection'
import Detail from './other-technology/detail'
import Approval from './other-technology/approval'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import { dict } from './product-selection/config'
import { ReactBus } from '@/utils'
import { pagination } from '@/const'
import AuthWrapper from '@/components/auth-wrapper'

type SingleValueType = (string | number)[]

export interface MyDrawerProps extends DrawerProps {
	type: number
	state: TShowType //see 是查看，receive 是接单， approve 是审批
	loading?: boolean
	statusActionList?: string[]
}

type cationList = {
	id: number
	key: number
	level: number
	name: string
	parentId: number
	children: cationList[]
}

const Index: React.FC = () => {
	const navigate: any = useNavigate()
	// 产品系列树
	const [cateOptions, setCateOptions] = useState<undefined | cationList[]>(undefined)
	const form = useRef<TableRefProps>(null)
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<Columns[]>([])
	const onSelect = (record: Columns, selected: boolean) => {
		if (selected === true) {
			setSelectedRowKeys([...selectedRowKeys, record?.id])
			setSelectedRows([...selectedRows, record])
		} else {
			setSelectedRowKeys(selectedRowKeys.filter(item => item !== record.id))
			setSelectedRows(selectedRows.filter(item => item.id !== record.id))
		}
	}
	const onSelectAll = (selected: boolean, selectedRows: Columns[], changeRows: Columns[]) => {
		if (selected === true) {
			let newSelectedRowKeys: React.Key[] = changeRows.map(item => item.id)
			setSelectedRowKeys(Array.from(new Set([...selectedRowKeys, ...newSelectedRowKeys])))
			setSelectedRows(Array.from(new Set([...selectedRows, ...changeRows])))
		} else {
			let newSelectedRowKeys: React.Key[] = changeRows.map(item => item.id)
			// setSelectedRowKeys([])
			setSelectedRowKeys(selectedRowKeys.filter(item => !newSelectedRowKeys.includes(item)))
			setSelectedRows(selectedRows.filter(item => !changeRows.includes(item)))
		}
	}
	const rowSelection = {
		selectedRowKeys,
		onSelect,
		onSelectAll
	}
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
	const productRange = (props: {
		id: number | string
		value: any
		disabled: boolean
		onChange: (e: SingleValueType[]) => void
		className: string
		placeholder: string
	}) => {
		console.log(props)
		const { id, value, disabled, onChange, className, placeholder } = props
		console.log(value)

		const [popValue, setPopValue] = useState<any>(null)
		const getPopValue = (changeValue: SingleValueType[]) => {
			let endList = []
			for (let i in changeValue) {
				let labels: string[] = []
				const traverse = (nodes?: cationList[]) => {
					console.log(nodes)
					nodes?.forEach((node: cationList) => {
						if (changeValue[i].includes(node.key)) {
							console.log(node.name)

							labels.push(node.name)
						}
						if (node.children) {
							traverse(node.children)
						}
					})
				}
				traverse(cateOptions)
				endList.push(labels.join('/'))
			}
			endList.length > 0
				? setPopValue(
						endList.map((item, index) => {
							return <div key={index}>{item}</div>
						})
				  )
				: setPopValue(null)
		}
		useEffect(() => {
			getPopValue(value)
		}, [value])
		return (
			<Form.Item name={id} style={{ width: 200, marginBottom: 0 }}>
				<Tooltip
					color="#fff"
					title={popValue && <div style={{ color: '#333' }}>{popValue}</div>}
					styles={{ root: {
                        maxWidth: 'none', // 移除最大宽度限制，让宽度根据内容自适应
                        wordBreak: 'break-all', // 允许在任意字符间断开
                        whiteSpace: 'normal' // 允许文本自动换行
                    } }}
					// trigger={['click']}
				>
					{/* <Popover content={popValue} title=""> */}
					<Cascader
						placeholder={placeholder}
						displayRender={(label, selectedOptions) => {
							let resultList: string[] = []
							for (let i in label) {
								if (i === '0' || i === String(label.length - 1)) {
									resultList.push(label[i])
								} else {
									resultList.push('...')
								}
							}
							return resultList.join('/')
						}}
						options={cateOptions}
						fieldNames={{
							label: 'name',
							value: 'key',
							children: 'children'
						}}
						value={value}
						showCheckedStrategy="SHOW_CHILD"
						allowClear
						multiple
						maxTagCount="responsive"
						onChange={e => {
							getPopValue(e)
							onChange(e)
						}}
					></Cascader>
					{/* </Popover> */}
				</Tooltip>
			</Form.Item>
		)
	}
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
	useEffect(() => {
		getCateData()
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
			consultTechnologyPage(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	}

	// 新增
	const addValue = async () => {
		try {
			// 增加可以接单判断
			let takeArr = selectedRows?.filter(v => v.status === 124)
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
				// message.success('接单成功!')
				message.success('接单成功!')
				setSelectedRowKeys([])
				setSelectedRows([])
				onReset()
				setProjectOpen({ open: false })
			}
		} catch (error) {
			console.log(error)
		}
	}

	const actions = [
		{
			type: 'html',
			children: (
				<AuthWrapper permissionId={handleMap['接单']?.permissionId}>
					{selectedRows?.findIndex(v => v?.status === 124 && v?.statusActionList?.includes('接单')) > -1 ? (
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
		}
	]

	return (
		<>
			<TableRender
				ref={form}
				query={{ properties, widgets: { productRange } }}
				columns={tabColumns({ handleMap })}
				scroll={{ x: 2950 }}
				onRequest={onRequest}
				rowSelection={rowSelection}
				actions={actions}
				clickQueryRoResetBtn={() => {
					setSelectedRowKeys([])
					setSelectedRows([])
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
