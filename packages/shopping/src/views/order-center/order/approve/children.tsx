import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useState, useRef, useContext, useMemo } from '@shared/deps/react'
import { message, Space } from '@shared/deps/antd'

import TitleBar from '@/components/title-bar'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { baseColumns, getInvoiceColumns, relateColumns, payColumns, approveSchema, FormDatas } from './const'
import Head from '../components/head'
import DeliverTable from './deliver-table'
import GoodsList from './goods-list'
import modules from './index.module.scss'
import { AContext } from '@/components/approval'
import { setUserTaskComplete } from '@/api/approval'
import { useBoolean } from '@/hooks'
import { PContextProps } from './interface'
import { ObjectMapStructure, getDictDetails } from '@/utils/dict.handler'
import { getOrderList, orderApproveDetail, queryTaskFormFieldPermission } from '@/api/order'
import { useSetState } from '@shared/deps/ahooks'
import { todoTaskType } from '@/views/approval/finance-price-application/view/interface'
import dayjs from '@shared/deps/dayjs'
import { handleContractData } from '@shared/src/views/order/config'

interface Item {
	id: number
	commodityModel?: string
	commodityTotalQty?: number
	actualPrice?: number
	totalPrice?: number
	deliveryPeriod?: number
}
const dict = await getDictDetails(`finance_invoice_type,order_trade_bill_trade_status`, false, ObjectMapStructure)

export default function index(props: Partial<PContextProps>) {
	const { onUpdateConfig } = props
	const navigate = useNavigate()
	const { pathname, state } = useLocation()
	const tableRef = useRef<HTMLFormElement>(null)
	// const { toggle, onAsyncInit, getApprovalParams, onCancel, setApprovalState } = useContext(AContext)
	const { taskKey, toggle, onAsyncInit, onCancel, getApprovalParams, setApprovalState } = useContext(AContext)

	const formRef = useRef<FormInstance>(null)
	const [submitLoading, setSubmitLoading] = useState(false)
	const [submitBtn, setSubmitBtn] = useState(false)
	const [data, setData] = useState<any>({})
	const [todoTask, setTodoTask] = useSetState<Partial<todoTaskType>>({})

	const [permission, setPermission] = useState({
		editableFieldTags: [],
		uneditableFieldTags: [],
		visibleFieldTags: []
	})
	const [isSecondOrder, setIsSecondOrder] = useState<boolean>(pathname?.includes('second-order-management'))
	const orderId = state?.businessKey || state?.id

	useEffect(() => {
		const { processInstanceId } = state ?? {}
		if (orderId) {
			toggle?.()
			onAsyncInit?.()
				.then(taskInfo => {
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
					getOrderApproveDetail(orderId)
					queryTaskFormFieldPermission({
						processInstanceId,
						taskKey
					}).then((res: any) => {
						const { data } = res
						setPermission(data)
					})
				})
				.finally(() => {})
		}
	}, [])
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
		getApprovalParams?.().then(async params => {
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
			setApprovalState?.({ submit: true })
			setUserTaskComplete(obj)
				.then(() => {
					message.success('审批成功')
					onCancel?.()
				})
				.catch(() => {
					setApprovalState?.({ submit: false })
				})
		})
	}

	const getOrderApproveDetail = (id: number) => {
		orderApproveDetail(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					toggle
					data?.orderType == 4 && setIsSecondOrder(true)
					const newData = {
						...data,
						orderLinkOppty: {
							...(data.orderLinkOppty ?? {}),
							...handleContractData(data)
						}
					}
					setData(newData)
				}
			})
			.finally(toggle)
	}

	return (
		<div>
			{/*<TitleBar label="基本信息" />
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
						columns={relateColumns(data?.orderLinkOppty, orderId, data.orderType, isSecondOrder)}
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
		</div>
	)
}
