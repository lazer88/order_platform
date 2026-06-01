import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useRef, useMemo, useState } from '@shared/deps/react'
import { Space, Tooltip, Button, message, Modal } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { downloadFileFromStream, downloadFileFromUrl, getBtnJurisdiction, getDictInfo, toPrice } from '@/utils/common'
import type { ColumnsType } from '@shared/deps/antd'

import { ExclamationCircleFilled, CloseCircleFilled } from '@ant-design/icons'
import {
	deliveryInfoPage,
	secondCategoryPageList,
	downloadDeliveryLetterToZip,
	downloadDeliveryLetter,
	uploadManufacturerDeliveryLetter,
	pushSccData
} from '@/api/order-mangement/delivery'
import OverLine from '@/components/overLine'
import { STRUCTURE } from '@/utils/dict.handler'
import { isNumber } from '@shared/deps/lodash'
import { DELIVERY_PERMISSION_URL, ORDER_PERMISSION_URL } from './components/const'
import Progress from '@/views/approval/components/progress'
import TableRender, { TableRefProps } from '@/components/table-render'
import { cancelApplyStatusColor, refundStatusColor } from '../cancel-delivery/config'
import AuthWrapper from '@/components/auth-wrapper'
import detail from './cancel-approve'
import { DataType, getColumns, getSchema } from './config'
import Btn from '@/views/second-order-management/second-delivery/components/btn'
import FormRender, { FormInstance } from '@/components/form-render'

let dict = await getDictInfo(
	'order_delivery_status,order_delivery_info_type,order_delivery_method,order_type,order_delivery_type,order_delivery_refund_supplement_status,order_delivery_cancel_refund_status,order_delivery_cancel_apply_status,order_delivery_cancel_status,order_delivery_receipt_file_status,order_billing_status',
	false,
	STRUCTURE.OBJECT_MAP
)

// 发货单状态颜色
export const orederStatusColor = (status: number | string) => {
	const obj: { [key: number | string]: string } = {
		17: '#45af2e', //已完成
		22: '#F3B617', // 审批中
		23: '#f03c3c', //已驳回
		24: '#F1761C', // 已通过
		77: '#503FA6', // 待付款
		80: '#503fa6', // 待发货
		81: '#f3b617', // 部分发货
		82: '#f1761c', // 已发货
		83: '#f3b617', // 部分签收
		84: '#B0AEB9', // 已取消
		121: '#F3B617', //部分付款
		122: '#F1761C', // 已付款
		123: '#503FA6', // 待审批
		163: '#B0AEB9' // 取消处理中
	}
	return obj[status]
}
// 收货函状态
export const receiptFileStatusColor: Record<number, string> = {
	1: '#F3B617', // 待上传
	2: '#503FA6', // 审批中
	3: '#F03C3C', // 被驳回
	4: '#45AF2E' // 已确认
}
const isNotShowList = ['发货单类型', '订单类型', '配送类型', '销售单号']

