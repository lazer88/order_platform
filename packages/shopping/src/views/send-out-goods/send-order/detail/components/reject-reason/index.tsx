import { cx } from '@shared/deps'
import style from './../../index.module.scss'
import { CloseOutlined } from '@ant-design/icons'
import ScrollBar from '@/components/scroll-bar'
import { Divider, Space } from '@shared/deps/antd'

interface Props {
	failMsgOpen: boolean
	id: number
	onClose: () => void
	list: any
}

const Index: React.FC<Props> = props => {
	const { failMsgOpen, onClose, list, id } = props
	return (
		<div className={cx([style.ero_msg], { [style.open]: failMsgOpen })}>
			{failMsgOpen && (
				<>
					<div className={style.title}>
						<span style={{ fontWeight: 600 }}>驳回原因</span>
						<CloseOutlined style={{ cursor: 'pointer' }} onClick={onClose} />
					</div>
					<Divider style={{ margin: 0 }} />
					<ScrollBar style={{ height: `calc(100% - 42px)` }}>
						<div className={style.reason}>
							{list
								.find((i: { id: number }) => i.id === id)
								?.nodeDescription.slice(
									list.find((i: { id: number }) => i.id === id)?.nodeDescription.indexOf('：') + 1
								)}
						</div>
					</ScrollBar>
				</>
			)}
		</div>
	)
}

export default Index
