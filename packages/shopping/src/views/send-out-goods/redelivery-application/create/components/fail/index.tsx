import React from '@shared/deps/react'
import { Alert, Modal, Space, Table, Typography } from '@shared/deps/antd'
import { ExclamationCircleFilled } from '@ant-design/icons'
import { Fail } from './interface'
import {
	commodityQtyErrorColumns,
	commodityStatusErrorColumns,
	errorDeliveryTypeColumns,
	errorErpCodeColumns,
	notExistColumns,
	sameWaybillInfoColumns
} from './config'
import Template from '@/components/template'

const Index: React.FC<Partial<Fail>> = props => {
	return (
		<Modal
			open={props?.open}
			title={'操作失败'}
			width={600}
			cancelButtonProps={{ hidden: true }}
			onCancel={props.onCancel}
			onOk={props.onOk}
		>
			<Template open={!!props.notExistList?.length}>
				<Space direction="vertical" size={'small'} style={{ width: '100%' }}>
					<Alert type="error" message="以下发货计划明细行不存在，请移除后再提交" />
					<Table columns={notExistColumns} dataSource={props.notExistList} pagination={false} />
				</Space>
			</Template>
			<Template open={!!props.commodityQtyError?.length}>
				<Space direction="vertical" size={'small'} style={{ width: '100%' }}>
					<Alert type="error" message="以下发货计划明细行的可改发数量已变更，请点击确定后修改再提交" />
					<Table columns={commodityQtyErrorColumns} dataSource={props.commodityQtyError} pagination={false} />
				</Space>
			</Template>
			<Template open={!!props.commodityStatusError?.length}>
				<Space direction="vertical" size={'small'} style={{ width: '100%' }}>
					<Alert type="error" message="以下发货计划明细行存在未完结的改发申请，请移除后再提交" />
					<Table
						columns={commodityStatusErrorColumns}
						dataSource={props.commodityStatusError}
						pagination={false}
					/>
				</Space>
			</Template>
			<Template open={!!props.errorErpCodeList?.length}>
				<Space direction="vertical" size={'small'} style={{ width: '100%' }}>
					<Alert type="error" message="以下发货计划明细行未开出销售单，请移除后再提交" />
					<Table columns={errorErpCodeColumns} dataSource={props.errorErpCodeList} pagination={false} />
				</Space>
			</Template>
			<Template open={!!props.sameWaybillInfoList?.length}>
				<Space direction="vertical" size={'small'} style={{ width: '100%' }}>
					<Alert type="error" message="以下需要改发的明细行收货信息为本次申请的收货信息一致，不可修改" />
					<Table columns={sameWaybillInfoColumns} dataSource={props.sameWaybillInfoList} pagination={false} />
				</Space>
			</Template>
			<Template open={!!props.errorWarehouseCodeList?.length}>
				<Space direction="vertical" size={'small'} style={{ width: '100%' }}>
					<Alert type="error" message="以下需要改发的商品明细，发货基地不一致，不可修改，请驳回" />
					<Table
						columns={sameWaybillInfoColumns}
						dataSource={props.errorWarehouseCodeList}
						pagination={false}
					/>
				</Space>
			</Template>
			<Template open={!!props.errorDeliveryTypeList?.length}>
				<Space direction="vertical" size={'small'} style={{ width: '100%' }}>
					<Alert type="error" message="以下商品的配送类型需要进行调整，请核对" />
					<Table
						columns={errorDeliveryTypeColumns}
						dataSource={props.errorDeliveryTypeList}
						pagination={false}
					/>
				</Space>
			</Template>
			<Template open={!!props.message?.length}>
				<Space align="end" size={'small'}>
					<Typography.Text type="danger">
						<ExclamationCircleFilled />
					</Typography.Text>
					<Space direction="vertical" size={'small'}>
						<Typography.Text>改发申请</Typography.Text>
						<Typography.Text>{props.message}</Typography.Text>
						<Typography.Text type="danger">无法操作，请进行检查！</Typography.Text>
					</Space>
				</Space>
			</Template>
		</Modal>
	)
}

export default React.memo(Index)
