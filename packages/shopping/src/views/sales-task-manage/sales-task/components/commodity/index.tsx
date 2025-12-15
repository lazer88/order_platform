import React from 'react'
import { FCP } from './interface'
import Drawer from '@/components/drawer'
import Title from '@oms/components/title'

const Index: React.FC<Partial<FCP>> = props => {
	return (
		<Drawer
			open={props.open}
			title="任务商品"
			onClose={props.onClose}
			closeButtonProps={{ ghost: false, value: '关闭' }}
			okButtonProps={{ show: false }}
		>
			<Title message={'工装'} />
		</Drawer>
	)
}

export default React.memo(Index)
