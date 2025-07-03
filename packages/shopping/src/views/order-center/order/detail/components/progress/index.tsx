import React from '@shared/deps/react'
import modules from './index.module.scss'
import { CheckOutlined, CloseOutlined } from '@ant-design/icons'

type Props = {
	list: any[]
}
export default function index(props: Props) {
	let { list } = props
	console.log('list', list)

	return (
		<div className={modules.scrollbox}>
			<div className={modules.progress}>
				{list?.map((item, index) => {
					return (
						<div className={modules.item} key={item.id}>
							<span>
								{item.trajectoryContent == '已拒单' ? (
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
							{index != list?.length - 1 ? (
								<div
									className={modules.line}
									style={{ color: item.trajectoryContent == '已拒单' ? '#F03C3C' : '#333' }}
								></div>
							) : (
								<></>
							)}
						</div>
					)
				})}
			</div>
		</div>
	)
}
