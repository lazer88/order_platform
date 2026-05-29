import TableRender, { TableRefProps } from "@/components/table-render"
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Button, Cascader, Dropdown, Form, message, Tooltip } from '@shared/deps/antd'
import { useEffect, useMemo, useRef } from "@shared/deps/react"
import { Columns, CONSULT_COMMERCIAL_TOOLS_PERMISSION, dict, EXPORT_TYPE, EXPORT_TYPE_MAP, properties, State, tabColumns } from "./config"
import productRange from "../technical/components/product-range"
import { useMemoizedFn, useSetState } from "@shared/deps/ahooks"
import { changeSendTime } from "../technical/config"
import AuthWrapper from "@/components/auth-wrapper"
import { useCountDown, useLocation } from "@/hooks"
import dayjs from "@shared/deps/dayjs"
import ResultModal, { ModuleProps } from "@/views/auth-management/common-components/result-modal"
import ProductSelection from './see'
import { consultCommercialTooldetailForInStock, consultCommercialToolPage, consultCommercialToolReceive, getconsultCommercialToolExport } from "@/api/consult/commercial-tool"
import InputGoodsDrawers from "./compoents/input-goods-drawer"
import useCategoryOptions from "../consult-order/futures/hooks"
import ReactBus from '@/utils/react-bus'

const Index: React.FC = () => {
    const form = useRef<TableRefProps>(null)
	const [cateOptions] = useCategoryOptions()
	const { state: HistoryState } = useLocation() as { state: any }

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
	const inputProduct = useMemoizedFn(async (idList: number[]) => {
		let res = await consultCommercialTooldetailForInStock(idList)
		const list = res?.data?.map((item: { consultationCode?: string, unit?: number | string, consultCommercialToolId?: number, model?: string, itemId: number, code?: string }) => {
			return {
				...item,
				consultationCode: item?.code,
				unit: item.unit && (dict?.consult_commodity_unit?.[item.unit] || item.unit),
				consultId: item?.consultCommercialToolId,
				commodityModel: item.model,
				categoryType: 1,
				itemId: item?.itemId
			}
		})
		setInputDrawerOpen({
			open: true,
			list: list,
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
				fn: (e: Columns) => inputProduct([e?.id])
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
				
				getconsultCommercialToolExport(param).then(res => {
					try {
						const { data, headers } = res
						const blob = new Blob([data])
						const url = window.URL.createObjectURL(blob)
						const a = document.createElement('a')

						a.href = url
						a.download = `商用工具咨询单-导出-${EXPORT_TYPE_MAP[exportType]}-${dayjs(headers?.date ?? '').format(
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

	const showBatchInputBtn = useMemo(() => {
		const showBatchInputBtn = state?.selectedRows && state?.selectedRows?.findIndex(v => v?.status === 90 && v?.statusActionList?.includes('录入商品')) > -1
		return showBatchInputBtn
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

	const inputBatchProduct = useMemoizedFn(() => {
		console.log(state.selectedRowKeys, 'keyyy');
		let takeArr = state?.selectedRows?.filter(v => (v.status === 90 && v?.statusActionList?.includes('录入商品')))
		let endList = takeArr?.map(v => v.id)
		endList && inputProduct(endList)
	})

	const actions = useMemo(() => {
		const list = (isHasSelect || showBatchInputBtn) ? [
			// showBatchInputBtn
			{
				type: 'html',
				children: (
					<AuthWrapper permissionId={handleMap['录入商品']?.permissionId}>
						{showBatchInputBtn ? (
							<div className="btn-page">
								<Button type="primary" className="add-btn" onClick={() => inputBatchProduct()}>
									录入商品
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
			
		] : [] 
		return [
			...list,
			{
				type: 'html',
				src: `${stripAdminPath(location.pathname)}/export`,
				children: EXPORT_CONTENT
			}
		]
		// 月中版本注释，月底版本用上面的
		// return (isHasSelect || showBatchInputBtn) ? [...list] : undefined

	}, [EXPORT_CONTENT, isHasSelect, showBatchInputBtn])

	const onRowSelect = useMemoizedFn((selectedRowKeys: React.Key[], selectedRows: Columns[] ) => {
		setState({ selectedRowKeys, selectedRows })
	})

	const handleInputDrawerClose = useMemoizedFn((refresh?: boolean, noClose?: boolean) => {
		if(refresh) {
			onReset()
		}
		if(!noClose){
			setInputDrawerOpen({ open: false })
		}
		
	})

	useEffect(() => {
	
		if (HistoryState?.sysCRM) {
			setProjectOpen({
				open: true,
				detailId: {id: HistoryState?.id ?? 0} as Columns,
				type: 'check'
			})
			ReactBus.$emit('update-sub-menu', { ...HistoryState, sysCRM: false })
		}
		
	}, [])
    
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
				onClose={handleInputDrawerClose}
			/>
        </>
    )
}

export default Index