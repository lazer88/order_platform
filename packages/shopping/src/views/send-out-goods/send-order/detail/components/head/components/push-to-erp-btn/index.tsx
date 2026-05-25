import { useMemoizedFn } from "ahooks"
import { Button, Modal, Table, Alert, message } from "antd"
import React, { FC, useState } from "react"
import { getColumns } from "./config"
import { getOrderDeliveryInfoPlanList, sendOrderDeliveryInfoPlanListToErp } from "@/api/send-out-goods/send-order"

const PushToErpBtn: FC<{ id: number; code?: string }> = ({ id, code }) => {
	const [visible, setVisible] = useState(false)
	const [loading, setLoading] = useState(false)
	const [pushLoading, setPushLoading] = useState(false)
	const [data, setData] = useState<any[]>([])
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

	// 操作失败弹窗相关状态
	const [failVisible, setFailVisible] = useState(false)
	const [failData, setFailData] = useState<{ code: string; reason: string }[]>([])

	const fetchList = async () => {
		setLoading(true)
		try {
			const res = await getOrderDeliveryInfoPlanList(id)
			if (res.data) {
				setData(res.data || [])
			} else {
				message.error(res.msg || '获取列表失败')
			}
		} catch (error) {
			console.error(error)
		} finally {
			setLoading(false)
		}
	}

	const pushToErp = useMemoizedFn(() => {
		setVisible(true)
		fetchList()
	})

	const onCancel = () => {
		if (pushLoading) return
		setVisible(false)
		setSelectedRowKeys([])
	}

	const onOk = async () => {
		if (selectedRowKeys.length === 0) {
			message.warning('请选择需要推送的数据')
			return
		}

		const selectedRows = data.filter(item => selectedRowKeys.includes(item.id))

		if (!selectedRows.length) return

		// 找出最早的 outboundTime
		const validOutboundTimes = selectedRows
			.map(item => item.outboundTime)
			.filter(time => !!time)
			.map(time => new Date(time).getTime())

		const minOutboundTime = validOutboundTimes.length > 0
			? Math.min(...validOutboundTimes)
			: undefined

		const orderDeliveryInfoCode = code || ''

		setPushLoading(true)
		try {
			const res = await sendOrderDeliveryInfoPlanListToErp({
				orderDeliveryInfoCode,
				outboundTime: minOutboundTime as number,
				planItemIdList: selectedRowKeys.map(key => String(key))
			})

			let failList: { code: string; reason: string }[] = []

			// 解析 res.data（可能是数组形式的字符串列表）
			const resultData = (res as any).data || (res as any).data
			if (Array.isArray(resultData)) {
				resultData.forEach((str: string) => {
					// 过滤掉成功的
					if (!str.includes('推送结果:成功')) {
						// 提取发货计划明细code
						const codeMatch = str.match(/发货计划明细code:(.*?),/)
						const code = codeMatch ? codeMatch[1] : '--'

						// 提取失败原因
						let reason = str
						if (str.includes('失败-')) {
							reason = str.split('失败-')[1]
						} else if (str.includes('可能的原因是：')) {
							reason = str.split('可能的原因是：')[1]
						}

						failList.push({ code, reason })
					}
				})
			}

			if (failList.length === 0) {
				message.success('推送成功')
				setSelectedRowKeys([])
				fetchList()
			} else {
				setFailData(failList)
				setFailVisible(true)
				// 有失败也刷新下列表，获取最新状态
				fetchList()
			}
		} catch (error) {
			console.error(error)
		} finally {
			setPushLoading(false)
		}
	}

	const rowSelection = {
		selectedRowKeys,
		onChange: (newSelectedRowKeys: React.Key[]) => {
			setSelectedRowKeys(newSelectedRowKeys)
		},
		getCheckboxProps: (record: any) => ({
			// 假设已推送的不能再勾选
			// disabled: record.pushStatus === 1,
		}),
	}

	return (
		<>
			<Button onClick={pushToErp} type="primary">
				推送金蝶生成采购单
			</Button>

			<Modal
				title="推送金蝶"
				open={visible}
				onCancel={onCancel}
				width={1000}
				closable={!pushLoading}
				maskClosable={!pushLoading}
				footer={
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
						<span>已选择 <a style={{ fontWeight: 600 }}>{selectedRowKeys.length}</a> 项</span>
						<div>
							<Button onClick={onCancel} disabled={pushLoading}>取消</Button>
							<Button type="primary" onClick={onOk} loading={pushLoading}>确定</Button>
						</div>
					</div>
				}
			>
				<Alert
					message="仅支持针对已开单，且已发货的数据进行推送，注意重复推送会报错"
					type="warning"
					showIcon
					style={{ marginBottom: 16 }}
				/>
				<Table
					rowKey="id"
					columns={getColumns()}
					dataSource={data}
					loading={loading}
					rowSelection={rowSelection}
					pagination={{
						pageSize: 10,
						showSizeChanger: false,
						onChange: () => setSelectedRowKeys([]),
					}}
					scroll={{ y: 400 }}
				/>
			</Modal>

			<Modal
				title="操作失败"
				open={failVisible}
				onCancel={() => setFailVisible(false)}
				width={800}
				footer={
					<div>
						<Button onClick={() => setFailVisible(false)}>取消</Button>
						<Button type="primary" onClick={() => setFailVisible(false)}>好的</Button>
					</div>
				}
			>
				<Alert
					message="以下明细行推送失败，请联系管理员核对"
					type="error"
					style={{ marginBottom: 16, backgroundColor: '#fff2f0', borderColor: '#ffccc7', color: '#ff4d4f' }}
				/>
				<Table
					rowKey="code"
					columns={[
						{ title: '发货计划明细行号', dataIndex: 'code', width: 200 },
						{ title: '失败原因', dataIndex: 'reason' },
					]}
					dataSource={failData}
					pagination={false}
					scroll={{ y: 300 }}
				/>
			</Modal>
		</>
	)
}
export default PushToErpBtn