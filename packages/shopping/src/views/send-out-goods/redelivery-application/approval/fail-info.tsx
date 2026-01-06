import React, { useMemo } from '@shared/deps/react'
import { TaskCompletedResult } from './interface'
import { Alert, Modal, ModalProps, Space, Table } from '@shared/deps/antd'
import { errorWarehouseCodeColumns, noRedevelopmentQtyColumns, redevelopmentFailListColumns } from './config'
import Template from '@/components/template'
import { errorErpCodeColumns } from '../create/components/fail/config'

type FCP = ModalProps & TaskCompletedResult

const Index: React.FC<Partial<FCP>> = props => {
	return (
		<Modal title="操作失败" open={props.open} width={800} onCancel={props.onCancel} onOk={props.onOk}>
			<Template open={!!props.errorErpCodeList?.length}>
				<Space direction="vertical" style={{ width: '100%' }}>
					<Alert type="error" message="以下发货计划明细行未开出销售单，请移除后再提交" />
					<Table
						rowKey={'deliveryPlanItemCode'}
						columns={errorErpCodeColumns}
						dataSource={props.errorErpCodeList}
						pagination={false}
					/>
				</Space>
			</Template>
			<Template open={!!props.noRedevelopmentQtyList?.length}>
				<Space direction="vertical" style={{ width: '100%' }}>
					<Alert type="error" message="以下发货计划明细行的可改发数量已变更，请驳回给销售公司进行修改" />
					<Table
						rowKey={'deliveryPlanItemCode'}
						columns={noRedevelopmentQtyColumns}
						dataSource={props.noRedevelopmentQtyList}
						pagination={false}
					/>
				</Space>
			</Template>
			<Template open={!!props.redevelopmentFailList?.length}>
				<Space direction="vertical" style={{ width: '100%' }}>
					<Alert type="error" message="以下发货计划明细行的无法进行改发，请驳回给销售公司进行修改" />
					<Table
						rowKey={'deliveryPlanItemCode'}
						columns={redevelopmentFailListColumns}
						dataSource={props.redevelopmentFailList}
						pagination={false}
					/>
				</Space>
			</Template>
			<Template open={!!props.errorWarehouseCodeList?.length}>
				<Space direction="vertical" size={'small'} style={{ width: '100%' }}>
					<Alert type="error" message="以下需要改发的商品明细，发货基地不一致，不可修改，请驳回" />
					<Table
						columns={errorWarehouseCodeColumns}
						dataSource={props.errorWarehouseCodeList}
						pagination={false}
					/>
				</Space>
			</Template>
		</Modal>
	)
}

export default Index
