import { forwardRef, useContext, useEffect, useImperativeHandle, useMemo, useState } from '@shared/deps/react'
import TitleBar from '@/components/title-bar'
import { FormDetail } from '../../../consult/components/form-detail/index'
import {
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
import { Button, Form, Space, Spin, Table } from '@shared/deps/antd'
import { TPermissionKey, TProductColumns, TSkuDetail } from './interface'
import { deepCopy } from '@/utils'
import { message } from 'antd/lib'
import { AContext } from '@/components/approval'
import { SetState, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { queryTaskFormFieldPermission } from '@/api/order-management/order/approve'
import { CounterState } from '@/store/features/counter'
import store from '@/store'
import { setUserTaskComplete } from '@/api/approval'
import UploadModal from '../../components/sku-result-import'
import ResultModal, { ModalState } from '@shared/src/views/consult/components/result-modal'
type PContextProps = {
	id: number
	consultProjectId: number
	processInstanceId: string
	isErleiApply?: boolean
	isToolApply?: boolean
	onUpdateConfig: SetState<Partial<PContextProps>>
	system: 'ordering' | 'oms'
}
export default forwardRef(function children(props: Partial<PContextProps>, ref: any) {
	console.log(6666, props)
	const { isErleiApply, isToolApply, id, processInstanceId, system } = props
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
	const [oppoData, setOppoData] = useState()
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '导入确认',
		open: false,
		loading: false,
		contTxt: undefined
	})
	let {
		toggle,
		onAsyncInit,
		onParamsHandler,
		onCancel,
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
					console.log(res)
					approvalInit(res?.taskKey)
					// getConsultDetail(res)
					queryTaskFormFieldPermission({
						processInstanceId: processInstanceId,
						taskKey: res?.taskKey
					}).then(({ data }) => {
						setPermissionKey(data)
					})
				})
				.catch(err => {
					console.log('err', err)
				})
			// .finally(toggle)
		} else if (id) {
			// getConsultDetail()
			init()
		}
	}, [id])
	const submit = () => {
		console.log('提交', permissionKey.editableFieldTags.includes('importApplyResult'))
		let getParams = system == 'ordering' ? getApprovalParams : onParamsHandler
		getParams?.().then(async params => {
			let res: any
			if (permissionKey.editableFieldTags.includes('importApplyResult')) {
				try {
					res = await form?.validateFields()
				} catch (error) {
					console.log(error)
					return
				}
			}
			let businessDataJson
			console.log(params, res)

			// if(permissionKey?.editableFieldTags.includes(''))
			if (consultType === 'erlei') {
				businessDataJson = JSON.stringify({ secondCommodityListDTOList: detail?.secondCommodityListVOList })
			} else {
				businessDataJson = JSON.stringify({
					commercialToolCommodityListDTOList: detail?.commercialToolCommodityListVOList
				})
			}
			params.businessDataJson = businessDataJson
			setApprovalState?.({ submit: true })
			console.log(params)
			return
			setUserTaskComplete(params)
				.then(() => {
					message.success('审批成功')
					onCancel?.()
				})
				.catch(() => {
					setApprovalState?.({ submit: false })
				})
		})
	}
	const consultType = useMemo(() => {
		if (detail?.id) {
			if (system == 'ordering') {
				setApprovalProps?.('okButtonProps', { onClick: submit })
			} else {
				onSetApprovalProps?.('okButtonProps', { onClick: submit })
			}
			toggle?.()
		}
		return detail?.consultType === 7 ? 'erlei' : 'tool'
	}, [detail])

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
		let res: any = await getProjectDetailById({ id: props?.consultProjectId })
		setOppoData(res.data)
	}
	const approvalInit = async (taskKey?: string) => {
		let { data }: any = await getApprovalViewSkuCodeApplyDetail({ id: props.id, processInstanceId, taskKey })
		setDetail(data)
		let res: any = await getProjectDetailById({ id: props?.consultProjectId })
		setOppoData(res.data)
	}

	useImperativeHandle(ref, () => ({
		getDetail: () => {
			return detail
		}
	}))
	const rowSelection = {
		selectedRowKeys,
		onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
			setSelectedRowKeys(selectedRowKeys)
		}
	}
	const handleSecondDel = (index: number) => {
		if (detail?.secondCommodityListVOList?.length == 1) {
			message.error('至少保留一条商品明细')
			return
		}
		console.log('删除', index)
		let data: Partial<TSkuDetail> | undefined = deepCopy(detail)
		data?.secondCommodityListVOList?.splice(index, 1)
		console.log(data)
		setSelectedRowKeys([])
		setDetail(data)
	}
	const batchDel = () => {
		let length = detail?.secondCommodityListVOList?.length || detail?.commercialToolCommodityListVOList?.length
		if (selectedRowKeys?.length == length) {
			message.error('至少保留一条商品明细')
			return
		}
		let data: Partial<TSkuDetail> | undefined = deepCopy(detail)
		// if (!data?.secondCommodityListVOList) return
		if (consultType == 'erlei' && data?.secondCommodityListVOList) {
			data.secondCommodityListVOList = data?.secondCommodityListVOList?.filter(
				item => !selectedRowKeys.includes(item?.id!)
			)
		} else if (consultType == 'tool' && data?.commercialToolCommodityListVOList) {
			data.commercialToolCommodityListVOList = data?.commercialToolCommodityListVOList?.filter(
				item => !selectedRowKeys.includes(item?.id!)
			)
		}
		setDetail(data)
		setSelectedRowKeys([])
	}
	//审批确认导入数据
	const enterImportData = useMemoizedFn(async (fileData: any) => {
		console.log('fileData', fileData)
		let api = consultType == 'erlei' ? getSecondSuccessData : getCommercialSuccessData
		let { data }: any = await api({
			successDataKey: fileData?.successDataKey
		})
		let list =
			consultType == 'erlei' ? detail?.secondCommodityListVOList : detail?.commercialToolCommodityListVOList
		let result = form.getFieldsValue()
		console.log(result)

		// list?.map
		list?.map(item => {
			let key = data?.findIndex((v: { commodityModel: string }) => v.commodityModel == item.commodityModel)
			let obj = result?.[consultType]?.find((v: { id: any }) => v.id == item.id)
			console.log(obj)
			item.commodityCode = obj?.commodityCode
			if (key > -1) {
				item.commodityCode = data[key]?.commodityCode ? data[key]?.commodityCode : void 0
			}
			item.unit = item.unit ? item.unit?.toString() : obj?.unit || void 0
			return item
		})
		console.log(list)
		// form.setFieldsValue({ [consultType]: list })
		// 对当前导入的商品编号进行校验
		let params = {
			consultType: detail?.consultType,
			commercialToolCommodityListDTOList: consultType !== 'erlei' ? list?.filter(v => v.commodityCode) : void 0,
			secondCommodityListDTOList: consultType === 'erlei' ? list?.filter(v => v.commodityCode) : void 0
		}
		checkCommodityCode(params, list)
	})
	const commodityCodeBlur = async (e: React.FocusEvent<HTMLInputElement>, id: number) => {
		let list =
			consultType == 'erlei' ? detail?.secondCommodityListVOList : detail?.commercialToolCommodityListVOList
		let result = form.getFieldsValue()
		console.log(e, id, result)
		if (!e.target.value) {
			//清除之前的校验
			list?.map(v => {
				if (v.id == id) {
					v.secondMsg = void 0
					v.secondMsgType = void 0
				}
			})
			return
		}
		let params = {
			consultType: detail?.consultType,
			commercialToolCommodityListDTOList:
				consultType !== 'erlei'
					? list?.filter(v => {
							if (v.id == id) {
								v.commodityCode = e?.target?.value
							}
							v.unit = result?.[consultType]?.find((val: { id: number }) => val.id == v.id)?.unit
							return v.commodityCode && v.id == id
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
		checkCommodityCode(params, list)
	}
	const checkCommodityCode = async (params: any, list: TProductColumns[] | undefined) => {
		console.log(list)

		let res = await skuCodeApplyApprovalCheck(params)
		console.log(res)

		let { checkFailedCommodityList, checkResult } = res.data
		checkFailedCommodityList?.map((val: { commodityModel: string; secondMsg: string; secondMsgType: number }) => {
			if (consultType == 'erlei') {
				let key = list?.findIndex(v => v.commodityModel == val.commodityModel) ?? -1
				if (key > -1 && list) {
					list[key].secondMsgType = val.secondMsgType
					list[key].secondMsg = val.secondMsg
				}
			}
		})
		console.log(detail)
		setDetail(detail)
		form.setFieldsValue({ [consultType]: list })
		form?.setFields(
			list?.map((v, index) => ({
				name: [consultType, index, 'commodityCode'],
				errors: v.secondMsg ? [v.secondMsg] : []
			})) ?? []
		)
	}
	return (
		<div>
			<TitleBar label={'申请信息'}></TitleBar>
			<FormDetail
				columns={applyDataColumns(user)}
				// labelStyle={{ width: consultDetail?.deliveryReply?.deliveryCycle !== void 0 ? '140px' : '130px' }}
				labelStyle={{ width: '140px' }}
				datas={detail}
			></FormDetail>
			<TitleBar label={'项目信息'}></TitleBar>
			<FormDetail
				columns={getProjectColumns()}
				// labelStyle={{ width: consultDetail?.deliveryReply?.deliveryCycle !== void 0 ? '140px' : '130px' }}
				labelStyle={{ width: '140px' }}
				datas={oppoData}
			></FormDetail>
			<TitleBar label={'商品列表'}></TitleBar>
			<Space
				style={{
					marginBottom: 10
				}}
			>
				{permissionKey?.editableFieldTags?.includes('importApplyResult') && (
					<Button
						type="primary"
						onClick={() => {
							setShowUpload.on()
						}}
					>
						导入成品码申请结果
					</Button>
				)}
				{permissionKey?.editableFieldTags?.includes('secondConsultExportTemplate') && (
					<Button type="primary">导出成品码申请模板</Button>
				)}
				{permissionKey?.editableFieldTags?.includes('commercialToolConsult400ExportTemplate') && (
					<Button type="primary">导出400商品编码申请模板</Button>
				)}
				{permissionKey?.editableFieldTags?.includes('commercialToolConsult998ExportTemplate') && (
					<Button type="primary">导出998商品编码申请模板</Button>
				)}
				{Boolean(selectedRowKeys?.length) && (isErleiApply || isToolApply) && (
					<Button ghost danger onClick={batchDel}>
						批量删除
					</Button>
				)}
			</Space>
			<Form form={form}>
				{consultType === 'erlei' ? (
					<Table
						rowKey={'id'}
						columns={getErleiColumns({
							isErleiApply,
							handleSecondDel,
							editableFieldTags: permissionKey.editableFieldTags,
							system,
							commodityCodeBlur
						})}
						pagination={false}
						rowSelection={isErleiApply ? rowSelection : void 0}
						dataSource={detail?.secondCommodityListVOList}
					></Table>
				) : (
					<Table
						rowKey={'id'}
						columns={getToolColumns(isToolApply, handleSecondDel)}
						rowSelection={isToolApply ? rowSelection : void 0}
						pagination={false}
						dataSource={detail?.commercialToolCommodityListVOList}
					></Table>
				)}
			</Form>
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

					if (formData?.[0]) {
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
