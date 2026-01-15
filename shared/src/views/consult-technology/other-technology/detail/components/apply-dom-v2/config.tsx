// import { fileAccept, fileAcceptWord, getShowByValue } from "../../config";
import { fileAccept, fileAcceptWord, getShowByValue } from "../../../../product-selection/config";
import { IReplyType } from "../../../../product-selection/interface";
import { FormDatasColumns } from "../../../../product-selection/components/form-detail";
import { Schema } from '@/components/form-render'
import { Checkbox } from "@shared/deps/antd";
import { binaryValueToArray } from "@shared/src/views/consult-technology/product-selection/submit-config-v2";

// 商经部处理信息--描述组件配置
const applyDomV2Columns = (
	checkEditPermission: Record<string, { check: boolean; edit?: boolean }>,
	replyType: IReplyType
) => {
	const columns: FormDatasColumns = [
		{
			value: 'needTechReply',
			label: '答复选项:',
			hidden: !checkEditPermission['needTechReply'].check || replyType !== 1,
			span: 24,
			render: text => {
                const value = binaryValueToArray(text)
				return (
                    <Checkbox.Group 
                        disabled
                        value={value}
                        options={[{
							label: '转商技部答复',
							value: 1
						},
                        {
							label: '转商经部其他科室答复',
							value: 2
						},
						{
							label: '商经部答复',
							value: 0
						}]}></Checkbox.Group>
					// <Radio.Group
					// 	disabled
					// 	value={text}
					// 	options={[
					// 		{ label: '是', value: 1 },
					// 		{ label: '否', value: 0 }
					// 	]}
					// />
				)
			}
		},
		{
			value: 'businessInstruction',
			label: '转给技术部内容:',
			hidden: !checkEditPermission['businessInstruction'].check || replyType !== 1,
			span: 24
		},
		{
			value: 'businessFile',
			label: '转给技术部附件:',
			hidden: !checkEditPermission['businessFile'].check || replyType !== 1,
			span: 24,
			render: text =>
				text ? getShowByValue(text) : '--'
		},
        {
			value: 'businessInternalInstruction',
			label: '转给商经部其他科室内容:',
			hidden: !checkEditPermission['businessInternalInstruction'].check || replyType !== 1,
			span: 24
		},
		{
			value: 'businessInternalFile',
			label: '转给商经部其他科室附件:',
			hidden: !checkEditPermission['businessInternalFile'].check || replyType !== 1,
			span: 24,
			render: text =>
				text ? getShowByValue(text) : '--'
		},
        {
			value: 'internalReplyContent',
			label: '商经部其他科室答复:',
			hidden: !checkEditPermission['internalReplyContent'].check || replyType !== 4,
			span: 24
		},
		{
			value: 'internalFile',
			label: '附件:',
			hidden: !checkEditPermission['internalFile'].check || replyType !== 4,
			span: 24,
			render: text =>
				text ? getShowByValue(text) : '--'
		},
	]
	return columns
}

