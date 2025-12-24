import { WidgetProps } from '@shared/deps/form-render'
import React, { useMemo } from 'react'
import Title from '@/components/title'
import { Form, Typography } from 'antd'

const Index: React.FC<WidgetProps> = () => {
	const selectedChannelCodeList = Form.useWatch('selectedChannelCodeList')
	const addonAfter = useMemo(() => {
		return (
			<Typography.Text>
				已选择
				<Typography.Link> {selectedChannelCodeList?.length ?? 0}</Typography.Link> 项
			</Typography.Text>
		)
	}, [selectedChannelCodeList])
	return <Title message={'销售公司'} addonAfter={addonAfter} />
}

export default React.memo(Index)
