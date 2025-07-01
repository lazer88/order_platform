export const schema = (disable: boolean) => {
	return {
		type: 'object',
		column: 1,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			titleBar1: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '参考机型'
				}
			},
			content11: {
				type: 'string',
				widget: 'content',
				props: {}
			},
			titleBar2: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '定制要求'
				}
			},
			userCustomizationFlag: {
				type: 'boolean',
				hidden: '{{ formData.customizableCheck }}',
				widget: 'customerRadio'
			},
			content21: {
				type: 'string',
				widget: 'button',
				hidden: disable || '{{ formData.userCustomizationFlag }}',
				props: {
					label: '新增'
				}
			},
			tableContent: {
				type: 'string',
				widget: 'editTable',
				hidden: '{{ formData.userCustomizationFlag }}'
			},
			userCustomizationContent: {
				type: 'string',
				widget: 'textArea',
				title: '详细描述',
				hidden: '{{ !formData.userCustomizationFlag }}',
				props: {
					maxLength: 500
				},
				rules: [
					{
						required: true,
						message: '请输入详细描述'
					}
				]
			},
			fileList: {
				type: 'string',
				title: disable ? '附件' : '上传附件',
				widget: disable ? 'uploadFile' : 'inlineUpload',
				props: {
					disable: disable,
					upName: '上传文件',
					multiple: true,
					maxNum: 10,
					style: { width: '368px', flex: 'initial' },
					singleMaxSize: 10,
					singleDocumentMaxSize: 10,
					accept: '.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
					description:
						'(支持格式：.zip .rar .doc .docx .pdf .xls .xlsx .csv .ppt .png .jpg，文件大小在10M以内)'
				},
				rules: [
					{
						required: true,
						message: '请上传附件'
					}
				]
			}
		}
	}
}
