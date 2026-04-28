import {
	CheckOutlined,
	CloseOutlined,
	DownloadOutlined,
	DownOutlined,
	ExclamationCircleOutlined,
	RightOutlined,
	UpOutlined
} from '@ant-design/icons'
import { Button, message, Modal, Table, Tooltip, Typography } from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'
import recordIcon from '@/assets/images/icons/recordIcon.png'
import modules from './index.module.scss'
import dayjs from '@shared/deps/dayjs'
import TitleBar from '@/components/title-bar'
import OverLine from '@/components/overLine'
import { useBoolean } from '@/hooks'
import { ColumnsType } from '@shared/deps/antd'
import Timeline from './timeline'
import {
	getDetailList,
	getPageCommodityModel,
	getSendOrderLogisticsList,
	uploadDeliveryConfirmFile
} from '@/api/send-out-goods/send-order'
import { SetState, useSetState } from '@shared/deps/ahooks'
import NoData from '@/components/no-data'
import { deepCopy, downloadFileFromUrl, showStringByLength } from '@/utils/common'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import InlineUpload from '@/components/form-render/widgets/inline-upload'
import LogisticsModal from './modal'
import FileShow from '@/components/file-show'
type TTable = {
	commodityModel: string
	commodityQty: number
}
type TList = {
	carrierName?: string
	commodityModelList?: string[]
	nodeName?: string
	waybillNum?: number
	allQty?: number
}
type props = {
	trendData: any
	detail: any
	getDetail: () => void
	setDetail: SetState<any>
}
export default function index(props: props) {
	const { trendData, detail, getDetail, setDetail } = props
	console.log(trendData)
	const [showConfirmationFile, setShowConfirmationFile] = useState(false)
	const [expand, setExpand] = useBoolean(false)
	const [open, setOpen] = useBoolean(false)
	const [list, setList] = useState<TList[]>([])
	const [logisticsArr, setLogisticsArr] = useState([])
	const [currentItem, setCurrentItem] = useState<TList>()
	const [pageOption, setPageOption] = useSetState({
		total: 0,
		data: [],
		loading: false,
		page: 1,
		size: 10
	})
	const formRef = useRef<FormInstance>(null)
	const columns: ColumnsType<TTable> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 70,
			render: (text: string, record: any, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '型号',
			dataIndex: 'commodityModel',
			width: '250px'
		}
		// {
		// 	title: '数量',
		// 	dataIndex: 'commodityQty'
		// }
	]
	useEffect(() => {
		if (detail?.code) {
			getList()
		}
		// if (detail?.shippingFile) {
		// 	formRef.current?.setValueByPath('shippingFile', detail?.shippingFile ? [detail?.shippingFile] : [])
		// }
	}, [detail])
	useEffect(() => {
		if (currentItem?.waybillNum) getTableData(currentItem?.waybillNum!)
	}, [pageOption.page, pageOption?.size, currentItem])
	// 获取列表
	const getList = async () => {
		let res: any = await getSendOrderLogisticsList({ orderDeliveryInfoCode: detail?.code })
		let data = res?.data?.map((v: TList) => {
			v.allQty = v?.commodityModelList?.length
			v.commodityModelList = Array.from(new Set(v?.commodityModelList))
			return v
		})
		setList(data)
	}
	// 弹窗表格数据
	const getTableData = async (waybillNum: number) => {
		setPageOption({ loading: true })
		try {
			let res: any = await getPageCommodityModel({ waybillNum, page: pageOption?.page, size: pageOption?.size })
			setPageOption({
				total: res?.data?.total,
				loading: false,
				data: res?.data?.records
			})
		} catch (error) {
			setPageOption({ loading: false })
		}
	}
	// 弹窗右侧物流详情
	const getLogisticsDetail = async (waybillNum: number) => {
		let res: any = await getDetailList({ waybillNum })
		console.log(res)
		setLogisticsArr(
			res.data?.map((v: any) => ({
				...v,
				createdTime: v.arriveTime,
				trajectoryContent: v.nodeName
			}))
		)
	}
	// 重新上传
	const uploadAgain = () => {
		setDetail({ ...deepCopy(detail), receiptConfirmationFile: null })
		setShowConfirmationFile(true)
	}
	const receiptFileShow = () => {
		return (
			<div className={modules.receiptBox}>
				<div className={modules.title}>
					<div>
						{detail?.rejectReason && (
							<Tooltip title={detail?.rejectReason}>
								<ExclamationCircleOutlined style={{ color: '#F03C3C' }} />
							</Tooltip>
						)}{' '}
						收货确认函
					</div>
					{detail?.rejectReason && (
						<div className={modules.againUpload} onClick={uploadAgain}>
							点击重新上传
						</div>
					)}
				</div>
				{detail?.receiptConfirmationFile && (
					<div style={{ flex: 1 }}>
						<FileShow
							file={JSON.parse(detail?.receiptConfirmationFile)?.map(
								(v: { fileName: any; fileUrl: any }) => ({ ...v, name: v.fileName, src: v.fileUrl })
							)}
						></FileShow>
					</div>
				)}
			</div>
		)
	}
	const schema: Schema = {
		type: 'object',
		displayType: 'row',
		column: 3,
		colon: false,
		properties: {
			receiptConfirmationFile: {
				title: '收货确认函',
				type: 'array',
				widget: 'inlineUpload',
				hidden: detail?.deliveryStatus !== 82 && !showConfirmationFile,
				span: 6,
				extra: '可上传收货确认函文件，文件格式为doc .docx .pdf .jpg',
				props: {
					accept: '.pdf,.jpg,.doc,.docx',
					singleMaxSize: 50,
					singleDocumentMaxSize: 50,
					allMaxSize: 500,
					multiple: true,
					upName: '上传文件',
					uploadBeforeMsgTitle: '确认是否上传发货函',
					uploadBeforeMsg: `文件上传后，${
						showConfirmationFile ? '将再次触发收货函审批流程' : '该发货单将变为已签收，且需要总部审批收货函'
					}，你还要继续吗？`
				},
				rules: [{ required: true, message: '请上传收货确认函' }]
			},
			receiptFileShow: {
				type: 'html',
				hidden: !detail?.receiptConfirmationFile,
				// span: 8,
				widget: 'receiptFileShow'
			},
			shippingFile: {
				title: '厂家发货函',
				type: 'html',
				hidden: [84, 23].includes(detail?.deliveryStatus),
				widget: 'FileShow',
				props: {
					file: detail?.shippingFile?.ossUrl
						? [detail?.shippingFile]?.map(v => ({ ...v, src: v.ossUrl }))
						: []
				}
				// readOnly: true
			}
		}
	}

	const submit = () => {
		formRef.current?.validateFields().then(({ receiptConfirmationFile }) => {
			const fileArr = receiptConfirmationFile.map((i: { name: string; src: string }) => {
				return { fileName: i.name, fileUrl: i.src }
			})
			const params = {
				receiptConfirmationFile: JSON.stringify(fileArr),
				id: detail?.id
			}
			uploadDeliveryConfirmFile(params).then(({ data }) => {
				if (data) {
					setShowConfirmationFile(false)
					message.success('操作成功')
					getDetail()
				}
			})
		})
	}

	return (
		<div className={modules.record}>
			<div style={{ marginBottom: '16px' }}>
				{/* 工具辅材是6 为已开单的时候才展现 */}
				{(([4].includes(detail?.orderType) &&
					(detail?.deliveryStatus === 82 || ![84, 23].includes(detail?.deliveryStatus))) || ([6].includes(detail?.orderType) && detail?.billingStatus === 188) ||
					detail?.receiptConfirmationFile) && <TitleBar label="收货信息"></TitleBar>}

				{[4, 6].includes(detail?.orderType) && (
					<FormRender schema={schema} ref={formRef} widgets={{ receiptFileShow, FileShow }}></FormRender>
				)}
				{(([4].includes(detail?.orderType) && detail?.deliveryStatus === 82) || ([6].includes(detail?.orderType) && detail?.billingStatus === 188) || showConfirmationFile) && (
					<Button type="primary" style={{ marginLeft: '119px', marginBottom: '16px' }} onClick={submit}>
						提交
					</Button>
				)}
				{/* {detail?.receiptConfirmationFile && (
					<div style={{ marginLeft: '16px' }}>
						{JSON.parse(detail?.receiptConfirmationFile).map((i: { fileName: string; fileUrl: string }) => {
							return (
								<div
									key={i.fileUrl}
									style={{ marginBottom: '6px' }}
									onClick={() => {
										downloadFileFromUrl(i?.fileUrl, i.fileName || '')
									}}
								>
									<Typography.Link style={{ marginRight: '10px' }}>{i.fileName}</Typography.Link>
									<a>
										<DownloadOutlined />
									</a>
								</div>
							)
						})}
					</div>
				)} */}
			</div>

			<div style={{ position: 'relative' }}>
				<TitleBar label="物流轨迹"></TitleBar>
				<div className={modules.open} onClick={expand ? setExpand.off : setExpand.on}>
					{expand ? '收起' : '展开'}（{list.length}） {expand ? <UpOutlined /> : <DownOutlined />}
				</div>
			</div>
			<div className={`${modules.box} ${expand ? modules.active : ''}`}>
				{list?.map(item => (
					<div
						className={modules.item}
						onClick={() => {
							setCurrentItem(item)
							getLogisticsDetail(item?.waybillNum!)
							setOpen.on()
						}}
					>
						<p>发运单：</p>
						<div className={modules['item-head']}>
							<OverLine overLine={1}>{item?.waybillNum?.toString()}</OverLine>
							<i style={{ marginLeft: '8px' }}>
								{item?.nodeName && item?.nodeName?.length > 6 ? (
									<Tooltip
										placement="topLeft"
										title={item?.nodeName?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}
										color="#fff"
										styles={{
											body: { color: '#333' }
										}}
									>
										<i>{item?.nodeName?.slice(0, 6)}...</i>
									</Tooltip>
								) : (
									item?.nodeName
								)}
								<RightOutlined style={{ color: '#fff', lineHeight: '20px', fontSize: '12px' }} />
							</i>
						</div>
						<div className={modules['item-body']}>
							<div className={modules['item-body-left']}>
								<span>型号：</span>
								<div>
									<OverLine overLine={1}>{item?.commodityModelList?.join('/')}</OverLine>
								</div>
							</div>
							<span className={modules['item-body-right']}>
								共<i>{item?.commodityModelList?.length}</i>个型号
								<RightOutlined style={{ color: '#333', lineHeight: '20px', fontSize: '12px' }} />
							</span>
						</div>
						{/* <div className={modules['item-foot']}>
							<span>总数量：</span>
							<i>{item?.allQty}</i>
						</div> */}
					</div>
				))}
			</div>

			{!list?.length && <NoData style={{ height: '150px' }}></NoData>}

			<TitleBar label="发货单轨迹" style={{ marginTop: '64px' }}></TitleBar>
			<div className={modules.body}>
				<Timeline trendData={trendData}></Timeline>
			</div>
			{open && <LogisticsModal item={currentItem} open={open} onClose={() => setOpen.off()} />}
		</div>
	)
}
