import { useEffect, useState, useRef, useContext, useMemo } from '@shared/deps/react'
import { Button, message, Space } from '@shared/deps/antd'
import { useNavigate, useLocation } from 'react-router-dom'
import TitleBar from '@/components/title-bar'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import {
	baseColumns,
	getInvoiceColumns,
	relateColumns,
	payColumns,
	approveSchema,
	FormDatas,
	Permission
} from './const'
import {
	orderApproveDetail,
	queryTaskFormFieldPermission,
	uploadNonStandardUnscrambleFile
} from '@/api/order-management/order/approve'
import Head from '@/views/order-management/order/detail/components/head'
import DeliverTable from './deliver-table'
import GoodsList from './goods-list'
import modules from './index.module.scss'
import { getDictInfo, hideNumber } from '@/utils'
import { AContext } from '@/components/approval'
import { STRUCTURE } from '@/utils/dict.handler'
import { setUserTaskComplete } from '@/api/approval'
import { PContextProps } from './interface'
import dayjs from '@shared/deps/dayjs'
import PrintModal from './print-modal'
import { TaskInfo } from '@/components/approval/interface'

interface Item {
	id: number
	commodityModel?: string
	commodityTotalQty?: number
	actualPrice?: number
	totalPrice?: number
	deliveryPeriod?: number
}
const dict = await getDictInfo('finance_invoice_type,order_trade_bill_trade_status', false, STRUCTURE.OBJECT_MAP)