// 商经部处理信息
const applyDomV2Schema = (
	checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean }>>,
	type: string,
	isAllDisabled?: boolean
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 9,
		fieldCol: 24,
		column: 3,
		displayType: 'row',
		labelWidth: 170,
		properties: {
			needTechReply: {
                title: '答复选项',
				type: 'array',
				widget: 'checkboxes',
				hidden: !checkEditPermission[type]?.needTechReply?.check,
				disabled: !checkEditPermission[type]?.needTechReply?.edit || isAllDisabled,
				props: {
					options: [
						{
							label: '转商技部答复',
							value: 1
						},
                        {
							label: '转商经部其他科室答复',
							value: 2
						},
						{
							label: '商经部答复',
							value: 0
						}
					],
					style: { paddingLeft: '8px'}
				},
                rules: [{ required: true, message: '请选择' }],
				span: 24
			},
            businessInstruction: {
                type: 'string',
                title: '转给技术部内容',
                format: 'textarea',
                // disabled: !checkEditPermission[type]?.instruction.edit,
                disabled: !checkEditPermission[type]?.businessInstruction?.edit || isAllDisabled,
                rules: checkEditPermission[type]?.businessInstruction?.edit
                    ? [{ required: true, message: '请输入' }]
                    : [],
                hidden: `{{!formData.needTechReply?.includes(1) || ${!checkEditPermission[type]?.businessInstruction?.check}}}`,
                placeholder: '请输入（500字以内）',
                props: {
                    maxLength: 500
                },
                span: 24
            },
            businessFile: {
                type: 'array',
                title: '转给技术部附件',
                // disabled: !checkEditPermission[type]?.selectionReport.edit,
                disabled: !checkEditPermission[type]?.businessFile?.edit || isAllDisabled,
                hidden: `{{!formData.needTechReply?.includes(1) || ${!checkEditPermission[type]?.businessFile?.check}}}`,
                widget: 'inlineUpload',
                props: {
                    maxNum: 10,
                    singleMaxSize: 50,
					singleDocumentMaxSize: 50,
                    multiple: true,
                    accept: fileAccept,
                    isTiled: true,
					allMaxSize: 500,
                    description: `可上传参数表或者技术相关资料，文件格式为${fileAcceptWord}`
                },
                span: 24
            },
            // productTitleBar: {
			// 	type: 'string',
			// 	widget: 'TitleBar',
			// 	props: {
			// 		label: '商经部其他科室答复',
			// 		style: { marginBottom: '0px' }
			// 	},
            //     hidden: `{{!formData.needTechReply?.includes(3) || ${!checkEditPermission[type]?.businessInstruction?.check}}}`,
			// 	span: 24
			// },
            businessInternalInstruction: {
                type: 'string',
                title: '转给商经部其他科室内容',
                format: 'textarea',
                // 下面三行开发的时候用的，要换后面三行
                // disabled: !checkEditPermission[type]?.instruction.edit,
                // hidden: `{{!formData.needTechReply?.includes(2) }}`,
                // rules: [{ required: true, message: '请输入' }],
                disabled: !checkEditPermission[type]?.businessInternalInstruction?.edit || isAllDisabled,
                rules: checkEditPermission[type]?.businessInternalInstruction?.edit
                    ? [{ required: true, message: '请输入' }]
                    : [],
                hidden: `{{!formData.needTechReply?.includes(2) || ${!checkEditPermission[type]?.businessInternalInstruction?.check}}}`,
                
                placeholder: '请输入（500字以内）',
                props: {
                    maxLength: 500
                },
                span: 24
            },
            businessInternalFile: {
                type: 'array',
                title: '转给商经部其他科室附件',
                disabled: !checkEditPermission[type]?.businessInternalFile?.edit || isAllDisabled,
                hidden: `{{!formData.needTechReply?.includes(2) || ${!checkEditPermission[type]?.businessInternalFile?.check}}}`,
                widget: 'inlineUpload',
                props: {
                    maxNum: 10,
                    singleMaxSize: 50,
					singleDocumentMaxSize: 50,
                    multiple: true,
                    accept: fileAccept,
                    isTiled: true,
					allMaxSize: 500,
                    description: `可上传参数表或者技术相关资料，文件格式为${fileAcceptWord}`
                },
                span: 24
            }
		}
	}
	return schema
}

// 商经部其他科室处理信息
const otherApplyDomV2Schema = (
	checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean }>>,
	type: string,
	isAllDisabled?: boolean
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 9,
		fieldCol: 24,
		column: 3,
		displayType: 'row',
		labelWidth: 160,
		properties: {
            internalReplyContent: {
                type: 'string',
                title: '商经部其他科室答复',
                format: 'textarea',
                // disabled: !checkEditPermission[type]?.instruction.edit,
                disabled: !checkEditPermission[type]?.internalReplyContent?.edit || isAllDisabled,
                rules: checkEditPermission[type]?.internalReplyContent?.edit
                    ? [{ required: true, message: '请输入' }]
                    : [],
                placeholder: '请输入（500字以内）',
                props: {
                    maxLength: 500
                },
                span: 24
            },
            internalFile: {
                type: 'array',
                title: '附件',
                // disabled: !checkEditPermission[type]?.selectionReport.edit,
                disabled: !checkEditPermission[type]?.internalFile?.edit || isAllDisabled,
                widget: 'inlineUpload',
                props: {
                    maxNum: 10,
                    singleMaxSize: 50,
					singleDocumentMaxSize: 50,
                    multiple: true,
                    accept: fileAccept,
                    isTiled: true,
					allMaxSize: 500,
                    description: `可上传参数表或者技术相关资料，文件格式为${fileAcceptWord}`
                },
                span: 24
            }
		}
	}
	return schema
}

export { applyDomV2Columns, applyDomV2Schema, otherApplyDomV2Schema }