import React, { useCallback, useImperativeHandle, useMemo, useRef } from 'react'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { getSchema, IMPORT_REQUEST } from './config'
import { Button, Typography } from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import { CRef, CFCP } from '../../interface'
import { TASK_TEMPLATE_TYPE } from '../../../config'
import { getSalesTaskImportTemplate } from '@/api/sales-task/manage'
import { CATEGORY_MAP } from '@/views/sales-task/category/config'
import FormRender, { FormInstance } from '@/components/form-render'
import dayjs from 'dayjs'

const Index = React.forwardRef<Partial<CRef>, Partial<CFCP>>((props, ref) => {
	const { category = 0, selectedChannelCodes = '' } = props
	const form = useRef<FormInstance>(null)
	const [loading, { setTrue, setFalse }] = useBoolean(false)

	const onDownload = useCallback(() => {
		const { type, name } = CATEGORY_MAP.get(category) ?? {}
		setTrue()
		getSalesTaskImportTemplate({ templateType: type })
			.then(({ data }) => {
				const xhr = new XMLHttpRequest()
				xhr.open('GET', data, true)
				xhr.responseType = 'blob'
				xhr.onload = function () {
					if (this.status === 200) {
						const blob = this.response
						const a = document.createElement('a')
						a.href = window.URL.createObjectURL(blob)
						a.download = `销售任务-${name}导入模版${dayjs().format('YYYYMMDD')}.xlsx`
						a.click()
						window.URL.revokeObjectURL(a.href)
					}
					setFalse()
				}
				xhr.onerror = setFalse
				xhr.send()
			})
			.catch(setFalse)
	}, [category])

	const addonAfter: React.FC = useCallback(() => {
		return (
			<Button type="primary" ghost loading={loading} icon={<DownloadOutlined />} onClick={onDownload}>
				下载模版
			</Button>
		)
	}, [loading, onDownload])

	const schema = useMemo(() => {
		return getSchema({ addonAfter })
	}, [addonAfter])

	const submit = useMemoizedFn(async (): Promise<CFCP['result']> => {
		try {
			const { type = TASK_TEMPLATE_TYPE.PERIODICITY } = CATEGORY_MAP.get(category) ?? {}
			const { file } = await form.current?.validateFields()
			const formData = new FormData()
			formData.append('file', file)
			formData.append('selectedChannelCodes', selectedChannelCodes)
			const { data } = await IMPORT_REQUEST[type](formData)
			return { ...data, file }
		} catch {
			throw new Error('验证失败')
		}
	})

	useImperativeHandle(ref, () => ({ reset: form.current?.resetFields!, submit }))

	const init = useMemoizedFn(() => {
		form.current?.setValueByPath('file', props.result?.file)
	})

	return (
		<div>
			<FormRender ref={form} schema={schema} onMount={init} />
			<Typography.Text type="secondary" style={{ display: 'block', marginInlineStart: 32 }}>
				说明：
				<br />
				1、每次只允许上传1个文件；
				<br />
				2、文件大小不超过5M；
				<br />
				3、导入的销售公司要与已选的销售公司保持一致；
				<br />
				4、重复导入，已导入的数据将覆盖。
			</Typography.Text>
		</div>
	)
})

export default React.memo(Index)
