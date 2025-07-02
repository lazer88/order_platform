import TableConfig from '@/components/table-config'
import TitleBar from '@/components/title-bar'
import { Descriptions, Timeline } from 'antd'
import { FC } from 'react'
import { getDetailColumns, getFailReasonColumns } from './config'

const Index: FC = () => {
	return (
		<div>
			<TitleBar label="基本信息" />
			<div style={{ marginLeft: '48px', marginBottom: '16px' }}>
				<Descriptions column={2}>
					<Descriptions.Item label="创建人" span={2}>
						提单的账号名称
					</Descriptions.Item>
					{/* <Descriptions.Item label="原因说明">项目变更，这部分商品不要了，需要取消</Descriptions.Item>
					<Descriptions.Item label="附件">取消说明函.pdf</Descriptions.Item> */}
				</Descriptions>
			</div>
			<TitleBar label="商品明细" />
			<TableConfig
				columns={getDetailColumns()}
				pagination={false}
				style={{ marginBottom: '16px' }}
				tableId="commodityDetail"
			/>
			<TitleBar label="取消进度" />
			<Timeline
				items={[{ children: '2015-09-01 19:30:30 取消成功' }, { children: '2015-09-01 15:30:30 已成功退款' }]}
			/>
			<TitleBar label="取消失败记录" />
			<div style={{ marginBottom: '16px' }}>以下商品取消失败，请查看具体失败原因</div>
			<TableConfig
				columns={getFailReasonColumns()}
				pagination={false}
				style={{ marginBottom: '16px' }}
				tableId="failReason"
			/>
		</div>
	)
}

export default Index