export default function index(props: Partial<PContextProps>) {
	const { onUpdateConfig } = props
	const navigate = useNavigate()
	const { pathname, state } = useLocation()
	const tableRef = useRef<HTMLFormElement>(null)
	const { taskKey, toggle, onAsyncInit, onParamsHandler, onCancel, onSetApprovalState } = useContext(AContext)
	const [submitLoading, setSubmitLoading] = useState(false)
	const [taskInfo, setTaskInfo] = useState<Partial<TaskInfo> | undefined>()
	const [data, setData] = useState<any>({})
	const [todoTask, setTodoTask] = useState<{ [key: string]: string }>({
		taskName: ''
	})
	const [permission, setPermission] = useState<Permission>({
		editableFieldTags: [],
		uneditableFieldTags: [],
		visibleFieldTags: []
	})
	const [isSecondOrder, setIsSecondOrder] = useState<boolean>(pathname?.includes('second-order-management'))
	const [printVisible, setPrintVisible] = useState(false)
	const formRef = useRef<FormInstance>(null)

	useEffect(() => {
		const { businessKey, processInstanceId } = state ?? {}
		console.log(state)
		if (businessKey) {
			toggle?.()
			onAsyncInit?.()
				.then(taskInfo => {
					const { taskKey } = taskInfo ?? {}
					console.log(taskKey, 'taskKey')
					setTaskInfo(taskInfo)
					getOrderApproveDetail(businessKey)
					queryTaskFormFieldPermission({
						processInstanceId,
						taskKey
					}).then((res: any) => {
						const { data } = res
						// data.editableFieldTags = ['appointDeliverBaseList', 'nonStandardUnscrambleFile'] //todo
						// data.visibleFieldTags = [...data.visibleFieldTags, 'nonStandardUnscrambleFile'] //todo
						setPermission(data)
					})
				})
				.finally()
		}
	}, [])
	useEffect(() => {
		const { taskKey } = taskInfo ?? {}
		const params = taskKey
			? {
				okButtonProps: {
					onClick: onSubmit
				},
				cancelButtonProps: {
					value: undefined
				}
			}
			: {
				okButtonProps: {
					show: false
				},
				cancelButtonProps: {
					value: '关闭'
				}
			}
		onUpdateConfig?.(params)
	}, [permission, taskInfo, data])
	const checkRequiredFields = async (actionType: number | undefined, canWarehouse: boolean, form1: any) => {
		const convertObjectToArray = (obj: { [key: number]: { warehouseCode: string } }) => {
			return Object.keys(obj).map(key => ({
				orderLineId: Number(key),
				warehouseCode: obj[Number(key)].warehouseCode || null
			}))
		}
		if (actionType === 1 && canWarehouse) {
			try {
				const validatedFields = await form1.validateFields()
				return convertObjectToArray(validatedFields)
			} catch (error) {
				message.error('商品的发货基地不能为空，请核对')
				return null
			}
		} else {
			const fields = form1.getFieldsValue()
			return convertObjectToArray(fields)
		}
	}
	const checkRequiredFieldsFinishTime = async (
		actionType: number | undefined,
		expectedFinishObj: { isEditable: boolean; form: any }
	) => {
		const { isEditable, form } = expectedFinishObj
		if (!isEditable) {
			return data?.expectedFinishTime
		}
		if (actionType === 1) {
			try {
				const values = await form.validateFields()
				return dayjs(values.expectedFinishTime).valueOf()
			} catch (error) {
				message.error('请填写预计完成时间')
				throw new Error('请填写预计完成时间')
			}
		} else {
			const fields = form.getFieldsValue()
			if (fields?.expectedFinishTime) {
				return dayjs(fields.expectedFinishTime).valueOf()
			} else {
				return null
			}
		}
	}
	const onSubmit = async () => {
		let form1 = await (tableRef && tableRef?.current?.getTableForm())
		let canWarehouse = tableRef && tableRef?.current?.canWarehouse
		let expectedFinishObj = await (tableRef && tableRef?.current?.getExpectedFinishTime())
		onParamsHandler?.().then(async params => {
			console.log(params, formRef, permission)
			if (params.actionType === 1 && permission?.editableFieldTags?.includes('nonStandardUnscrambleFile')) {
				let res = await formRef?.current?.validateFields()
				console.log(res)
				if (res?.nonStandardUnscrambleFile) {
					await uploadNonStandardUnscrambleFile({
						id: data.orderLinkOppty?.id,
						nonStandardUnscrambleFile: JSON.stringify(
							res?.nonStandardUnscrambleFile?.map((v: any) => ({ fileName: v.name, fileUrl: v.src }))
						)
					})
				}

			}
			const { actionType } = params ?? {}
			let baseList = await checkRequiredFields(actionType, canWarehouse, form1)
			let expectedFinishTime = await checkRequiredFieldsFinishTime(actionType, expectedFinishObj)
			const obj = {
				...params,
				businessDataJson: JSON.stringify({
					appointDeliverBaseList: baseList,
					expectedFinishTime: expectedFinishTime
				})
			}
			onSetApprovalState?.({ submit: true })
			setUserTaskComplete(obj)
				.then(() => {
					message.success('审批成功')
					onCancel?.()
				})
				.catch(() => {
					onSetApprovalState?.({ submit: false })
				})
		})
	}

	const getOrderApproveDetail = (id: number) => {
		orderApproveDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					data?.orderType == 4 && setIsSecondOrder(true)
					setData(data)
				}
			})
			.finally(toggle)
	}
	const getPrintFile = () => {
		setPrintVisible(true)
	}
	const uploadDom = () => {
		// const [loading, setLoading] = useState(false)
		useEffect(() => {
			if (data.orderLinkOppty?.nonStandardUnscrambleFile) {
				formRef.current?.setValueByPath(
					'nonStandardUnscrambleFile',
					JSON.parse(data.orderLinkOppty?.nonStandardUnscrambleFile)?.map(
						(v: { fileName: any; fileUrl: any }) => ({ ...v, name: v.fileName, src: v.fileUrl })
					)
				)
			}
		}, [data])

		// const submit = () => {
		// 	formRef.current?.validateFields().then(async res => {
		// 		console.log(res);
		// 		setLoading(true)
		// 		let result = await uploadNonStandardUnscrambleFile({ id: data.orderLinkOppty?.id, nonStandardUnscrambleFile: JSON.stringify(res?.nonStandardUnscrambleFile?.map((v: any) => ({ fileName: v.name, fileUrl: v.src }))) })
		// 		setLoading(false)
		// 		message.success('非标解读函上传成功！')
		// 	})
		// }
		// const submitBtn = () => {
		// 	return <Button type='primary' loading={loading} onClick={submit}>提交</Button>
		// }
		let schema: Schema = {
			type: 'object',
			column: 1,
			labelWidth: 0,
			displayType: 'row',
			properties: {
				nonStandardUnscrambleFile: {
					widget: 'inlineUpload',
					extra: '可上传收货确认函文件，文件格式为doc .docx .pdf .jpg',
					rules: [{ required: false, message: '请上传非标解读函' }],
					props: {
						maxNum: 1,
						downLoad: true,
						showDownload: true,
						// isTiled:true,
						singleMaxSize: 50,
						hiddenTips: true,
						multiple: false,
						accept: '.pdf,.doc,.docx,.jpg,.PDF,.DOC,.DOCX,.JPG'
					}
				}
				// submitBtn: {
				// 	type: 'html',
				// 	fieldCol: 5,
				// 	widget: 'submitBtn'
				// }
			}
		}
		return <FormRender ref={formRef} schema={schema}></FormRender>
	}
	return (
		<div>
			{/* <ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 196px)' }}> */}
			{/* <TitleBar label="基本信息" />
					<FormDatas columns={baseColumns} datas={baseData} /> */}
			<Head headData={data} type={2}></Head>

			{data?.consigneeInfoDTO?.id && <DeliverTable tableData={data?.consigneeInfoDTO}></DeliverTable>}
			{data?.invoiceType && (
				<div style={{ marginTop: 16 }}>
					<TitleBar label="发票信息" />
					<FormDatas columns={getInvoiceColumns(dict)} datas={data} />
				</div>
			)}
			{data?.orderLinkOppty?.id && (
				<div style={{ marginTop: 16 }}>
					<TitleBar label="关联信息" />
					<FormDatas
						columns={relateColumns(
							data?.orderLinkOppty,
							state?.businessKey,
							data.orderType,
							isSecondOrder,
							true,
							getPrintFile,
							permission,
							uploadDom
						)}
						datas={data?.orderLinkOppty}
					/>
				</div>
			)}
			<div style={{ marginTop: 16 }}>
				<GoodsList
					ref={tableRef}
					data={data}
					processInstanceId={state?.processInstanceId}
					plannedDeliveryTime={data?.plannedDeliveryTime}
					permission={permission}
					isSecondOrder={isSecondOrder}
				></GoodsList>
			</div>
			{/* <div style={{ marginTop: '64px' }}>
				<TitleBar label="支付信息" />
				<FormDatas columns={payColumns(data?.hasPriceVisible, data?.isNeedPay, dict)} datas={data} />
			</div> */}
			{printVisible && (
				<PrintModal visible={printVisible} orderId={data?.id} onClose={() => setPrintVisible(false)} />
			)}
		</div>
	)
}
