import React, { useImperativeHandle } from 'react'
import { useMemoizedFn } from 'ahooks'
import { Button, Space, Typography } from 'antd'
import { CRef, CFCP } from '../../interface'
import Template from '@/components/template'

const Index = React.forwardRef<CRef, Partial<CFCP>>((props, ref) => {
	const submit = useMemoizedFn(async () => {
		return {}
	})

	useImperativeHandle(ref, () => ({ submit }))
	return (
		<Space direction="vertical" size="small" style={{ marginInlineStart: 32 }}>
			<Typography.Text>校验结果</Typography.Text>
			<Typography.Text type="secondary">
				共有记录 <Typography.Link>{props.result?.tootal}</Typography.Link> 条
			</Typography.Text>
			<Typography.Text type="secondary">
				可导入记录 <Typography.Text type="success">{props.result?.success}</Typography.Text> 条
			</Typography.Text>
			<Typography.Text type="secondary">
				无法导入记录 <Typography.Text type="danger">{props.result?.fail}</Typography.Text> 条
			</Typography.Text>
			<Template open={!!props.result?.fail}>
				<Button type="primary" ghost>
					下载失败原因说明
				</Button>
			</Template>
		</Space>
	)
})

export default React.memo(Index)
