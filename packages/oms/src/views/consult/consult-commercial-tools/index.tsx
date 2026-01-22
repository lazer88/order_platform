import TableRender, { TableRefProps } from "@/components/table-render"
import { Button, Cascader, Dropdown, Form, message, Tooltip } from '@shared/deps/antd'
import { useMemo, useRef } from "@shared/deps/react"
import { Columns, CONSULT_COMMERCIAL_TOOLS_PERMISSION, dict, EXPORT_TYPE, EXPORT_TYPE_MAP, properties, State, tabColumns } from "./config"
import productRange from "../technical/components/product-range"
import { useMemoizedFn, useSetState } from "@shared/deps/ahooks"
import { changeSendTime } from "../technical/config"
import AuthWrapper from "@/components/auth-wrapper"
import { useCountDown } from "@/hooks"
import dayjs from "@shared/deps/dayjs"
import ResultModal, { ModuleProps } from "@/views/auth-management/common-components/result-modal"
import ProductSelection from './see'
import { consultCommercialTooldetailForInStock, consultCommercialToolPage, consultCommercialToolReceive } from "@/api/consult/commercial-tool"
import InputGoodsDrawers from "./compoents/input-goods-drawer"
import useCategoryOptions from "../consult-order/futures/hooks"

const Index: React.FC = () => {
    const form = useRef<TableRefProps>(null)
	const [cateOptions] = useCategoryOptions()
	// 手工录入商品弹窗
	const [inputDrawerOpen, setInputDrawerOpen] = useSetState<{ open: boolean; list: any[], consultId?: number | string, itemId?: number | string }>({
		open: false,
		list: []
	})
	const [state, setState] = useSetState<Partial<State>>({
		loading: false,
		total: 0
	})
	const [projectOpen, setProjectOpen] = useSetState<{
		open: boolean
		detailId: Columns | null
		type: 'check' | 'approve' | 'receive'
	}>({
		open: false,
		detailId: null,
		type: 'check'
	})

	const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})

	const handleMethod = (e: Columns, type: 'check' | 'approve' | 'receive') => {
		setProjectOpen({
			open: true,
			detailId: e,
			type
		})
	}

	// 手工录入商品
	const inputProduct = useMemoizedFn(async (e: Columns) => {
		let res = await consultCommercialTooldetailForInStock(e.id)
		const list = res?.data?.map((item: { consultationCode?: string, unit?: number | string, consultCommercialToolId?: string | number, model?: string }) => {
			return {
				...item,
				consultationCode: e.code,
				unit: item.unit && dict?.consult_commodity_unit?.[item.unit],
				consultId: item.consultCommercialToolId,
				commodityModel: item.model,
				categoryType: 1
			}
		})
		setInputDrawerOpen({
			open: true,
			list: list,
			consultId: e?.id,
			itemId: e?.itemId
		})
	})

    const handleMap = useMemo(() => {
		return {
			查看: {
				key: 'check',
				permissionId: CONSULT_COMMERCIAL_TOOLS_PERMISSION.CHECK,
				fn: (e: Columns) => handleMethod(e, 'check')
			},
			审批: {
				key: 'approval',
				permissionId: CONSULT_COMMERCIAL_TOOLS_PERMISSION.APPROVAL,
				fn: (e: Columns) => handleMethod(e, 'approve')
			},
			接单: {
				key: 'receive',
				permissionId: CONSULT_COMMERCIAL_TOOLS_PERMISSION.RECEIVE,
				fn: (e: Columns) => handleMethod(e, 'receive')
			},
			录入商品: {
				key: 'input',
				permissionId: CONSULT_COMMERCIAL_TOOLS_PERMISSION.INPUT,
				fn: (e: Columns) => inputProduct(e)
			}
		}
	}, [])
	// 重置
	const onReset = () => {
		form?.current?.tableInit()
	}

	const onRequest = (values: Partial<{ applyTime: string[]; updateTime: string[]; createTime: string[]; categoryIdList: any }>) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			const { applyTime, updateTime, createTime, ...rest } = values
			const [timeStart, timeEnd] = createTime ?? []
			const [updateTimeStart, updateTimeEnd] = updateTime ?? []
			const [applyTimeStart, applyTimeEnd] = applyTime ?? []
			const params = {
				...rest,
				createdTimeFrom: changeSendTime(timeStart),
				createdTimeTo: changeSendTime(timeEnd),
				updatedTimeFrom: changeSendTime(updateTimeStart),
				updatedTimeTo: changeSendTime(updateTimeEnd),
				applicationTimeFrom: changeSendTime(applyTimeStart),
				applicationTimeTo: changeSendTime(applyTimeEnd),
				categoryIdList: rest?.categoryIdList?.flat()
			}
			setState({ loading: true })
			consultCommercialToolPage(params)
				.then(({ data }) => {
					setState({ total: data.total })
					resolve(data)
				})
				.catch(reject)
				.finally(() => {
					setState({ loading: false })
				})

