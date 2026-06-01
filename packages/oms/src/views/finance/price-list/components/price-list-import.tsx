import { Button, Form, Modal, Radio, Select, Space, Steps, Typography } from '@shared/deps/antd'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { FC, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { dict, getImportSchema, IMPORT_TEMPLATE_FILE_NAME, PRICE_TYPE_ENUM, PRICE_TYPE_NAME } from '../config'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import FormRender, { FormInstance } from '@/components/form-render'
import InlineUpload from '@/components/form-render/widgets/inline-upload'
import UploadPrice from './upload-price'
import { DownloadOutlined } from '@ant-design/icons'
import { downloadFailRecord, getLineValue, getSuccessData, priceImport } from '@/api/finance/price-list'
import store from '@/store'
import { getCurrentOrgProductLine } from '@/api/system/monthly-plan'
import { CommodityItem, IImportInfo, IWholeData } from '../interface'
import { downloadFileFromStream } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { useNavigate } from 'react-router-dom'

interface IProps {
	open: boolean
	priceType: PRICE_TYPE_ENUM
	onClose: () => void
	importType?: number //  导入类型：1-基准价 2-二类基准价 3-政策价 4-指定价(按点位) 5-指定价(按价格) 6-返利价
	productLineValue?: number
	priceId?: number
	importData?: (data: any[]) => void //  导入数据后回调操作
}

const PriceListImport: FC<IProps> = ({
	open,
	priceType,
	onClose,
	importType,
	productLineValue,
	priceId,
	importData
}) => {
	const formRef = useRef<FormInstance>(null)
	const stepsRef = useRef<any>()
	const { user } = store.getState().counter
	const [produceLineOptions, setProductLineOptions] = useState<{ label: string; value: number }[]>([])
	const [productLineValueDisabled, setProductLineValueDisabled] = useState(false)
	const [butDisabled, setButDisabled] = useState(true)
	let wholeData = useRef<Omit<IWholeData, 'current'>>({
		productLineValue: 0,
		file: [],
		specifyType: '',
		totalNum: 0,
		successNum: 0,
		failNum: 0,
		failKey: '',
		successDataKey: ''
	}) // 全部数据
	const [importInfo, setImportInfo] = useSetState<IImportInfo>({
		totalNum: 0,
		successNum: 0,
		failNum: 0,
		failKey: '',
		successDataKey: '',
		current: 0
	})
	const navigate = useNavigate()
	const next = useMemoizedFn(() => {
		formRef.current?.validateFields().then(({ file, productLineValue, specifyType }) => {
			const formData = new FormData()
			formData.append('file', file[0]) // 文件
			formData.append('productLineValue', productLineValue)
			if (priceId) formData.append('priceId', priceId.toString())
			formData.append('importType', importType ? importType : specifyType)
			priceImport(formData).then(({ data }) => {
				wholeData.current = {
					...wholeData.current,
					file: file,
					productLineValue: productLineValue,
					specifyType: specifyType,
					...data
				}
				setImportInfo({ current: importInfo.current + 1, ...data })
			})
		})
	})

	const back = useMemoizedFn(() => {
		setImportInfo({ current: importInfo.current - 1 })
	})

	useEffect(() => {
		if (importInfo.current === 0) formRef.current?.setValues({ ...wholeData.current })
	}, [importInfo.current, formRef])

	const closeModal = () => {
		formRef.current?.resetFields()
		setImportInfo({ current: 0 })
		wholeData.current = {
			productLineValue: 0,
			file: [],
			specifyType: '',
			totalNum: 0,
			successNum: 0,
			failNum: 0,
			failKey: '',
			successDataKey: ''
		}
		onClose()
	}

	useEffect(() => {
		if (open) {
			formRef.current?.resetFields()
			getProductLine()
		}
	}, [open])

	useEffect(() => {
		if (productLineValue) {
			setProductLineValueDisabled(true)
		}
	}, [productLineValue])

	useEffect(() => {
		if (open && formRef.current && productLineValue) {
			formRef.current?.setValues({ productLineValue })
			setProductLineValueDisabled(true)
		}
	}, [open, formRef.current, productLineValue])

	const getProductLine = useMemoizedFn(async () => {
		let options: { label: string; value: number }[] = []
		if (user.currentOrgId) {
			if (user.currentOrgId === user.rootOrgId) {
				options = dict.map.commodity_product_line_value.map((i: { value: string }) => {
					return { ...i, value: Number(i.value) }
				})
			} else {
				await getCurrentOrgProductLine({ orgId: user.currentOrgId }).then(({ data }) => {
					const { productLineValueList } = data
					const arr = productLineValueList || []
					options = dict.map.commodity_product_line_value
						.map((i: { value: string }) => {
							return { ...i, value: Number(i.value) }
						})
						.filter((i: { value: number }) => arr.includes(i.value))
				})
			}
		}
		if (options.length === 1) {
			formRef.current?.setValues({
				productLineValue: options[0].value
			})
		}
		setProductLineOptions(options)
	})

	//  下载失败记录
	const downloadFail = useMemoizedFn(() => {
		const type = importType ? importType : Number(wholeData.current.specifyType)
		downloadFailRecord({ failKey: wholeData.current.failKey, importType: type }).then(({ data }) => {
			const nowDate = dayjs().format('YYYY-MM-DD')
			const name = IMPORT_TEMPLATE_FILE_NAME[type] + `导入失败原因说明-${nowDate}.xlsx`
			downloadFileFromStream(data, name)
		})
	})

	//  确定添加
	const onConfirm = useMemoizedFn(() => {
		const type = importType ? importType : Number(wholeData.current.specifyType)
		getSuccessData({ importType: type, successDataKey: wholeData.current.successDataKey }).then(({ data }) => {
			const commodityData = data
			if (priceId) {
				//  存在priceId表示是调整时导入商品数据
				importData?.(commodityData)
			} else {
				switch (type) {
					case 1:
						navigate(toAdminPath('/finance/price-list/basc-price/add'), {
							state: {
								commodityData: commodityData,
								productLineValue: wholeData.current.productLineValue
							}
						})
						break
					case 2:
						navigate(toAdminPath('/finance/price-list/basc-price/add'), {
							state: {
								commodityData: commodityData,
								businessClassification: 2,
								productLineValue: wholeData.current.productLineValue
							}
						})
						break
					case 3:
						navigate(toAdminPath('/finance/price-list/policy-price/add'), {
							state: {
								commodityData: commodityData,
								productLineValue: wholeData.current.productLineValue
							}
						})
						break
					case 4:
						navigate(toAdminPath('/finance/price-list/designated-price/add'), {
							state: {
								commodityData: commodityData,
								productLineValue: wholeData.current.productLineValue,
								specifiedTypeConfig: wholeData.current.specifyType
							}
						})
						break
					case 5:
						navigate(toAdminPath('/finance/price-list/designated-price/add'), {
							state: {
								commodityData: commodityData,
								productLineValue: wholeData.current.productLineValue,
								specifiedTypeConfig: wholeData.current.specifyType
							}
						})
						break
					case 6:
						navigate(toAdminPath('/finance/price-list/rebate-price/add'), {
							state: {
								commodityData: commodityData,
								productLineValue: wholeData.current.productLineValue,
								specifiedTypeConfig: wholeData.current.specifyType
							}
						})
						break
					default:
						break
				}
			}
			closeModal()
		})
	})

	const steps = useMemo(() => {
		return [
			{
				title: '上传文件',
				content: (
					<div>
						<FormRender
							schema={getImportSchema(
								priceType,
								produceLineOptions,
								productLineValueDisabled,
								importType
							)}
							initialValues={{ productLineValue: productLineValue }}
							widgets={{ UploadPrice }}
							watch={{
								'#': val => {
									if (val.file && val.productLineValue) {
										setButDisabled(false)
									} else {
										setButDisabled(true)
									}
								}
							}}
							ref={formRef}
						/>
						<div style={{ marginTop: 16, marginLeft: 16, color: '#9d9d9d' }}>
							<text>说明：</text>
							<br />
							<text>1.请按照模板上传对应文件</text>
							<br />
							<text>2.每个文件不能超过20000条记录</text>
						</div>
					</div>
				),
				footer: (
					<Space size={16}>
						<Button type="primary" ghost onClick={closeModal}>
							取消
						</Button>
						<Button type="primary" disabled={butDisabled} onClick={next}>
							下一步
						</Button>
					</Space>
				)
			},
			{
				title: '导入文件',
				content: (
					<div style={{ marginLeft: 54 }} ref={stepsRef}>
						<Space direction="vertical">
							<div>校验结果：</div>
							<div>
								共有记录<span style={{ color: '#503fa6', fontWeight: 700 }}>{importInfo.totalNum}</span>
								条
							</div>
							<div>
								可导入记录
								<span style={{ color: 'green', fontWeight: 700 }}>{importInfo.successNum}</span>条
							</div>
							<div>
								无法导入记录<span style={{ color: 'red', fontWeight: 700 }}>{importInfo.failNum}</span>
								条
							</div>
							{importInfo.failNum > 0 && (
								<Button type="primary" ghost onClick={downloadFail}>
									<DownloadOutlined />
									下载失败原因说明
								</Button>
							)}
						</Space>
					</div>
				),
				footer: (
					<Space>
						<Button type="primary" ghost onClick={closeModal}>
							取消
						</Button>
						<Button type="primary" ghost onClick={back}>
							上一步
						</Button>
						<Button type="primary" disabled={importInfo.successNum === 0} onClick={onConfirm}>
							确定添加
						</Button>
					</Space>
				)
			}
		]
	}, [priceType, importType, produceLineOptions, butDisabled, importInfo])

	return (
		<Modal
			open={open}
			onCancel={closeModal}
			title={<span style={{ fontWeight: 700 }}>导入{PRICE_TYPE_NAME[priceType]}</span>}
			footer={steps[importInfo.current].footer}
			width={564}
			maskClosable={false}
		>
			<div>
				<Steps
					items={steps}
					current={importInfo.current}
					size="small"
					labelPlacement="vertical"
					style={{ marginBottom: '16px', padding: '10px 90px' }}
				></Steps>
				<div style={{ padding: '10px 30px' }}>{steps[importInfo.current].content}</div>
			</div>
		</Modal>
	)
}

export default PriceListImport
