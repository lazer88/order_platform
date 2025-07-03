import React, { useRef } from '@shared/deps/react'
import { FormInstance } from '@/components/form-render'
import ScrollBar from '@/components/scroll-bar'
import View from '../view'
import { Button, Divider, message, Space } from '@shared/deps/antd'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getTextToNode, getTopDifference } from '../../redelivery-application/upload-invoice/utils'
import ReactBus from '@/utils/react-bus'
import { setReplyLogisticsInfo } from '@/api/order-management/less-than-truckload'

const Index: React.FC = () => {
	const form = useRef<FormInstance>(null)
	const scrollBarRef = useRef<HTMLDivElement>(null)
	const [state, setState] = useSetState({ loading: true })

	const init = useMemoizedFn(() => {
		const scrollNode = scrollBarRef.current?.firstChild as HTMLDivElement | null
		const node = getTextToNode('零担发运信息')
		if (scrollNode) {
			const y = getTopDifference(scrollNode, node)
			scrollNode.scrollTo(0, y)
		}
		setState({ loading: false })
	})

	const onCancel = useMemoizedFn(() => {
		ReactBus.$emit('closeCurrentPage')
	})

	const onSubmit = useMemoizedFn(() => {
		form.current?.validateFields().then(values => {
			const { ltlInfoList } = values
			const { id, logisticsNumber, paymentAccountId } =
				ltlInfoList.find((item: { isSelected: boolean }) => item.isSelected) ?? {}
			const params = {
				ltlId: id,
				logisticsNumber,
				paymentAccountId
			}
			setState({ loading: true })
			setReplyLogisticsInfo(params)
				.then(({ data }) => {
					if (data) {
						message.success('物流单号提交成功')
						onCancel()
					} else {
						message.error('物流单号提交失败')
					}
				})
				.finally(() => {
					setState({ loading: false })
				})
		})
	})

	return (
		<div data-content-scroll-hide-y>
			<ScrollBar ref={scrollBarRef} style={{ height: 'calc(var(--content-scroll-height) - 65px)' }}>
				<View ref={form} onAsyncInit={init} />
			</ScrollBar>
			<Divider style={{ margin: '16px 0' }} />
			<Space style={{ width: '100%', justifyContent: 'center' }}>
				<Button type="primary" ghost onClick={onCancel}>
					取消
				</Button>
				<Button type="primary" loading={state.loading} onClick={onSubmit}>
					提交
				</Button>
			</Space>
		</div>
	)
}

export default Index
