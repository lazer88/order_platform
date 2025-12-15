import React, { useCallback, useImperativeHandle, useMemo, useRef } from 'react'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { getSchema, templateSourceMap } from './config'
import { Button, Typography } from '@shared/deps/antd'
import { DownloadOutlined } from '@ant-design/icons'
import { CRef, CFCP } from '../../interface'
import FormRender, { FormInstance } from '@/components/form-render'
import { TASK_TEMPLATE } from '../../../config'

const Index = React.forwardRef<CRef, Partial<CFCP>>((props, ref) => {
	const { type = TASK_TEMPLATE.PERIODICITY } = props
	const form = useRef<FormInstance>(null)
	const [loading, { setTrue, setFalse }] = useBoolean(false)

	const onDownload = useCallback(() => {
		const xhr = new XMLHttpRequest()
		const url = templateSourceMap[type]
		xhr.open('GET', url, true)
		xhr.responseType = 'blob'
		xhr.onload = function () {
			if (this.status === 200) {
				const blob = this.response
				const a = document.createElement('a')
				const href = window.URL.createObjectURL(blob)
				const regexp = /^https?:\/\/[^\s\/]+\/\d{4}-\d{2}-\d{2}\/[0-9a-fA-F]{32}\./
				const name = url.replace(regexp, '')
				a.href = href
				a.download = name
				a.click()
				window.URL.revokeObjectURL(url)
				setFalse()
			}
		}
		xhr.send()
		setTrue()
	}, [type])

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
			const { file } = await form.current?.validateFields()
			const { ossUrl } = file
			console.log(ossUrl)
			return { file, tootal: 100, success: 97, fail: 3 }
		} catch {
			throw new Error('验证失败')
		}
	})

	useImperativeHandle(ref, () => ({ submit }))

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
