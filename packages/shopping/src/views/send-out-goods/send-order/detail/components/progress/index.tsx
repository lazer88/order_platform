import React, { useContext } from '@shared/deps/react'
import modules from './index.module.scss'
import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
import ScrollBar from 'react-custom-scrollbars'
import { Typography } from '@shared/deps/antd'
import { RejectReasonIconSvg } from '../../../config'

type Props = {
	list: any[]
	openRejectModal: (id: number) => void
}
export default function index(props: Props) {
	let { list, openRejectModal } = props
	console.log('list', list)

	return (
		<div className={modules.progress} >
			<ScrollBar style={{ width: '100%', whiteSpace: 'nowrap' }}>
				<div  style={{display:'flex',alignItems:'center'}}>
					{list?.map((item, index) => {
						return (
							<div className={modules.item}>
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
								<div style={{ color: '#333' }}>{item?.trajectoryContent}</div>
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
								{index != list?.length - 1 ? (
									<div
										className={modules.line}
										style={{
											color: ['已拒单', '已驳回', '已取消'].includes(item.trajectoryContent)
												? '#F03C3C'
												: '#333'
										}}
									></div>
								) : (
									<></>
								)}
							</div>
						)
					})}
				</div>
			</ScrollBar>
		</div>
	)
}