// 			resolve({ total: 1, records: [{
//     "id": 353,
//     "consultType": 1,
//     "code": "总部20251210001JS",
//     "status": 124,
//     "applicationTime": 1765329604000,
//     "opptyId": 283,
//     "opptyCode": "op2406187700005",
//     "estimatedAmount": 110000,
//     "opptyName": "test61802",
//     "opptyProjectId": 5683,
//     "projectCode": "xm2408202800001",
//     "projectName": "test2",
//     "projectStatus": 4,
//     "projectProgress": 11,
//     "participationMode": 4,
//     "rootOrgId": 1,
//     "rootOrgName": "格力",
//     "createdTime": 1765260177000,
//     "updatedTime": 1765329612000,
//     "createdBy": 7,
//     "createdByName": "李四",
//     "itemId": null,
//     "itemCode": "总部20251210001JS-001",
//     "categoryId": 568,
//     "categoryName": "CCE系列磁悬浮变频离心式冷水机组",
//     "categoryNameList": null,
//     "model": null,
//     "modelList": null,
//     "productType": null,
//     "todoTasks": null,
//     "statusActionList": [
//         "查看"
//     ],
//     "processInstanceId": null,
//     "innerProcessInstanceId": null,
//     "processInstanceIdList": null,
//     "receivingOrgIdList": null,
//     "receivingOrgNameList": null
// },{
//     "id": 286,
//     "consultType": 1,
//     "code": "总部20250918003",
//     "status": 165,
//     "applicationTime": 1758193165000,
//     "opptyId": 283,
//     "opptyCode": "op2406187700005",
//     "estimatedAmount": 110000,
//     "opptyName": "test61802",
//     "opptyProjectId": 5683,
//     "projectCode": "xm2408202800001",
//     "projectName": "test2",
//     "projectStatus": 4,
//     "projectProgress": 11,
//     "participationMode": 4,
//     "rootOrgId": 1,
//     "rootOrgName": "格力",
//     "createdTime": 1758193165000,
//     "updatedTime": 1758193458000,
//     "createdBy": 7,
//     "createdByName": "李四",
//     "itemId": null,
//     "itemCode": "20250918003",
//     "categoryId": 418,
//     "categoryName": "GMV多联壁挂整机",
//     "categoryNameList": null,
//     "model": null,
//     "modelList": null,
//     "productType": null,
//     "todoTasks": [
//         {
//             "taskId": "510b2e66-947f-11f0-b3cb-ae9f752d1148",
//             "taskName": "商经部技术主管审批",
//             "assignee": 2,
//             "assigneeName": "系统管理员"
//         }
//     ],
//     "statusActionList": [
//         "查看",
//         "审批"
//     ],
//     "processInstanceId": "96fda219-947e-11f0-b3cb-ae9f752d1148",
//     "innerProcessInstanceId": null,
//     "processInstanceIdList": null,
//     "receivingOrgIdList": null,
//     "receivingOrgNameList": null
// }]})
		})
	}

	const onExport = useMemoizedFn((exportType: 1 | 2, ids?: React.Key[]) => {
		return new Promise<void>((resolve, reject) => {
			if (state.total) {
				if(exportType === 1 && (ids?.length ?? 0) === 0) {
					message.error('请选择需要导出的咨询单！')
					reject()
					return false
				}
				const formData = form.current?.getParams()
				const { applyTime, updateTime, createTime, ...values } = formData ?? {}
				const [timeStart, timeEnd] = createTime ?? []
				const [updateTimeStart, updateTimeEnd] = updateTime ?? []
				const [applyTimeStart, applyTimeEnd] = applyTime ?? []
				const params =  {
					...values,
					createdTimeFrom: changeSendTime(timeStart),
					createdTimeTo: changeSendTime(timeEnd),
					updatedTimeFrom: changeSendTime(updateTimeStart),
					updatedTimeTo: changeSendTime(updateTimeEnd),
					applicationTimeFrom: changeSendTime(applyTimeStart),
					applicationTimeTo: changeSendTime(applyTimeEnd),
					categoryIdList: values?.categoryIdList?.flat()
				}
				const param = {
						exportType,
						...(exportType === 1
								? {
										ids
								}
						: {
								pageQuery: params
						})
				}
				console.log(param, 'paramparam');
				
				// getTechnologyExport(param).then(res => {
				// 	try {
				// 		const { data, headers } = res
				// 		const blob = new Blob([data])
				// 		const url = window.URL.createObjectURL(blob)
				// 		const a = document.createElement('a')

				// 		a.href = url
				// 		a.download = `技术咨询单-导出-${EXPORT_TYPE_MAP[exportType]}-${dayjs(headers?.date ?? '').format(
				// 			'YYYY-MM-DD-HHmm'
				// 		)}.xlsx`
				// 		document.body.appendChild(a)
				// 		a.click()
				// 		a.remove()
				// 		resolve()
				// 	} catch (err) {
				// 		message.error(`导出发生错误、请联系管理员`)
				// 		reject()
				// 	}
				// }).catch(() => reject())
			} else {
				message.error('暂无可导出数据')
				reject()
			}
		})
	})

	const { timeRemain, loading, disabled, onStart } = useCountDown({ onRequest: onExport })

	// 新增
	const addValue = async () => {
		try {
			// 增加可以接单判断
			let takeArr = state?.selectedRows?.filter(v => v.status === 124)
			if (takeArr && takeArr?.length > 20) {
				message.warning('批量接单每次操作不能超过20条')
				return
			}
			let res: any = await consultCommercialToolReceive({ idList: takeArr?.map(v => v.id) })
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
							// disabled: (state.selectedRowKeys?.length ?? 0) === 0,
							onClick: () => onStart(EXPORT_TYPE.PART, state.selectedRowKeys),
							key: 1
						},
						{ label: EXPORT_TYPE_MAP[EXPORT_TYPE.ALL], onClick: () => onStart(EXPORT_TYPE.ALL), key: 2 }
					]
				}}
			>
				<Button type="primary" loading={loading || state.loading}>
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
			// {
			// 	type: 'html',
			// 	src: `${location.pathname.replaceAll('/admin', '')}/export`,
			// 	children: EXPORT_CONTENT
			// }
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
				scroll={{ x: 3350 }}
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
			<ResultModal
				{...resultModalConfig}
				onOk={() => {
					setResultModalConfig({ open: false })
					onReset()
				}}
			></ResultModal>
			<InputGoodsDrawers
                type='futures'
				cateOptions={cateOptions}
				open={inputDrawerOpen.open}
				list={inputDrawerOpen.list}
				itemId={inputDrawerOpen?.itemId}
				consultId={inputDrawerOpen?.consultId}
				onClose={() => setInputDrawerOpen({ open: false })}
			/>
        </>
    )
}

export default Index