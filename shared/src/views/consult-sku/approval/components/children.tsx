import { forwardRef, useContext, useEffect, useImperativeHandle, useMemo, useState } from '@shared/deps/react'
import TitleBar from '@/components/title-bar'
import { FormDetail } from '../../../consult/components/form-detail/index'
import {
	downloadConsultSkuCommodityTemplate,
	downloadConsultSkuToolTemplate,
	getApprovalViewSkuCodeApplyDetail,
	getCommercialSuccessData,
	getDeviceListForSkuCodeApply,
	getMaterialListForSkuCodeApply,
	getSecondSuccessData,
	skuCodeApplyApprovalCheck,
	viewSkuApplyDetail
} from '@/api/consult/sku-consult'
import { applyDataColumns, getErleiColumns, getProjectColumns, getToolColumns } from './config'
import { getProjectDetailById } from '@/api/consult/order'
import { Button, Form, notification, Space, Spin, Table } from '@shared/deps/antd'
import { TPermissionKey, TProductColumns, TSkuDetail } from './interface'
import { deepCopy, DictHandler, downloadFileFromStream } from '@/utils/common'
import { message } from 'antd/lib'
import { AContext, FCP as AFCP } from '@/components/approval'
import { SetState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { queryTaskFormFieldPermission } from '@/api/order-management/order/approve'
import store from '@/store'
import { setUserTaskComplete } from '@/api/approval'
import UploadModal from '../../components/sku-result-import'
import ResultModal, { ModalState, ModuleProps } from '@shared/src/views/consult/components/result-modal'
import dayjs from '@shared/deps/dayjs'
import modules from './index.module.scss'
import { MyDrawerProps } from '../../interface'
import TransferModal from '@shared/src/views/consult-technology/other-technology/detail/components/transfer-modal'
export interface PContextProps extends AFCP {
	id: number
	processInstanceId: string
	isErleiApply?: boolean
	isToolApply?: boolean
	onUpdateConfig: SetState<Partial<PContextProps>>
	setDrawerConfig: SetState<MyDrawerProps>
	getPageList: () => void
	system: 'ordering' | 'oms'
	showType: string
	businessKey?: string
}
export default forwardRef(function children(props: Partial<PContextProps>, ref: any) {
	console.log(6666, props)
	const {
		isErleiApply,
		isToolApply,
		id,
		processInstanceId,
		system,
		showType,
		setDrawerConfig,
		onUpdateConfig,
		getPageList,
		businessKey
	} = props
	const [form] = Form.useForm()
	const { user } = store.getState()?.counter ?? {}
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [showUpload, setShowUpload] = useBoolean(false) // 导入申请结果
	const [permissionKey, setPermissionKey] = useSetState<TPermissionKey>({
		editableFieldTags: [],
		invisibleFieldTags: [],
		uneditableFieldTags: [],
		visibleFieldTags: []
	})
	const [detail, setDetail] = useState<Partial<TSkuDetail>>()
	const [tableData, setTableData] = useState<TProductColumns[]>([])
	const [oppoData, setOppoData] = useState<any>()
	const [loading, setLoading] = useState(false)
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '导入确认',
		open: false,
		loading: false,
		contTxt: undefined
	})
	const [transferModal, setTransferModal] = useSetState<ModuleProps>({
		open: false
	})
	let {
		taskId,
		toggle,
		onAsyncInit,
		onParamsHandler,
		allowTransfer,
		onSetApprovalState,
		setApprovalState,
		setApprovalProps,
		onSetApprovalProps,
		getApprovalParams
	} = useContext(AContext)
	console.log(useContext(AContext))
	useEffect(() => {
		if (id && processInstanceId && toggle) {
			toggle?.()
			onAsyncInit?.()
				.then(res => {
					console.log('res888888888888888888888888888', res)
					if (showType === 'approval') {
						queryTaskFormFieldPermission({
							processInstanceId: processInstanceId,
							taskKey: res?.taskKey
						}).then(({ data }) => {
							approvalInit(res?.taskKey, data.editableFieldTags?.includes('importApplyResult'))
							setPermissionKey(data)
						})
					} else {
						init()
					}
				})
				.catch(err => {
					console.log('err', err)
				})
			// .finally(toggle)
		} else if (id) {
			init()
		}
	}, [id])
	const submit = () => {
		console.log('提交', permissionKey.editableFieldTags.includes('importApplyResult'))
		let getParams = system == 'ordering' ? getApprovalParams : onParamsHandler
		console.log(getParams)
		getParams?.().then(async params => {
			console.log(params)
			let res: any
			let businessDataJson
			if (permissionKey.editableFieldTags.includes('importApplyResult') && params.actionType === 1) {
				try {
					res = await form?.validateFields()
				} catch (error) {
					console.log(error)
					return
				}
			}
			console.log(res)
			let data: TProductColumns[] = deepCopy(tableData)
			if (res) {
				data = data?.map(val => {
					let obj = res[consultType].find((v: { id: number }) => v.id == val.id)
					console.log(obj)

					val = {
						...val,
						...obj,
						erpCommodityModel: permissionKey.editableFieldTags?.includes('importApplyResult')
							? val?.erpCommodityModel || val?.commodityModel
							: null
					}
					return val
				})
			}
			console.log(data)

			// if(permissionKey?.editableFieldTags.includes(''))
			businessDataJson = JSON.stringify({
				[consultType == 'erlei' ? 'secondCommodityListDTOList' : 'commercialToolCommodityListDTOList']: data
			})
			params.businessDataJson = params.actionType === 1 ? businessDataJson : params.businessDataJson
			// return console.log(params)
			setLoading(true)
			// return console.log(params)
			setUserTaskComplete({
				...params,
				variablesMap: {
					salesCompany: detail?.salesCompany,
					participationMode: detail?.participationMode,
					consultType: detail?.consultType,
					industryCategory: detail?.industryCategory
				}
			})
				.then(() => {
					message.success('审批成功')
					setDrawerConfig?.({
						open: false
					})
					getPageList?.()
				})
				.catch(error => {
					setLoading(false)
				})
		})
	}
	const consultType = useMemo(() => {
		if (detail?.id && showType == 'approval') {
			if (businessKey) {
				if (system == 'ordering') {
					setApprovalProps?.('okButtonProps', { onClick: submit })
				} else {
					onSetApprovalProps?.('okButtonProps', { onClick: submit })
				}
			} else {
				onUpdateConfig?.({ footer: false })
				setDrawerConfig?.({
					footer: (
						<Space className={modules['flex-end']} size={16}>
							<Button type="primary" ghost onClick={() => setDrawerConfig({ open: false })}>
								取消
							</Button>
							{allowTransfer && (
								<Button
									type="primary"
									loading={loading}
									onClick={() =>
										setTransferModal({
											open: true
										})
									}
								>
									转审
								</Button>
							)}
							<Button type="primary" onClick={submit} loading={loading}>
								提交
							</Button>
						</Space>
					)
				})
			}
		}
		return detail?.consultType === 7 ? 'erlei' : 'tool'
	}, [detail, tableData, oppoData])

	// 非审批页面查看的初始化
	const init = async () => {
		if (!props.id) return
		let api = viewSkuApplyDetail
		if (isErleiApply) {
			api = getDeviceListForSkuCodeApply
		} else if (isToolApply) {
			api = getMaterialListForSkuCodeApply
		}
		let { data }: any = await api(props.id)
		setDetail(data)
		setTableData(data[data?.consultType === 7 ? 'secondCommodityListVOList' : 'commercialToolCommodityListVOList'])
		let res: any = await getProjectDetailById({ id: data?.consultProjectId })
		setOppoData(res.data)
		onUpdateConfig?.({ footer: false })
		if (showType == 'see') {
			if (system == 'ordering') {
				if (data?.status && [123, 22].includes(data?.status)) {
					setApprovalProps?.('showTaskInfo', false)
				}
				setApprovalState?.({ taskName: void 0 })
				setDrawerConfig?.({
					footer: (
						<Space className={modules['flex-end']}>
							<Button
								type="primary"
								ghost
								onClick={() =>
									setDrawerConfig?.({
										open: false
									})
								}
							>
								关闭
							</Button>
						</Space>
					)
				})
			} else {
				onSetApprovalState?.({ taskName: void 0 })
				setDrawerConfig?.({
					footer: (
						<Space className={modules['flex-end']}>
							<Button
								type="primary"
								ghost
								onClick={() =>
									setDrawerConfig?.({
										open: false
									})
								}
							>
								关闭
							</Button>
						</Space>
					)
				})
			}
		}
		toggle?.()
	}
	const approvalInit = async (taskKey?: string, haveImportApplyResult?: boolean) => {
		let { data }: any = await getApprovalViewSkuCodeApplyDetail({ id: props.id, processInstanceId, taskKey })
		setDetail(data)
		let list = data[data?.consultType === 7 ? 'secondCommodityListVOList' : 'commercialToolCommodityListVOList']
		setTableData(list)
		let res: any = await getProjectDetailById({ id: data?.consultProjectId })
		setOppoData(res.data)
		console.log(haveImportApplyResult, form)

		if (haveImportApplyResult) {
			form.setFieldsValue({ [consultType]: list })
		}
		toggle?.()
	}

	useImperativeHandle(ref, () => ({
		getDetail: () => {
			if (consultType == 'tool') {
				return { ...detail, commercialToolCommodityListVOList: tableData }
			} else {
				return { ...detail, secondCommodityListVOList: tableData }
			}
		},
		form
	}))
	const rowSelection = {
		selectedRowKeys,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
			setSelectedRowKeys(selectedRowKeys)
		}
	}
	const handletableDel = (index: number) => {
		if (tableData?.length == 1) {
			message.error('至少保留一条商品明细')
			return
		}
		console.log('删除', index)
		let data: TProductColumns[] = deepCopy(tableData)
		data.splice(index, 1)
		console.log(data)
		setSelectedRowKeys([])
		setTableData(data)
	}
	const batchDel = () => {
		let length = tableData?.length
		if (selectedRowKeys?.length == length) {
			message.error('至少保留一条商品明细')
			return
		}
		let data: TProductColumns[] = deepCopy(tableData)
		data = data?.filter(item => !selectedRowKeys.includes(item?.id!))
		setTableData(data)
		setSelectedRowKeys([])
	}
	//审批确认导入数据
	const enterImportData = useMemoizedFn(async (fileData: any) => {
		console.log('fileData', fileData)
		let api = consultType == 'erlei' ? getSecondSuccessData : getCommercialSuccessData
		let { data }: any = await api({
			successDataKey: fileData?.successDataKey
		})
		let list: TProductColumns[] = deepCopy(tableData)
		let result = form.getFieldsValue()
		console.log(data, list, result)
		// list?.map
		list?.map(item => {
			let key =
				consultType == 'tool'
					? data?.findIndex((v: { materialName: string }) => v.materialName == item.materialName)
					: data?.findIndex((v: { commodityModel: string }) => v.commodityModel == item.commodityModel)
			let obj = result?.[consultType]?.find((v: { id: any }) => v.id == item.id)
			console.log(obj)
			item.commodityCode = obj?.commodityCode
			if (key > -1) {
				item.commodityCode = data[key]?.commodityCode ? data[key]?.commodityCode : void 0
				item.commodityModel = data[key]?.commodityModel

				if (consultType == 'tool') {
					item.purchaseCode = data[key]?.purchaseCode ? data[key]?.purchaseCode : void 0
				} else {
					item.unit = data[key]?.unit ? data[key]?.unit : void 0
				}
			}
			item.unit = item.unit ? item.unit?.toString() : obj?.unit || void 0
			return item
		})
		console.log(list)
		form.setFieldsValue({ [consultType]: list })
		// 对当前导入的商品编号进行校验
		let params = {
			consultType: detail?.consultType,
			commercialToolCommodityListDTOList: consultType !== 'erlei' ? list?.filter(v => v.commodityCode) : void 0,
			secondCommodityListDTOList: consultType === 'erlei' ? list?.filter(v => v.commodityCode) : void 0
		}
		checkCommodityCode(params, list)
	})
	// 商品编码校验
	const commodityCodeBlur = async (
		e: React.FocusEvent<HTMLInputElement>,
		id: number,
		name: 'purchaseCode' | 'commodityCode'
	) => {
		let list: TProductColumns[] = deepCopy(tableData)
		console.log(e, id)
		if (!e.target.value) {
			//清除之前的校验
			list?.map(v => {
				if (v.id == id) {
					v.secondMsg = void 0
					v.secondMsgType = void 0
					v.erpCommodityModel = void 0
					v.purchaseCodeMsg = void 0
					v.commercialCodeMsg = void 0
					v[name] = ''
				}
			})
			form.setFieldsValue({ [consultType]: list })
			setTableData(list)
			return
		}
		if (list && list?.findIndex(v => v?.id != id && e?.target?.value == v?.[name]) > -1) {
			list?.map((v, index) => {
				if (v.id == id) {
					v.secondMsg = name == 'commodityCode' ? '商品编码已存在，不可重复' : ''
					v.secondMsgType = 1
					v.erpCommodityModel = void 0
					v.commercialCodeMsg = name == 'commodityCode' ? '商品编码已存在，不可重复' : ''
					v.purchaseCodeMsg = name == 'purchaseCode' ? '采购编码已存在，不可重复' : ''
					v[name] = e?.target?.value
					form?.setFields([
						{
							name: [consultType, index, name],
							errors: [v.secondMsg || v.commercialCodeMsg || v.purchaseCodeMsg]
						}
					])
				}
			})
			form.setFieldsValue({ [consultType]: list })
			setTableData(list)
			// form.setFieldsValue({ [consultType]: list })
			return
		}
		let result = form.getFieldsValue()
		console.log(result, list)

		let params = {
			consultType: detail?.consultType,
			commercialToolCommodityListDTOList:
				consultType !== 'erlei'
					? list?.filter(v => {
							if (v.id == id && name) {
								v[name] = e?.target?.value
							}
							v.brand =
								result?.[consultType]?.find((val: { id: number }) => val.id == v.id)?.brand || v.brand
							if (name == 'commodityCode') {
								v.purchaseCode =
									result?.[consultType]?.find((val: { id: number }) => val.id == v.id)
										?.purchaseCode ||
									v.purchaseCode ||
									''
							} else {
								v.commodityCode =
									result?.[consultType]?.find((val: { id: number }) => val.id == v.id)
										?.commodityCode ||
									v.commodityCode ||
									''
							}
							return v[name] && v.id == id
					  })
					: void 0,
			secondCommodityListDTOList:
				consultType === 'erlei'
					? list?.filter(v => {
							if (v.id == id) {
								v.commodityCode = e?.target?.value
							}
							v.unit = result?.[consultType]?.find((val: { id: number }) => val.id == v.id)?.unit
							return v.commodityCode && v.id == id
					  })
					: void 0
		}
		checkCommodityCode(params, list, name)
	}
	const checkCommodityCode = async (
		params: any,
		list: TProductColumns[],
		name?: 'purchaseCode' | 'commodityCode'
	) => {
		console.log(list)

		let res = await skuCodeApplyApprovalCheck(params)
		console.log(res)
		let { checkFailedCommodityList, checkResult } = res.data
		if (checkResult) {
			// 把没问题的商品编码的错误提示去除
			let data =
				consultType === 'erlei' ? params.secondCommodityListDTOList : params?.commercialToolCommodityListDTOList
			data?.map((val: { commodityModel: string }) => {
				let key = list?.findIndex(v => v.commodityModel == val.commodityModel) ?? -1
				if (key > -1) {
					list[key].secondMsgType = void 0
					list[key].secondMsg = void 0
					list[key].erpCommodityModel = void 0
					list[key].purchaseCodeMsg = void 0
					list[key].commercialCodeMsg = void 0
				}
			})
			form.setFieldsValue({ [consultType]: list })
			form.validateFields()
		} else {
			checkFailedCommodityList?.map(
				(val: {
					erpCommodityModel: string | undefined
					commodityModel: string
					secondMsg: string
					purchaseCodeMsg: string
					commercialCodeMsg: string
					secondMsgType: number
				}) => {
					// if (consultType == 'erlei') {
					let key = list?.findIndex(v => v.commodityModel == val.commodityModel) ?? -1
					if (key > -1 && list) {
						list[key].secondMsgType = val.secondMsgType
						list[key].secondMsg = val.secondMsg
						list[key].erpCommodityModel = val.erpCommodityModel
						list[key].purchaseCodeMsg = name == 'purchaseCode' ? val.purchaseCodeMsg : void 0
						list[key].commercialCodeMsg = name == 'commodityCode' ? val.commercialCodeMsg : void 0
					}
					// }
				}
			)
		}
		setTableData(list)

		let errName = {
			commodityCode: consultType == 'erlei' ? 'secondMsg' : 'commercialCodeMsg',
			purchaseCode: 'purchaseCodeMsg'
		}
		if (name) {
			form?.setFields(
				list?.map((v, index) => ({
					name: [consultType, index, name],
					errors: v[errName[name] as keyof TProductColumns]
						? [v[errName[name] as keyof TProductColumns] as string]
						: []
				})) ?? []
			)
		} else {
			form?.setFields(
				list?.map((v, index) => ({
					name: [consultType, index, 'commodityCode'],
					errors: v.secondMsg || v.commercialCodeMsg ? [v.secondMsg || v.commercialCodeMsg || ''] : []
				})) ?? []
			)
			form?.setFields(
				list?.map((v, index) => ({
					name: [consultType, index, 'purchaseCode'],
					errors: v.purchaseCodeMsg ? [v.purchaseCodeMsg] : []
				})) ?? []
			)
		}

		// setDetail(data)
	}
	const downloadTemplateFile = async (type: number) => {
		let res: any
		if (type == 1) {
			res = await downloadConsultSkuCommodityTemplate({ consultSkuCodeApplicationId: props.id })
		} else {
			res = await downloadConsultSkuToolTemplate({
				consultSkuCodeApplicationId: props.id,
				isCommodityCode: type == 2
			})
		}
		console.log(res)
		downloadFileFromStream(
			res?.data,
			res.headers['content-disposition']
				? decodeURIComponent(res.headers['content-disposition'].split('=')[1])
				: `${oppoData?.name}_${
						type == 1 ? '选型单号' : (type == 2 ? '400' : '998') + '编码申请单'
				  }_${dayjs().format('YYYY-MM-DD')}.xlsx`
		)
	}
	return (
		<div>
			{isErleiApply || isToolApply ? (
				<>
					<TitleBar label={'申请信息'}></TitleBar>
					<FormDetail
						columns={applyDataColumns(user)}
						// labelStyle={{ width: consultDetail?.deliveryReply?.deliveryCycle !== void 0 ? '140px' : '130px' }}
						labelStyle={{ width: '140px' }}
						datas={detail}
					></FormDetail>
					<div style={{ marginBottom: '64px' }}></div>
				</>
			) : (
				<>
					<div className={modules.boaseData}>
						<Space size={32}>
							<div className={modules['boaseData-tit']}>
								<span>咨询单号：</span>
								<i>{detail?.consultCode}</i>
							</div>
						</Space>
						<div className={modules['boaseData-cont']}>
							<div className={modules['boaseData-cont-item']}>
								<span>申请人</span>
								<i>{detail?.createdByName || user?.nickname}</i>
							</div>
							<em></em>
							<div className={modules['boaseData-cont-item']}>
								<span>申请时间</span>
								<i>
									{detail?.createdTime
										? dayjs(detail?.createdTime).format('YYYY-MM-DD HH:mm:ss')
										: '--'}
								</i>
							</div>
						</div>
					</div>
				</>
			)}

			<TitleBar label={'项目信息'}></TitleBar>
			<div style={{ marginBottom: '64px' }}>
				<FormDetail
					columns={getProjectColumns()}
					// labelStyle={{ width: consultDetail?.deliveryReply?.deliveryCycle !== void 0 ? '140px' : '130px' }}
					labelStyle={{ width: '140px' }}
					datas={oppoData}
				></FormDetail>
			</div>
			<TitleBar label={'商品列表'} style={{ marginBottom: '10px' }}></TitleBar>
			<div style={{ display: 'flex', gap: '10px' }}>
				{permissionKey?.editableFieldTags?.includes('secondConsultExportTemplate') && (
					<Button type="primary" style={{ marginBottom: '16px' }} onClick={() => downloadTemplateFile(1)}>
						导出成品码申请模板
					</Button>
				)}
				{permissionKey?.editableFieldTags?.includes('commercialToolConsult400ExportTemplate') && (
					<Button type="primary" style={{ marginBottom: '16px' }} onClick={() => downloadTemplateFile(2)}>
						导出400商品编码申请模板
					</Button>
				)}
				{permissionKey?.editableFieldTags?.includes('commercialToolConsult998ExportTemplate') && (
					<Button type="primary" style={{ marginBottom: '16px' }} onClick={() => downloadTemplateFile(3)}>
						导出998商品编码申请模板
					</Button>
				)}
				{permissionKey?.editableFieldTags?.includes('importApplyResult') && (
					<Button
						type="primary"
						style={{ marginBottom: '16px' }}
						ghost
						onClick={() => {
							setShowUpload.on()
						}}
					>
						导入成品码申请结果
					</Button>
				)}
				{Boolean(selectedRowKeys?.length) && (isErleiApply || isToolApply) && (
					<Button ghost style={{ marginBottom: '16px' }} danger onClick={batchDel}>
						批量删除
					</Button>
				)}
			</div>
			<Form form={form}>
				{consultType === 'erlei' ? (
					<Table
						rowKey={'id'}
						columns={getErleiColumns({
							isErleiApply,
							handletableDel,
							editableFieldTags: permissionKey.editableFieldTags,
							system,
							commodityCodeBlur
						})}
						pagination={false}
						rowSelection={isErleiApply ? rowSelection : void 0}
						dataSource={tableData}
					></Table>
				) : (
					<Table
						rowKey={'id'}
						columns={getToolColumns({
							isToolApply,
							handletableDel,
							editableFieldTags: permissionKey.editableFieldTags,
							system,
							commodityCodeBlur,
							form
						})}
						rowSelection={isToolApply ? rowSelection : void 0}
						pagination={false}
						dataSource={tableData}
					></Table>
				)}
			</Form>
			<TransferModal
				width={600}
				{...transferModal}
				onCancel={() => setTransferModal({ open: false })}
				closeDrawer={() => {
					setDrawerConfig && setDrawerConfig({ open: false })
					getPageList && getPageList()
				}}
				taskId={taskId ?? ''}
			></TransferModal>
			<ResultModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={400}
				footer={modal_obj.footer}
				{...modal_obj}
			></ResultModal>
			<UploadModal
				visible={showUpload}
				hasTip={true}
				onClose={() => setShowUpload.off()}
				stepsTitle={['上传文件', '确认导入']}
				title={'导入申请结果'}
				uploadConfig={{
					accept: '.xlsx', // 文件类型
					max: 1,
					maxFileSize: 1024 * 1024,
					showType: consultType,
					applyId: id
				}}
				onSuccess={async (res: any) => {
					setShowUpload.off()
					console.log(res)

					let formData = await form?.getFieldsValue()
					console.log(formData)

					if (formData?.[consultType]?.[0]?.commodityCode || formData?.[consultType]?.[0]?.purchaseCode) {
						setModal_obj({
							open: true,
							contTxt: {
								title: '导入商品列表',
								txt: '表格已有数据，再次导入将覆盖原数据',
								warn: '导入后将清空原有表格数据，你还要继续吗？'
							},
							onOk: () => {
								setModal_obj({ open: false })
								enterImportData(res)
								setShowUpload.off()
							}
						})
						return
					}
					enterImportData(res)
					setShowUpload.off()
				}} // 成功
			/>
		</div>
	)
})
