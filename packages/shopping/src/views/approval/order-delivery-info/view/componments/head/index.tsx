import modules from './head.module.scss'
import { Tooltip } from '@shared/deps/antd'

export default function index({ detail, dict }: { detail: any; dict: any }) {
	return (
		<>
			<div style={{ padding: '0 16px', borderBottom: '1px solid #f0f0f0' }}>
				<div>
					<div className={modules.operation}>
						<div>
							<span className={modules.name}>
								{detail.code
									? `发货单号: ${detail.code ?? ''} ${
											detail.productLine
												? '(' + dict.order_product_line[detail.productLine] + ')'
												: ''
									  }`
									: ''}
							</span>
						</div>
					</div>
					<div className={modules.info}>
						<div className={modules.layout}>
							<span className={modules['info-name']}>创建人</span>
							{detail.createdName?.length > 5 ? (
								<Tooltip
									placement={'top'}
									color="#fff"
									styles={{
                                body: { color: '#333' }
                            }}
									title={detail.createdName}
								>
									<span className={modules.value}>{detail.createdName.slice(0, 5)}...</span>
								</Tooltip>
							) : (
								<span className={modules.value}>{detail.createdName}</span>
							)}
						</div>
						<div className={modules.layout}>
							<span className={modules['info-name']}>客户名称</span>
							{detail.customerName?.length > 12 ? (
								<Tooltip
									placement={'top'}
									color="#fff"
									styles={{
                                body: { color: '#333' }
                            }}
									title={detail.customerName}
								>
									<span className={modules.value}>{detail.customerName.slice(0, 12)}...</span>
								</Tooltip>
							) : (
								<span className={modules.value}>{detail.customerName}</span>
							)}
						</div>
						<div className={modules.layout}>
							<span className={modules['info-name']}>创建时间</span>
							<span className={modules.value}>{detail.createdTime}</span>
						</div>
					</div>
				</div>
			</div>
		</>
	)
}
