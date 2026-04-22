import { CheckOutlined, CloseOutlined, DownOutlined, RightOutlined, UpOutlined } from '@ant-design/icons'
import { Descriptions, Form, Modal, Table, Tooltip } from '@shared/deps/antd'
import { useState, useEffect, useRef, useMemo } from '@shared/deps/react'
import modules from './index.module.scss'
import TitleBar from '@/components/title-bar'
import OverLine from '@/components/overLine'
import { useBoolean } from '@/hooks'
import Timeline from './timeline'
import { getSendOrderLogisticsList, uploadManufacturerDeliveryLetter } from '@/api/order-mangement/delivery/index'
import { getShowByValue } from '@shared/src/views/consult-technology/product-selection/config'
import LogisticsModal from './modal'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { getBtnJurisdiction } from '@/utils/common'
import { Button, message } from 'antd/lib'
import InlineUploadSecond from '@/views/second-order-management/second-delivery/components/inline-upload-second'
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
	listType?: 'secondDelivery'
	getDetail: (params: { orderId?: number | undefined }) => void
}
export default function index(props: props) {
	const formRef = useRef<FormInstance>(null)
	const { trendData, detail, getDetail } = props
	const isSecondDelivery = useMemo(() => {
		return props?.listType === 'secondDelivery'
	}, [props?.listType])
	const [expand, setExpand] = useBoolean(false)
	const [open, setOpen] = useBoolean(false)
	const [list, setList] = useState<TList[]>([])
	const [loading, setLoading] = useState(false)
	const [currentItem, setCurrentItem] = useState<TList>()
	const [uploadAgain, setUploadAgain] = useState(false)
	useEffect(() => {
		console.log(detail)

		if (detail?.code) {
			getList()
		}
	}, [detail])

	// 获取列表
	const getList = async () => {
		let res: any = await getSendOrderLogisticsList({ orderDeliveryInfoCode: detail?.code ?? '' })
		let data = res?.data?.map((v: TList) => {
			v.allQty = v?.commodityModelList?.length
			v.commodityModelList = Array.from(new Set(v?.commodityModelList ?? []))
			return v
		})
		setList(data)
	}
	const schema = useMemo(
		() => ({
			type: 'object',
			column: 1,
			labelWidth: 0,
			displayType: 'row',
			properties: {
				sendFile: {
					widget: 'inlineUpload',
					extra: '可上传收货确认函文件，文件格式为doc .docx .pdf .jpg',
					rules: [{ required: true, message: '请上传厂家发货函' }],
					hidden: detail?.shippingFile?.ossUrl && !uploadAgain,
					props: {
						maxNum: 1,
						downLoad: true,
						showDownload: true,
						disabled: loading,
						// isTiled:true,
						singleMaxSize: 50,
						allMaxSize: 50,
						hiddenTips: true,
						multiple: false,
						accept: '.pdf,.doc,.docx,.jpg,.PDF,.DOC,.DOCX,.JPG'
					}
				},
				shippingFileShow: {
					widget: 'FileShow',
					type: 'html',
					hidden: !detail?.shippingFile?.ossUrl || uploadAgain,
					props: {
						file: detail?.shippingFile
							? [{ ...detail?.shippingFile, src: detail?.shippingFile?.ossUrl }]
							: [],
						uploadAgain: getBtnJurisdiction('/second-order-management/second-delivery/send-file-again')
							? () => {
									setUploadAgain(true)
							  }
							: null
					}
				},
				submitBtn: {
					type: 'html',
					fieldCol: 5,
					hidden: detail?.shippingFile?.ossUrl && !uploadAgain,
					widget: 'submitBtn'
				}
			}
		}),
		[loading, detail, uploadAgain]
	)
	const submit = () => {
		formRef.current?.validateFields().then(async res => {
			setLoading(true)
			console.log(res, detail)
			// const formData = new FormData()
			// formData.append('file', res.sendFile?.[0]?.target?.files?.[0])
			// return
			let result = await uploadManufacturerDeliveryLetter(detail.id, {
				...res.sendFile?.[0],
				ossUrl: res.sendFile?.[0]?.src
			})
			// if(result.data)
			console.log(result)
			message.success('厂家发货函上传成功')
			getDetail({ orderId: detail.id })
			setUploadAgain(false)
			setLoading(false)
		})
	}
	const submitBtn = () => {
		return (
			<Button type="primary" loading={loading} onClick={submit}>
				提交
			</Button>
		)
	}

	return (
		<div className={modules.record}>
			{/* 满足两个条件：1.发货单状态 = 已完成 2、发货单关联的订单类型 = 二类订单 */}
			{isSecondDelivery && (
				<div>
					<TitleBar label={<span style={{ fontWeight: 600 }}>收货信息</span>}></TitleBar>
					<Descriptions>
						{detail?.deliveryStatus === 17 && (
							<Descriptions.Item
								styles={{
									label: {
										// color: '#9D9D9D',
										justifyContent: 'right',
										width: 120,
										lineHeight: '32px'
									}
								}}
								label={'收货确认函'}
							>
								{/* {getShowByValue(`[{"fileName":"111111.pdf","fileUrl":"https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2024-07-16/a3a76b47ee854abda5899c52dc1a30c6.111111.pdf"}]`)} */}
								{detail?.receiptConfirmationFile ? (
									<div style={{ marginTop: '6px', width: '100%' }}>
										<FileShow
											file={JSON.parse(detail?.receiptConfirmationFile)?.map(
												(v: { fileName: any; fileUrl: any }) => ({
													...v,
													name: v.fileName,
													src: v.fileUrl
												})
											)}
										></FileShow>
									</div>
								) : (
									'--'
								)}
							</Descriptions.Item>
						)}
						{![84, 23].includes(detail?.deliveryStatus) &&
							getBtnJurisdiction('/second-order-management/second-delivery/factory-send-file') && (
								<Descriptions.Item
									styles={{
										label: {
											// color: '#9D9D9D',
											justifyContent: 'right',
											width: 120,
											lineHeight: '32px'
										}
									}}
									label={'厂家发货函'}
								>
									<FormRender
										style={{ width: '400px' }}
										ref={formRef}
										widgets={{ submitBtn, FileShow }}
										schema={schema as Schema}
									></FormRender>
								</Descriptions.Item>
							)}
					</Descriptions>
				</div>
			)}
			<div style={{ position: 'relative' }}>
				<TitleBar label={<span style={{ fontWeight: 600 }}>物流轨迹</span>}></TitleBar>
				<div className={modules.open} onClick={expand ? setExpand.off : setExpand.on}>
					{expand ? '收起' : '展开'}（{list?.length}） {expand ? <UpOutlined /> : <DownOutlined />}{' '}
				</div>
				<div className={`${modules.box} ${expand ? modules.active : ''}`}>
					{list?.map((item, index) => (
						<div
							className={modules.item}
							onClick={() => {
								setCurrentItem(item)
								setOpen.on()
							}}
							key={index}
						>
							<p>发运单：</p>
							<div className={modules['item-head']}>
								<OverLine overLine={1}>{item?.waybillNum?.toString()}</OverLine>
								<i style={{ marginLeft: '8px' }}>
									{item?.nodeName && item?.nodeName.length > 6 ? (
										<Tooltip
											placement="topLeft"
											title={item?.nodeName ?? ''}
											color="#fff"
											styles={{ body: { color: '#333' } }}
										>
											<i>{item?.nodeName?.slice(0, 6)}...</i>
										</Tooltip>
									) : (
										item?.nodeName ?? ''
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
			</div>

			<TitleBar label={<span style={{ fontWeight: 600 }}>发货单轨迹</span>}></TitleBar>
			<div className={modules.body}>
				<Timeline trendData={trendData}></Timeline>
			</div>
			{open && <LogisticsModal item={currentItem} open={open} onClose={() => setOpen.off()} />}
		</div>
	)
}
