import { FC } from '@shared/deps/react'
import Drawer from '@/components/drawer'
import { Button } from '@shared/deps/antd'
import { IConsultFobListItem } from '@/interface/consult-order'
import CheckDrawerContent from './content'
import ScrollBar from '@/components/scroll-bar'

interface IProps {
	open?: boolean
	onClose?: () => void
	data?: Pick<IConsultFobListItem, 'id' | 'consultType' | 'processInstanceId'>
	showFooterClose?: boolean
}

const CheckDrawer: FC<IProps> = ({ onClose, open, data, showFooterClose }) => {
	return (
		<Drawer
			destroyOnHidden
			footer={
				showFooterClose ? (
					<div style={{ textAlign: 'center' }}>
						<Button ghost type="primary" onClick={onClose}>
							关闭
						</Button>
					</div>
				) : null
			}
			title="查看咨询单"
			width="80%"
			open={open}
			onClose={onClose}
		>
			<ScrollBar>
				<CheckDrawerContent data={data} />
			</ScrollBar>
		</Drawer>
	)
}

export default CheckDrawer
