import { Typography } from '@shared/deps/antd'
import modules from './index.module.scss'
import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { RejectReasonIconSvg } from '../const'

type Props = {
	list: any[]
	openRejectModal: (id: number) => void
}
export default function index(props: Props) {
	let { list,openRejectModal } = props

	return (
		<div className={modules.scrollbox}>
			<div className={modules.progress}>
				{list?.map((item, index) => {
					return (
						<div className={modules.item} key={index}>
							<span>
								{['已拒单', '已驳回', '已取消'].includes(item.trajectoryContent) ? (
									<CloseOutlined
										className={modules.dot}
										style={{
											backgroundColor: '#f03c3c'
										}}
									/>
								) : (
									<CheckOutlined className={modules.dot} />
								)}
							</span>
							<div>{item?.trajectoryContent}</div>
							{item.trajectoryContent === '已驳回' && (
								<span
									style={{
										display: 'flex',
										alignItems: 'center',
										marginLeft: '8px',
										cursor: 'pointer'
									}}
								>
									<RejectReasonIconSvg />
									<Typography.Text
										type="danger"
										onClick={() => openRejectModal(item.id)}
										style={{ marginLeft: '4px' }}
									>
										查看原因
									</Typography.Text>
								</span>
							)}
							{index != list?.length - 1 ? <div className={modules.line} style={{color:item.trajectoryContent == '已拒单'?'#F03C3C':'#666'}}></div> : <></>}
						</div>
					)
				})}
			</div>
		</div>
	)
}
