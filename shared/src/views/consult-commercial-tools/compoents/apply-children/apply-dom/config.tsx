import { fileAccept } from "@shared/src/views/consult-technology/product-selection/config";
import { Schema } from '@/components/form-render'

const addConsultFormConfig = (
    checkEditPermission: Record<string, Record<string, { check: boolean; edit?: boolean }>>,
    type: string,
    isAllDisabled?: boolean
) => {
    const schema: Schema = {
        type: 'object',
        // labelCol: 9,
        labelWidth: 140,
        fieldCol: 24,
        column: 3,
        displayType: 'row',
        properties: {
            // productTitleBar: {
            // 	type: 'string',
            // 	widget: 'TitleBar',
            // 	props: {
            // 		label: '商经部说明',
            // 		// style: { marginLeft: '40px' }
            // 	},
            // 	span: 24
            // },
            replyContent: {
                type: 'string',
                title: '答复内容',
                format: 'textarea',
                // 测试去除，后续根据逻辑加上
                // rules: checkEditPermission[type]?.replyContent.edit ? [{ required: true, message: '请输入' }] : [],
                disabled: !checkEditPermission[type]?.replyContent.edit || isAllDisabled,
                // hidden: !checkEditPermission[type]?.replyContent.check,
                placeholder: '请输入',
                props: {
                    maxLength: 500
                },
                span: 24,
                // 测试用，后续根据逻辑赋值
                rules: [{ required: true, message: '请输入' }]
            },
            file: {
                type: 'array',
                title: '附件',
                // rules: checkEditPermission[type]?.file.edit ? [{ required: true, message: '请上传' }] : [],
                // 测试去除，后续根据逻辑加上
                disabled: !checkEditPermission[type]?.file.edit || isAllDisabled,
                // hidden: !checkEditPermission[type]?.file.check,
                widget: 'inlineUpload',
                readOnlyWidget: 'fileShowDom',
                props: {
                    maxNum: 10,
                    singleMaxSize: 50,
                    singleDocumentMaxSize: 50,
                    multiple: true,
                    accept: fileAccept,
                    allMaxSize: 500,
                    isTiled: true
                },
                span: 18
            }
        }
    }
    return schema
}

export { addConsultFormConfig }