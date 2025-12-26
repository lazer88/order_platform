import React, { useCallback, useImperativeHandle } from 'react'
import { Button, Space, Typography } from 'antd'
import { CRef, CFCP } from '../../interface'
import { getSalesTaskImportFailData, getSalesTaskImportSuccessData } from '@/api/sales-task/manage'
import { useBoolean } from 'ahooks'
import { CATEGORY_MAP } from '@/views/sales-task/category/config'
import Template from '@/components/template'
import dayjs from 'dayjs'

const Index = React.forwardRef<Partial<CRef>, Partial<CFCP>>((props, ref) => {
	const [loading, { setTrue, setFalse }] = useBoolean(false)

	const onFailInfoDownload = useCallback(() => {
		const { category = 0, result = {} } = props
		const { type } = CATEGORY_MAP.get(category) ?? {}
		const { failKey } = result
		const params = { templateType: type, failKey }
		setTrue()
		getSalesTaskImportFailData(params)
			.then(({ data }) => {
				const a = document.createElement('a')
				a.href = URL.createObjectURL(data)
				a.download = `销售任务-${CATEGORY_MAP.get(category)?.name}失败原因${dayjs().format('YYYYMMDD')}.xlsx`
				a.click()
				URL.revokeObjectURL(a.href)
			})
			.finally(setFalse)
	}, [props.category, props.result])

	const submit = useCallback(async () => {
		const { category = 0, result = {} } = props
		const { type } = CATEGORY_MAP.get(category) ?? {}
		try {
			const { successDataKey } = result
			const params = { templateType: type, successDataKey }
			const { data } = await getSalesTaskImportSuccessData(params)
			return data
		} catch {
			throw new Error('校验失败')
		}
	}, [props.category, props.result])

	useImperativeHandle(ref, () => ({ submit }))

	return (
		<Space direction="vertical" size="small" style={{ marginInlineStart: 32 }}>
			<Typography.Text>校验结果</Typography.Text>
			<Typography.Text type="secondary">
				共有记录 <Typography.Link>{props.result?.totalNum}</Typography.Link> 条
			</Typography.Text>
			<Typography.Text type="secondary">
				可导入记录 <Typography.Text type="success">{props.result?.successNum}</Typography.Text> 条
			</Typography.Text>
			<Typography.Text type="secondary">
				无法导入记录 <Typography.Text type="danger">{props.result?.failNum}</Typography.Text> 条
			</Typography.Text>
			<Template open={!!props.result?.failKey}>
				<Button type="primary" ghost loading={loading} onClick={onFailInfoDownload}>
					下载失败原因说明
				</Button>
			</Template>
		</Space>
	)
})

export default React.memo(Index)
