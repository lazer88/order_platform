import { getLessThanCarloadStatement } from '@/api/send-out-goods/less-than-truckload'
import Template from '@/components/template'
import { useSetState } from '@shared/deps/ahooks'
import { Modal, ModalProps, Spin, Typography } from '@shared/deps/antd'
import React, { useEffect } from '@shared/deps/react'

interface FCP extends ModalProps {}

const Index: React.FC<Partial<FCP>> = props => {
	const [state, setState] = useSetState({ fail: true, loading: false, statement: '' })

	const init = () => {
		if (props.open && state.fail) {
			setState({ loading: true })
			getLessThanCarloadStatement()
				.then(({ data }) => {
					setState({ fail: !data, statement: data })
				})
				.finally(() => {
					setState({ loading: false })
				})
		}
	}

	useEffect(init, [props.open])
	return (
		<Modal
			title={'零担运输声明'}
			open={props.open}
			okText={'已阅读并同意'}
			okButtonProps={{ loading: state.loading }}
			onCancel={props.onCancel}
			onOk={props.onOk}
		>
			<Spin spinning={state.loading}>
				<Template open={state.fail} fillers={<div dangerouslySetInnerHTML={{ __html: state.statement }} />}>
					<Typography.Text type="danger">
						零担物流申请阅读须知：
						<br />
						我司自行承担到付费用和零担物流的运输质量隐患风险！！！
					</Typography.Text>
				</Template>
			</Spin>
		</Modal>
	)
}

export default React.memo(Index)
