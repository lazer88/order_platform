import useLocation from '@/hooks/use-location'
import React, {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useImperativeHandle,
	useMemo,
	useRef,
	useState
} from '@shared/deps/react'
import { headerSchema } from './config'
import { FCP, Locations, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, Divider, Space, Spin, Typography } from '@shared/deps/antd'
import FormRender, { FormInstance, Schema, WatchProperties } from '@/components/form-render'
import style from './style.module.scss'

import { AContext } from '@/components/approval'
import ReactBus from '@/utils/react-bus'
import TitleBar from '@/components/title-bar'
import { notSecondCategoryOrderApprovalDetail, receiptApprovalDetail } from '@/api/order-management/receipt-approval'
import FileShow from '@/components/file-show'
import { getBtnJurisdiction } from '@/utils/common'
const ViewContext = createContext<Partial<State>>({})

const Index = React.forwardRef<FormInstance, Partial<FCP>>((props, ref) => {
	const { listType, editableFieldTags } = props

	const formRef = useRef<FormInstance>(null)

	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({ loading: true })

	useEffect(() => {
		init()
	}, [])
	useEffect(() => {
		if (state?.values && state?.values?.shippingFile.name && editableFieldTags?.includes('shippingFile')) {
			console.log(editableFieldTags, state?.values)

			formRef?.current?.setValues({
				sendFile: [
					{
						...state.values?.shippingFile,
						name: state?.values?.shippingFile.name,
						src: state?.values?.shippingFile.ossUrl
					}
				]
			})
		}
	}, [editableFieldTags, state.values])
	const init = useMemoizedFn(() => {
		const { id, businessKey, formData = {} } = History ?? {}
		let getId = businessKey ?? id
		if (!getId) return
		let api = listType ? notSecondCategoryOrderApprovalDetail : receiptApprovalDetail
		api(Number(getId))
			.then(res => {
				res.data.receiptFile = res.data.receiptFile
					? JSON.parse(res.data.receiptFile)?.map((v: { fileName: string; fileUrl: string }) => ({
							name: v?.fileName,
							src: v?.fileUrl
					  }))
					: []
				setState({ values: res.data })
			})
			.finally(() => {
				props.onAsyncInit?.()
				setState({ loading: false })
			})
	})
	useImperativeHandle(ref, () => ({ ...formRef?.current! }))
	// useEffect(()=>{

	// },[editableFieldTags])
	return (
		<Spin wrapperClassName={style.wrapper} spinning={state.loading}>
			<ViewContext.Provider value={state}>
				<Space className={style.header} direction="vertical">
					<Typography.Text strong>收货函审批单号：{state.values?.code ?? '--'}</Typography.Text>
					<div className={style.header_info}>
						{headerSchema.map((item, index) => {
							const { title, dataIndex } = item
							return (
								<Space className={style.header_info_item} direction="vertical" key={index}>
									<Typography.Text type="secondary">{title}</Typography.Text>
									<Typography.Text className={style.header_info_item_value}>
										{state.values?.[dataIndex] ?? '--'}
									</Typography.Text>
								</Space>
							)
						})}
					</div>
				</Space>
				<Divider />
				<TitleBar label={'文件信息'} />
				<FormRender
					style={{ width: '1000px' }}
					ref={formRef}
					widgets={{ FileShow }}
					schema={{
						type: 'object',
						column: 2,
						labelWidth: 130,
						displayType: 'row',
						properties: {
							receiptFile: {
								title: '收货函文件',
								widget: 'FileShow',
								type: 'html',
								props: {
									file: state?.values?.receiptFile
								}
							},
							sendFile: {
								title: '厂家发货函文件',
								widget: 'inlineUpload',
								extra: '可上传收货确认函文件，文件格式为doc .docx .pdf .jpg',
								rules: [{ required: true, message: '请上传厂家发货函' }],
								hidden: !editableFieldTags?.includes('shippingFile'),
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
							},
							shippingFileShow: {
								title: '厂家发货函文件',
								widget: 'FileShow',
								type: 'html',
								hidden:
									!state?.values?.shippingFile?.ossUrl || editableFieldTags?.includes('shippingFile'),
								props: {
									file: state?.values?.shippingFile
										? [
												{
													...state?.values?.shippingFile,
													src: state?.values?.shippingFile?.ossUrl
												}
										  ]
										: []
								}
							}
						}
					}}
				></FormRender>
			</ViewContext.Provider>
		</Spin>
	)
})

export default Index
