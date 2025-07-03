import React, { useEffect } from '@shared/deps/react'
import { Space, Spin, Table, Tag, Typography } from '@shared/deps/antd'
import { dict } from '../../config'
import { useSetState } from '@shared/deps/ahooks'
import { FCP, State } from './interface'
import { columns, getProgress, STATUS_ICON, STATUS_TAG_COLOR } from './config'
import Template from '@/components/template'
import Drawer from '@/components/drawer'
import dayjs from '@shared/deps/dayjs'
import style from './style.module.scss'
import { cx } from '@shared/deps'
import NoData from '@/components/no-data'

const Index: React.FC<Partial<FCP>> = props => {
	const { processInstanceId, showProgressName = false } = props
	const [state, setState] = useSetState<Partial<State>>({ loading: false })

	const title = (
		<div className={style.process_title}>
			<span>审批进度</span>
			<Template open={!!processInstanceId}>
				<Tag color={STATUS_TAG_COLOR[state.status ?? '']}>
					{dict.activiti_approval_status?.[state.status ?? '']}
				</Tag>
			</Template>
		</div>
	)

	const CreateInfo: React.FC<{ assigneeName?: string }> = props => {
		return (
			<div className={style.process_create_info}>
				<Typography.Text type="secondary">发起人：</Typography.Text>
				<span className={style.process_create_info_name}>{props.assigneeName}</span>
			</div>
		)
	}

	const init = () => {
		if (props.open && processInstanceId) {
			setState({ loading: true })
			// TODO: 获取审批进度
			getProgress(processInstanceId, showProgressName)
				.then(data => {
					const { status, taskProgressInfo } = data ?? {}
					setState({ status, taskProgressInfo, loading: false })
				})
				.catch(() => {
					setState({ loading: false })
				})
		} else {
			setState({ loading: false, status: void 0, taskProgressInfo: void 0 })
		}
	}

	useEffect(init, [props.open, processInstanceId])

	return (
        <Drawer title={title} open={props.open} width={570} footer={false} onClose={props.onClose}>
			<Spin spinning={state.loading}>
				<div className={style.process_task_list}>
					{state.taskProgressInfo?.map((item, index) => {
						const [firstItem] = item.children ?? []
						return (
							<div
								className={cx(
									style.process_task_item,
									style[`process_task_item_${item.status === 3 ? 'error' : 'primary'}`]
								)}
								key={index}
							>
								<div className={style.process_task_item_line}>
									<div className={style.process_task_item_line_radio}>
										{STATUS_ICON[item.status ?? '']}
									</div>
								</div>
								<Space className={style.process_task_item_content} direction="vertical">
									<Typography.Text strong>{item.taskName}</Typography.Text>
									<Typography.Text type="secondary">
										{dayjs(item.createdTime).format('YYYY-MM-DD HH:mm:ss')}
									</Typography.Text>
									<Template
										open={item.taskName !== '流程发起'}
										fillers={<CreateInfo assigneeName={firstItem.assigneeName} />}
									>
										<Table columns={columns} dataSource={item.children} pagination={false} />
									</Template>
								</Space>
							</div>
						)
					})}
					<Template open={!processInstanceId}>
						<NoData></NoData>
					</Template>
				</div>
			</Spin>
		</Drawer>
	)
}

export default Index
