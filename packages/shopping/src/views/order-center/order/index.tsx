import React, { ChangeEvent, ReactNode, useEffect, useRef, useState } from '@shared/deps/react'
import { useLocation, useNavigate } from 'react-router-dom'
import FormRender from '@/components/form-render'
import type { FormInstance, Schema } from '@shared/deps/form-render'
import { Button, PaginationProps, Tabs, message } from '@shared/deps/antd'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import modules from './index.module.scss'
import ReactBus from '@/utils/react-bus'
import { schemaSearch, tabColumns } from './config'
import type { orderColumns } from './config'
import { businessCancelFinanceCheck, checkCancelDirectly, getOrderList } from '@/api/order'
import { getBtnJurisdiction, getDictDetails } from '@/utils/common'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { orderCancel, orderDelete, orderPaymentCreate } from '@/api/order/detail'
import store from '@/store'
import MyModal, { ModalState } from './components/my-modal'
import { ObjectMapStructure } from '@/utils/dict.handler'
import Progress from '@/views/approval/components/progress'
import dayjs from '@shared/deps/dayjs'
import { checkOrderCancelDirectly } from '@/api/cancel-order'
import TableConfig from '@/components/table-config'

type SearchProps = {
	current?: number
	size?: number
}
type LocationState = {
	search: {
		orderStatusList?: string[]
		codeLike?: string
		orderType?: string
		customerName?: string
		createdName?: string
		createdTime?: string[]
		approvalPassTime?: string[]
	}
	tabKey?: string
	pageSize: number
	current: number
	total: number
	loading: boolean
}

