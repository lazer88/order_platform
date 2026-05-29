import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import {
	getCustomerList,
	getDownloadBillingFile,
	getDownloadCustomerBillingKey,
	getDownloadProgressManager,
	getDownloadSaleBillingKey,
	ManagerCustomerList,
	saleComnapyList
} from '@/api/send-out-goods/billing-detail'
import { message, Spin } from '@shared/deps/antd'
import TableRender, { TableRefProps } from '@/components/table-render'
import { columns, formInputList } from './config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Columns, PageState, Params } from './interface'
import { pagination } from '@/const'
import dayjs from '@shared/deps/dayjs'
import { getBtnJurisdiction } from '@/utils/common'
import useCountDown from '@/hooks/use-count-down'

let downTimer: NodeJS.Timeout

const Index: React.FC = () => {
	const form = useRef<TableRefProps>(null)
	// 是否刚进页面，需要请求完两个选择框的数据再加载，防止渲染错误
	const [isFinish, setIsFinish] = useState<boolean>(false)
	const { user } = useSelector((store: StoreState) => store.counter)
	const [state, setState] = useSetState<Partial<PageState>>({
		loading: false,
		total: 0,
		pagination,
		export: {
			loading: false
		}
	})
	const [customerList, setCustomerList] = useState<
		{
			label: string
			value: string
		}[]
	>([])

	const onExport = () => {
		return new Promise<void>((resolve, reject) => {
			if (state.total && form.current?.validateFields) {
				form.current?.validateFields().then(formData => {
					const { orderTime, dispatchDate, inputTime, ..._formData } = formData ?? {}
					const [beginOrderTime, lastOrderTime] = orderTime ?? []
					const [dispatchDateStart, dispatchDateEnd] = dispatchDate ?? []
					const [inputTimeStart, inputTimeEnd] = inputTime ?? []
					const params = {
						..._formData,
						odats: beginOrderTime ? dayjs(new Date(beginOrderTime)).format('YYYY-MM-DD HH:mm:ss') : void 0,
						odate: lastOrderTime ? dayjs(new Date(lastOrderTime)).format('YYYY-MM-DD HH:mm:ss') : void 0,
						page_num: state?.pagination?.page,
						page_size: state?.pagination?.size,
						orno: _formData?.orno ? _formData?.orno : undefined,
						itemNameAllLike: _formData?.itemNameAllLike ? _formData?.itemNameAllLike : undefined,
						orderDeliveryInfoCodeAllLike: _formData?.orderDeliveryInfoCodeAllLike
							? _formData?.orderDeliveryInfoCodeAllLike
							: undefined,
						vehicleLicenseNoAllLike: _formData?.vehicleLicenseNoAllLike
							? _formData?.vehicleLicenseNoAllLike
							: undefined,
						warehouseCode: _formData?.warehouseCode ? _formData?.warehouseCode : undefined,
						dispatchDateStart: dispatchDateStart
							? `${dayjs(new Date(dispatchDateStart)).format('YYYY-MM-DD')}' 00:00:00'`
							: void 0,
						dispatchDateEnd: dispatchDateEnd
							? `${dayjs(new Date(dispatchDateEnd)).format('YYYY-MM-DD')}' 23:59:59'`
							: void 0,
						inputTimeStart: inputTimeStart
							? `${dayjs(new Date(inputTimeStart)).format('YYYY-MM-DD')}' 00:00:00'`
							: void 0,
						inputTimeEnd: inputTimeEnd
							? `${dayjs(new Date(inputTimeEnd)).format('YYYY-MM-DD')}' 23:59:59'`
							: void 0
					}
					const getDownloadBillingKey =
						user?.customerType === 1 ? getDownloadCustomerBillingKey : getDownloadSaleBillingKey
					getDownloadBillingKey(params)
						.then(res => {
							const { data: key } = res
							console.log(res)
							getDownloadProgress(key, resolve, reject)
						})
						.catch(() => {
							reject()
						})
				})
			} else {
				message.warning('暂无数据可以导出')
				reject()
			}
		})
	}

	const { timeRemain, loading, disabled, onStart } = useCountDown({ onRequest: onExport })

	const getDownloadProgress = useMemoizedFn(async (key: string, resolve, reject) => {
		downTimer = setTimeout(async () => {
			try {
				let { data } = await getDownloadProgressManager()
				if (data.percentage == 100) {
					resolve()
					clearTimeout(downTimer)
					//根据uniqueIds唯一标识下载文件
					data.uniqueIds?.map(async (ids: string) => {
						let res = await getDownloadBillingFile(ids)
						console.log(res)
						try {
							const { data, headers } = res
							const blob = new Blob([data])
							const url = window.URL.createObjectURL(blob)
							const a = document.createElement('a')
							a.href = url
							a.download = headers?.filename
								? decodeURIComponent(headers?.filename)
								: `开单明细报表.${dayjs(headers?.date ?? '').format('YYYY-MM-DD HH:mm:ss')}.xlsx`
							a.click()
							a.remove()
						} catch (error) {
							message.error(`导出发生错误、请联系管理员`)
							console.log(error)
						}
					})
				} else {
					getDownloadProgress(key, resolve, reject)
				}
			} catch (e) {
				console.log(e)
				reject()
			}
		}, 1000)
	})

	const init = () => {
		let customer: {
			label: string
			value: string
		}[] = []
		getCustomerList().then(({ data }) => {
			customer = data.map((item: { customerName: string; ofbp: string; label?: string; value: string }) => {
				return {
					label: `${item.customerName}-${item.ofbp}`,
					value: item.ofbp
				}
			})
			setCustomerList(customer)
			setIsFinish(true)
		})
	}

	useEffect(() => {
		init()
	}, [])

	const onRequest = (values: Partial<Params>) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>(async (resolve, reject) => {
			// 关闭loading方法
			const setDefaultLoading = () => {
				setState({
					loading: false,
					export: {
						loading: false
					}
				})
			}
			setState({
				loading: true,
				total: 0,
				pagination: {
					page: values?.page,
					size: values?.size
				},
				export: {
					loading: true
				}
			})
			const [beginOrderTime, lastOrderTime] = values?.orderTime ?? []
			const [dispatchDateStart, dispatchDateEnd] = values?.dispatchDate ?? []
			const [inputTimeStart, inputTimeEnd] = values?.inputTime ?? []
			const endParams = {
				item: values?.item ? values?.item : undefined,
				odate: lastOrderTime ? dayjs(new Date(lastOrderTime)).format('YYYY-MM-DD HH:mm:ss') : void 0,
				odats: beginOrderTime ? dayjs(new Date(beginOrderTime)).format('YYYY-MM-DD HH:mm:ss') : void 0,
				ofbp: values?.ofbp,
				page_num: values?.page,
				page_size: values?.size,
				orno: values?.orno ? values?.orno : undefined,
				itemNameAllLike: values?.itemNameAllLike ? values?.itemNameAllLike : undefined,
				orderDeliveryInfoCodeAllLike: values?.orderDeliveryInfoCodeAllLike
					? values?.orderDeliveryInfoCodeAllLike
					: undefined,
				vehicleLicenseNoAllLike: values?.vehicleLicenseNoAllLike ? values?.vehicleLicenseNoAllLike : undefined,
				warehouseCode: values?.warehouseCode ? values?.warehouseCode : undefined,
				dispatchDateStart: dispatchDateStart
					? `${dayjs(new Date(dispatchDateStart)).format('YYYY-MM-DD')}' 00:00:00'`
					: void 0,
				dispatchDateEnd: dispatchDateEnd
					? `${dayjs(new Date(dispatchDateEnd)).format('YYYY-MM-DD')}' 23:59:59'`
					: void 0,
				inputTimeStart: inputTimeStart
					? `${dayjs(new Date(inputTimeStart)).format('YYYY-MM-DD')}' 00:00:00'`
					: void 0,
				inputTimeEnd: inputTimeEnd ? `${dayjs(new Date(inputTimeEnd)).format('YYYY-MM-DD')}' 23:59:59'` : void 0
			}
			const getList = user?.customerType === 1 ? ManagerCustomerList : saleComnapyList
			// 如果没有客户，则不调用接口查询
			if (endParams?.ofbp || user?.customerType !== 1) {
				getList(endParams)
					.then(({ data }) => {
						setState({
							loading: false,
							total: data.totalNum,
							pagination: {
								page: endParams?.page_num,
								size: endParams?.page_size
							},
							export: {
								loading: false
							}
						})
						resolve({ records: data?.orderBillingDetailDTOList, total: data.totalNum })
					})
					.catch(reject)
					.finally(() => {
						setDefaultLoading()
					})
			} else {
				setDefaultLoading()
				resolve({ records: [], total: 0 })
			}
		})
	}

	const tableDom = useMemo(() => {
		const actions = [
			{
				type: 'primary',
				src: `${location.pathname}/export`,
				loading: loading || state?.export?.loading,
				disabled: disabled,
				text: `导出${timeRemain}`,
				onClick: onStart
			}
		]
		return (
			<Spin spinning={!isFinish} size="large" tip="正在加载中、请稍候...">
				{isFinish === true ? (
					<TableRender
						actions={actions}
						columns={columns}
						ref={form}
						query={{ properties: formInputList(customerList, user?.customerType) }}
						scroll={{ x: 3000 }}
						onRequest={onRequest}
					/>
				) : (
					<></>
				)}
			</Spin>
		)
	}, [isFinish, timeRemain, loading, state?.export?.loading, disabled])

	return <div style={{ height: '100%', width: '100%' }}>{tableDom}</div>
}
export default Index
