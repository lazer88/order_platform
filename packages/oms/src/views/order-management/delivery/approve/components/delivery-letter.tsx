import InlineUpload from '@/components/form-render/components/inline-upload'
import { Col, Form, FormInstance, Typography } from '@shared/deps/antd'
import { FC, useMemo } from '@shared/deps/react'
import modules from '@/components/form-render/index.module.scss'
import { OrderConfigType } from '../interface'
import Template from '@/components/template'
import { downloadFileFromStream, downloadFileFromUrl } from '@/utils/common'
import { downloadDeliveryLetter } from '@/api/order-mangement/delivery'
import dayjs from '@shared/deps/dayjs'

interface IProps {
	orderConfig: OrderConfigType
	showDownloadDeliveryFileButton: boolean
	deliveryInfoId: number
}

const DeliveryLetter: FC<IProps> = (props: IProps) => {
	const { orderConfig, showDownloadDeliveryFileButton, deliveryInfoId } = props

	const permission = useMemo(() => {
		const { editableFieldTags, visibleFieldTags } = orderConfig
		return {
			isEdit: editableFieldTags && editableFieldTags.includes('orderFileApprovalVO'),
			isVisible: visibleFieldTags && visibleFieldTags.includes('orderFileApprovalVO')
		}
	}, [orderConfig])

	const form = Form.useFormInstance()
	const orderFile = Form.useWatch('orderFile', form)

	// const viewContent = useMemo(() => {
	// 	const { src, name } = orderFile?.[0] ?? {}
	// 	return (
	// 		// <Template open={permission.isVisible && !!src}>
	// 		<Template open={!!src} fillers={<>待上传</>}>
	// 			<Typography.Link onClick={() => downloadFileFromUrl(src, name)}>{name}</Typography.Link>
	// 		</Template>
	// 	)
	// }, [permission, orderFile])
	const downloadFileFromID = async () => {

		let { data, headers } = await downloadDeliveryLetter(deliveryInfoId)
		// TODO
		console.log(data, headers);

		downloadFileFromStream(
			data,
			headers?.['content-disposition']
				? decodeURIComponent(headers['content-disposition'].split('=')[1])
				: `发货函${dayjs().format('YYYYMMDDHHmmss')}.xls`
		)
	}

	return (
		<>
			{/* <Form.Item noStyle name={'orderFile'}></Form.Item> */}
			<Form.Item label={<span style={{ color: '#9D9D9D' }}>发货函</span>} name="orderFile" >
				{
					permission.isVisible && <Template open={showDownloadDeliveryFileButton} fillers={<>未开单，待开单后下载</>}>
						<Typography.Link onClick={() => downloadFileFromID()}>点击下载</Typography.Link>
					</Template>
				}
			</Form.Item>


			{/* <Form.Item label="发货函" name="orderFile" rules={[{ required: false, message: '请上传发货函' }]}>
				<Template open={permission.isEdit} fillers={viewContent}>
					<div className={modules.form_render}>
						<InlineUpload
							singleMaxSize={20}
							singleDocumentMaxSize={20}
							allMaxSize={20}
							maxNum={1}
							value={orderFile}
							accept={'.xls,.xlsx'}
							addons={{
								dataPath: 'orderFile',
								setValueByPath: (dataPath: string, value: any) => form.setFieldValue(dataPath, value)
							}}
						/>
					</div>
				</Template>
			</Form.Item> */}
		</>
	)
}

export default DeliveryLetter