const dict = await getDictDetails(
	'order_source,order_status,order_type,order_substate,order_product_line,finance_wallet_account_type,order_cancel_apply_status,order_info_cancel_refund_status',
	false,
	ObjectMapStructure
)
console.log(dict)
const { APP_ENV } = store.getState().counter
const tabsConf = [
	{
		label: `标准订单`,
		key: '1',
		permission: getBtnJurisdiction('/order-center/order/standard-order')
	},
	{
		label: `非标订单`,
		key: '2',
		permission: getBtnJurisdiction('/order-center/order/no-standard-order')
	},
	{
		label: `月计划订单`,
		key: '3',
		permission: getBtnJurisdiction('/order-center/order/month-order')
	},
	{
		label: `二类订单`,
		key: '4',
		permission: getBtnJurisdiction('/order-center/order/second-order')
	},
	{
		label: `专用工具订单`,
		key: '5',
		permission: getBtnJurisdiction('/order-center/order/special-tool-order')
	},
	{
		label: `工程辅材订单`,
		key: '6',
		permission: getBtnJurisdiction('/order-center/order/engineer-auxiliary-order')
	}
]
export default function index() {
	const formRef = useRef<FormInstance>(null)
	const navigate: any = useNavigate()
	const [progressState, setProgressState] = useSetState({
		open: false,
		processInstanceId: '',
		status: 0
	})

	const [modalData, setModalData] = useSetState<ConfirmProps>({
		title: '',
		description: '',
		visible: false
	})
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	})
	const [tableData, setTableData] = useState<orderColumns[]>([])

	const { state: HistoryState } = useLocation() as { state: LocationState }
	const [pageOption, setPageOption] = useSetState<LocationState>({
		search: {
			orderStatusList: [],
			codeLike: '',
			orderType: tabsConf?.find(v => v.permission)?.key ?? '',
			customerName: '',
			createdName: '',
			approvalPassTime: undefined,
			createdTime: undefined
		},
		tabKey: '',
		current: 1,
		pageSize: 10,
		total: 0,
		loading: false
	})
	const [flag, setFlag] = useState(true)

	const formMount = () => {
		if (tabsConf.findIndex(v => v.permission) === -1) {
			return
		}
		setFlag(false)
		if (HistoryState) {
			setPageOption({
				...HistoryState,
				search: {
					...HistoryState.search,
					orderType:
						tabsConf.findIndex(v => v.key == HistoryState.search?.orderType && v.permission) > -1
							? HistoryState.search?.orderType
							: tabsConf?.find(v => v.permission)?.key
				}
			})
			formRef.current?.setValues({
				...HistoryState?.search
			})
		} else {
			getList()
		}
	}
	useEffect(() => {
		if (flag) return
		getList()
	}, [pageOption.search, pageOption.current, pageOption.pageSize])

	const onReset = () => {
		formRef.current?.resetFields()
		new Promise<void>(e => e()).then(async () => {
			setPageOption({
				search: {
					orderStatusList: [],
					codeLike: '',
					customerName: '',
					createdName: '',
					createdTime: undefined,
					approvalPassTime: undefined,
					orderType: pageOption.search.orderType
				},
				loading: false,
				pageSize: 10,
				current: 1
			})
		})
	}
	const onSearch = async () => {
		try {
			const search = (await formRef.current?.validateFields()) as unknown as {}
			setPageOption({
				current: 1,
				search: {
					...search,
					orderType: pageOption.search.orderType
				}
			})
		} catch {}
	}
	useEffect(() => {
		if (dict?.map && formRef?.current) {
			// const orderTypeSchema = formRef.current?.getSchemaByPath('orderType') as { props: object }
			formRef?.current?.setSchemaByPath('orderStatusList', {
				props: {
					options: dict.map.order_status.filter(
						(v: { label: string }) => !['部分付款', '已付款', '已接单'].includes(v.label)
					)
				}
			})
			formRef?.current?.setSchemaByPath('orderSource', {
				props: {
					options: dict.map?.order_source
				}
			})
			// formRef?.current?.setSchemaByPath('orderType', {
			// 	...orderTypeSchema,
			// 	props: { ...orderTypeSchema?.props, options: dict.map.order_type }
			// })
		}
	}, [dict, formRef.current])

	const getList = async () => {
		console.log(pageOption)

		ReactBus.$emit('update-sub-menu', pageOption)
		setPageOption({ loading: true })

		let { search } = pageOption
		console.log('获取列表数据', search)
		let params = {
			...search,
			orderStatusList: search?.orderStatusList,
			codeLike: search?.codeLike,
			orderType: search?.orderType,
			customerNameLike: search?.customerName,
			createdName: search?.createdName,
			beginCreatedTime: search?.createdTime ? dayjs(search?.createdTime[0] + ' 00:00:00').valueOf() : null,
			lastCreatedTime: search?.createdTime ? dayjs(search?.createdTime[1] + ' 23:59:59').valueOf() : null,
			beginApprovalPassTime: search?.approvalPassTime?.[0],
			lastApprovalPassTime: search?.approvalPassTime?.[1],
			page: pageOption.current,
			size: pageOption.pageSize
		}
		try {
			let res: any = await getOrderList(params)
			if (res.code === '00000') {
				setTableData(res.data.records)
			}
			setPageOption({ loading: false, total: res?.data?.total })
		} catch (error) {
			setPageOption({ loading: false })
		}
	}
	const searchBtnPage = () => {
		return (
			<div style={{ width: '100%' }}>
				<div style={{ display: 'flex', justifyContent: 'flex-end' }}>
					<Button type="primary" ghost onClick={onReset}>
						重置
					</Button>
					<Button
						type="primary"
						htmlType="submit"
						loading={pageOption.loading}
						style={{ marginLeft: 16 }}
						onClick={onSearch}
					>
						查询
					</Button>
				</div>
			</div>
		)
	}

	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
		setPageOption({
			loading: true,
			pageSize: size,
			current
		})
	}
	// 查看详情
	const seeDetail = (e: orderColumns) => {
		console.log(e)
		if (getBtnJurisdiction('/order-center/order/detail')) {
			navigate('/order-center/order/detail', { state: { id: e.id } })
		}
		// window.history.pushState({id: e.id},'','http://localhost:1500/order/detail')
	}
	const goApprove = (e: any) => {
		const { id, processInstanceId } = e
		navigate('/order-center/order/approve', { state: { id, processInstanceId } })
	}
	// 取消订单
	const cancelOrder = useMemoizedFn(async (e: orderColumns) => {
		console.log(e)
		let { search } = pageOption
		let { orderType } = search
		let { data } = await checkCancelDirectly(e.id)

		if (data) {
			setModalData({
				visible: true,
				title: '取消确认',
				width: 360,
				description: (
					<>
						<div style={{ fontWeight: 'bold' }}>取消订单</div>
						<div style={{ fontWeight: 'normal', padding: '8px 0' }}>取消后，订单将失效，不可用</div>
					</>
				),
				warningMsg: '请确认，是否继续？',
				footer: [
					<>
						<Button type="primary" ghost onClick={() => setModalData({ visible: false })}>
							我再想想
						</Button>
						<Button
							style={{ borderColor: 'red', color: 'red' }}
							loading={modalData?.loading}
							onClick={() => goCancle(e.id)}
						>
							取消订单
						</Button>
					</>
				]
			})
		} else {
			let { data } = await businessCancelFinanceCheck(e.id)
			console.log(data)
			if (data.checkResult) {
				navigate('/order-center/order/cancel-detail', {
					state: { isEdit: false, orderType: e.orderType, id: e.id, orderInfoCode: e.code }
				})
			} else {
				setModal_obj({
					open: true,
					title: '操作失败',
					closeButtonProps: { show: false },
					okButtonProps: { value: '确定' },
					contTxt: {
						title: '操作失败',
						txt: data.failReason,
						warn: '无法操作，请进行检查！'
					},
					onOk: () => {
						setModal_obj({ open: false })
					}
				})
			}
		}
	})
	const goCancle = async (id: number) => {
		setModalData({
			footer: [
				<>
					<Button type="primary" ghost onClick={() => setModalData({ visible: false })}>
						我再想想
					</Button>
					<Button style={{ borderColor: 'red', color: 'red' }} loading={true}>
						取消订单
					</Button>
				</>
			]
		})
		try {
			// let res: any = await orderCancel(id)
			let res: any = await checkOrderCancelDirectly(id)
			if (res.code === '00000') {
				setModalData({ visible: false, loading: false })
				message.success('订单取消成功')
				getList()
			}
		} catch (err: any) {
			console.log(err)

			setModalData({ visible: false, loading: false })
			if (err?.response?.data?.popupType == 1) return
			setModalData({
				visible: true,
				title: '操作失败',
				width: 360,
				description: (
					<>
						<div style={{ fontWeight: 'bold' }}>取消订单</div>
						<div style={{ fontWeight: 'normal', padding: '8px 0' }}>{err?.response?.data?.msg}</div>
					</>
				),
				warningMsg: '操作失败，请检查！',
				footer: [
					<>
						<Button type="primary" onClick={() => setModalData({ visible: false })}>
							确认
						</Button>
					</>
				]
			})
		}
	}
	const goPay = async (key: string, orderId: number) => {
		orderPaymentCreate({
			callbackType: 1,
			orderInfoId: orderId,
			selectedPaymentAccountType: key
		})
			.then((res: any) => {
				if (res.code == '00000' && res.data.createResult) {
					window.open(res.data?.preTradeUrl?.cashierUrlOfPC + '&ticket=' + res.data?.preTradeUrl?.ticket)
				}
			})
			.catch(err => {
				if (err?.response?.data?.popupType == 1) return

				setModal_obj({
					open: true,
					title: '操作失败',
					closeButtonProps: { show: false },
					okButtonProps: { value: '查看订单' },
					contTxt: {
						title: '跳转收银台',
						txt: err?.response?.data?.msg,
						warn: '操作失败，请检查！'
					},
					onOk: () => {
						setModal_obj({ open: false })
						navigate('/order-center/order/detail', { state: { id: orderId } })
					}
				})
			})
	}
	const editOrder = (e: orderColumns) => {
		console.log('去修改订单', e)
		let url = e.reOrder ? '/order-center/order/create' : '/order-center/order/edit'
		navigate(url, {
			state: {
				isEdit: true,
				reOrder: e?.reOrder,
				isDraft: e.orderStatus == 92,
				orderType: e.orderType,
				id: e.id,
				placeOrderType: e.customerArchivesId ? 2 : 1
			}
		})
	}

	const approvalModal = (e: orderColumns) => {
		console.log('审批进度', e)
		setProgressState({
			open: true,
			processInstanceId: e.processInstanceId ?? '',
			status: 0
		})
	}
	const delOrder = async (e: orderColumns) => {
		console.log(e)
		let { data } = await orderDelete(e.id)
		if (data) {
			message.success('删除成功！')
			getList()
		}
	}
	const typeConf = {
		查看: {
			func: seeDetail,
			permission: getBtnJurisdiction('/order-center/order/detail')
			// func: editOrder
		},
		审批: {
			func: goApprove,
			permission: getBtnJurisdiction('/order-center/order/approve')
		},
		支付: {
			func: goPay,
			permission: getBtnJurisdiction('/order-center/order/pay')
		},
		取消订单: {
			func: cancelOrder,
			permission: getBtnJurisdiction('/order-center/order/cancel')
		},
		修改订单: {
			func: editOrder,
			permission: getBtnJurisdiction('/order-center/order/edit')
		},
		审批进度: {
			func: approvalModal,
			permission: getBtnJurisdiction('/order-center/order/approve-progress')
		},
		删除: {
			func: delOrder,
			permission: getBtnJurisdiction('/order-center/order/delete'),
			showPopconfirm: true,
			color: '#ff4d4f'
		},
		再来一单: {
			func: editOrder,
			permission: getBtnJurisdiction('/order-center/order/edit')
		}
	}

	return (
		<div className={modules['product-auth']}>
			<FormRender
				ref={formRef}
				className={modules['header-search']}
				schema={schemaSearch(pageOption?.search?.orderType ?? '')}
				onMount={formMount}
				widgets={{ searchBtnPage }}
			/>
			<div style={{ borderTop: '1px solid #f0f0f0', marginBottom: '16px' }}></div>
			<Tabs
				activeKey={pageOption.search.orderType}
				onChange={e => {
					console.log(e)
					setPageOption({
						search: {
							...pageOption.search,
							orderType: e
						},
						tabKey: e,
						current: 1
					})
				}}
				items={tabsConf.filter(v => v.permission)}
			/>
			<TableConfig
				className="product-table"
				columns={tabColumns({ seeDetail, typeConf, goPay }, dict, pageOption.search.orderType ?? '')}
				dataSource={tableData}
				tableId={pageOption.search.orderType}
				scroll={{ x: 1600 }}
				loading={pageOption.loading}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: pageOption.pageSize,
					current: pageOption.current,
					total: pageOption.total,
					showTotal: () => `共 ${pageOption.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: onPaginationChange
				}}
				rowKey={record => record.id}
			/>
			<ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })}></ConfirmModal>
			<MyModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				{...modal_obj}
			></MyModal>
			<Progress
				open={progressState.open}
				processInstanceId={progressState.processInstanceId}
				onClose={() => setProgressState({ open: false })}
			/>
		</div>
	)
}
