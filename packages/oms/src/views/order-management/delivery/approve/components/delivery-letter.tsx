import InlineUpload from '@/components/form-render/components/inline-upload'
import { Col, Form, FormInstance, Typography } from '@shared/deps/antd'
import { FC, useMemo } from '@shared/deps/react'
import modules from '@/components/form-render/index.module.scss'
import { OrderConfigType } from '../interface'
import Template from '@/components/template'
import { downloadFileFromUrl } from '@/utils'

interface IProps {
	orderConfig: OrderConfigType
}

const DeliveryLetter: FC<IProps> = (props: IProps) => {
	const { orderConfig } = props

	const permission = useMemo(() => {
		const { editableFieldTags, visibleFieldTags } = orderConfig
		return {
			isEdit: editableFieldTags && editableFieldTags.includes('orderFileApprovalVO'),
			isVisible: visibleFieldTags && visibleFieldTags.includes('orderFileApprovalVO')
		}
	}, [orderConfig])

	const form = Form.useFormInstance()
	const orderFile = Form.useWatch('orderFile', form)

	const viewContent = useMemo(() => {
		const { src, name } = orderFile?.[0] ?? {}
		return (
			// <Template open={permission.isVisible && !!src}>
			<Template open={!!src} fillers={<>待上传</>}>
				<Typography.Link onClick={() => downloadFileFromUrl(src, name)}>{name}</Typography.Link>
			</Template>
		)
	}, [permission, orderFile])

	return (
		<>
			{/* <Form.Item noStyle name={'orderFile'}></Form.Item> */}
			<Form.Item label="发货函" name="orderFile" rules={[{ required: false, message: '请上传发货函' }]}>
				<Template open={permission.isEdit && false} fillers={viewContent}>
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
			</Form.Item>
		</>
	)
}

export default DeliveryLetter