export default function index(props: { listType?: 'secondDelivery' }) {
	const { listType } = props
	const endListType = useMemo(() => {
		return listType === 'secondDelivery' ? listType : 'normalDelivery'
	}, [listType])
	const isSecondDelivery = useMemo(() => {
		return endListType === 'secondDelivery'
	}, [endListType])
	const formHeader = useRef<TableRefProps>(null)
	const formRef = useRef<FormInstance>(null)
	const btnRef = useRef<any>(null)
	const navigate: any = useNavigate()
	const [modal_obj, setModal_obj] = useSetState({
		open: false,
		loading: false
	})
	const [processValue, setProcessValue] = useSetState({
		open: false,
		status: 0,
		processInstanceId: ''
	})
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<DataType[]>([])

	const ActionListRoute: Record<string, { key: string; link: string }> = {
		查看: {
			key: 'look',
			link: `${DELIVERY_PERMISSION_URL?.[endListType]}/look`
		},
		审批: {
			key: 'approve',
			link: '/order-management/delivery/approve'
		},
		审批进度: {
			key: 'progress',
			link: ''
		},
		取消审批单: {
			key: 'cancel-approve',
			link: '/order-management/delivery/cancel-approve'
		},
		下载发货函: {
			key: 'download-receipt',
			link: ''
		},
		上传厂家发货函: {
			key: 'factory-send-file',
			link: ''
		},
		导入发运信息: {
			key: 'lead',
			link: ''
		},
		推送到SCC: {
			key: 'push-scc',
			link: ''
		}
	}
	const handleBatchDownload = async () => {
		if (selectedRows.length <= 1) {
			message.warning('请至少选择两个发货单进行批量下载')
			return
		}
		if (selectedRows.length > 20) {
			message.warning('单次最大可选择20个发货单进行批量下载')
			return
		}
		const allHaveBilling = selectedRows.every(row =>
			row?.billingStatus ? dict?.order_billing_status?.[row?.billingStatus] === '已开单' : false
		)
		if (!allHaveBilling) {
			message.warning('仅当选择的发货单全部是处于 已开单时展现')
			return
		}

		try {
			const ids = selectedRows.map(row => {
				return row.id
			})
			const res = await downloadDeliveryLetterToZip(ids)

			const link = document.createElement('a')
			link.href = URL.createObjectURL(res.data)
			link.download = `发货函_${dayjs().format('YYYYMMDDHHmmss')}.zip`
			link.click()
		} catch (error) {
			console.error(error)
			message.error('下载失败')
		}
	}

	const handleDownloadDeliveryLetter = async (record: DataType) => {
		try {
			let { data, headers } = await downloadDeliveryLetter(record.id)

			downloadFileFromStream(
				data,
				headers?.['content-disposition']
					? decodeURIComponent(headers['content-disposition'].split('=')[1])
					: `发货函${dayjs().format('YYYYMMDDHHmmss')}.xls`
			)
		} catch (error) {
			console.error(error)
			message.error('下载失败')
		}
	}
	//上传厂家发货函
	const uploadFactorySendFile = useMemoizedFn((record: DataType) => {
		console.log(record)
		setUploadData({
			orderDeliveryInfoId: record.id,
			code: record?.code
		})
		setModal_obj({ open: true })
	})
	const [uploadData, setUploadData] = useState<{
		orderDeliveryInfoId: number
		code: string
	}>()
	// 导入发运信息
	const importSendData = useMemoizedFn((record: DataType) => {
		console.log(btnRef)
		setUploadData({
			orderDeliveryInfoId: record.id,
			code: record?.code
		})
		btnRef?.current?.importSendData()
	})

	const handlePushScc = (record: any) => {
		Modal.confirm({
			title: '请确认是否推送到SCC采购系统',
			icon: <ExclamationCircleFilled style={{ color: '#faad14' }} />,
			content: <span style={{ color: '#ff4d4f' }}>发货单开单数据将推送到SCC，请确认操作</span>,
			okText: '继续',
			cancelText: '取消',
			onOk: async () => {
				try {
					const res = await pushSccData(record.id)
					if (res?.code === '00000') {
						message.success('推送成功')
						formHeader.current?.tableInit()
					} else {
						Modal.confirm({
							title: '推送失败',
							icon: <CloseCircleFilled style={{ color: '#ff4d4f' }} />,
							content: <span style={{ color: '#8c8c8c' }}>{res?.msg}</span>,
							okText: '继续',
							cancelText: '取消',
							okButtonProps: { type: 'primary' }
						})
					}
				} catch (err: any) {
					if (err?.response?.data?.popupType == 2 || err?.popupType == 2) {
						Modal.confirm({
							title: '推送失败',
							icon: <CloseCircleFilled style={{ color: '#ff4d4f' }} />,
							content: <span style={{ color: '#8c8c8c' }}>{err?.response?.data?.msg || err?.msg}</span>,
							okText: '继续',
							cancelText: '取消',
							okButtonProps: { type: 'primary' }
						})
					}

				}
			}
		})
	}

	const uploadFile = () => {
		console.log('调用接口')
		formRef?.current?.validateFields().then(async res => {
			console.log(res)
			if (!uploadData?.orderDeliveryInfoId) return
			setModal_obj({ loading: true })
			let result = await uploadManufacturerDeliveryLetter(uploadData?.orderDeliveryInfoId, {
				...res.filelist?.[0],
				ossUrl: res.filelist?.[0]?.src
			})
			console.log(result)
			message.success('厂家发货函上传成功')
			setModal_obj({ loading: false, open: false })
			formHeader?.current?.tableInit()
		})
	}
	const onRequest = (values: Partial<any>) => {
		return new Promise<{ records: Partial<DataType>[]; total: number }>((resolve, reject) => {
			const { plannedDeliveryTime, ...rest } = values
			const params = {
				...rest,
				plannedDeliveryTimeStart: plannedDeliveryTime?.length
					? new Date(plannedDeliveryTime[0] + ' 00:00:00').getTime()
					: null,
				plannedDeliveryTimeEnd: plannedDeliveryTime?.length
					? new Date(plannedDeliveryTime[1] + ' 23:59:59').getTime()
					: null,
				plannedDeliveryTime: null
			}
			if (isSecondDelivery) {
				secondCategoryPageList(params)
					.then(({ data }) => {
						resolve(data)
					})
					.catch(reject)
			} else {
				deliveryInfoPage(params)
					.then(({ data }) => {
						resolve(data)
					})
					.catch(reject)
			}
		})
	}

	return (
		<>
			<TableRender
				ref={formHeader}
				query={{ properties: getSchema(isSecondDelivery) }}
				columns={
					isSecondDelivery
						? getColumns({
							endListType,
							setProcessValue,
							navigate,
							handleDownloadDeliveryLetter,
							listType,
							isSecondDelivery,
							ActionListRoute,
							uploadFactorySendFile,
							importSendData,
							handlePushScc
						}).filter(item => !(item.title && isNotShowList.includes(String(item.title))))
						: getColumns({
							endListType,
							setProcessValue,
							navigate,
							handleDownloadDeliveryLetter,
							listType,
							isSecondDelivery,
							ActionListRoute,
							uploadFactorySendFile,
							importSendData,
							handlePushScc
						})
				}
				scroll={{ x: 2000 }}
				onRequest={onRequest}
				rowSelection={
					isSecondDelivery
						? {
							selectedRowKeys,
							onChange: (keys: React.Key[], rows: DataType[]) => {
								setSelectedRowKeys(keys)
								setSelectedRows(rows)
							},
							getCheckboxProps: (record: DataType) => ({
								disabled: record?.billingStatus
									? dict?.order_billing_status?.[record?.billingStatus] !== '已开单'
									: true
							})
						}
						: undefined
				}
				actions={
					isSecondDelivery &&
					selectedRows?.length > 1 && (
						<AuthWrapper
							permissionId={`${DELIVERY_PERMISSION_URL?.[endListType]}/${ActionListRoute['下载发货函']?.key}`}
						>
							<Button type="primary" onClick={handleBatchDownload}>
								批量下载发货函
							</Button>
						</AuthWrapper>
					)
				}
			/>
			<Btn
				ref={btnRef}
				hidenBtn
				listType={listType}
				orderDeliveryInfoId={uploadData?.orderDeliveryInfoId}
				detail={{ code: uploadData?.code }}
			></Btn>
			<Modal
				title="上传厂家发货函"
				open={modal_obj.open}
				onCancel={() => setModal_obj({ open: false })}
				okButtonProps={{ loading: modal_obj.loading }}
				onOk={uploadFile}
			>
				<FormRender
					ref={formRef}
					schema={{
						type: 'object',
						column: 1,
						labelWidth: 100,
						displayType: 'row',
						colon: false,
						properties: {
							filelist: {
								title: '厂家发货函',
								widget: 'inlineUpload',
								extra: '可上传收货确认函文件，文件格式为doc .docx .pdf .jpg',
								rules: [{ required: true, message: '请上传厂家发货函' }],
								required: true,
								props: {
									maxNum: 1,
									downLoad: true,
									showDownload: true,
									// isTiled:true,
									singleMaxSize: 50,
									allMaxSize: 50,
									hiddenTips: true,
									multiple: false,
									accept: '.pdf,.doc,.docx,.jpg,.PDF,.DOC,.DOCX,.JPG'
								}
							}
						}
					}}
				/>
			</Modal>
			<Progress
				open={processValue?.open}
				// status={processValue?.status}
				processInstanceId={processValue?.processInstanceId}
				onClose={() =>
					setProcessValue({
						open: false
					})
				}
			/>
		</>
	)
}
