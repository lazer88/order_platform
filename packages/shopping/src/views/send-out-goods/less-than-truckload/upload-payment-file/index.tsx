import React, { useContext, useMemo, useRef } from '@shared/deps/react'
import { FormInstance } from '@/components/form-render'
import ScrollBar from '@/components/scroll-bar'
import View from '../view'
import { Button, Divider, message, Space } from '@shared/deps/antd'
import { MainContext } from '@/components/layouts'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getTextToNode, getTopDifference } from '../../redelivery-application/upload-payment-file/utils'
import ReactBus from '@/utils/react-bus'
import { setUploadPaymentProof } from '@/api/send-out-goods/redelivery-application'
import { Locations } from '../view/interface'
import { useLocation } from 'react-router-dom'

const Index: React.FC = () => {
	const form = useRef<FormInstance>(null)
	const scrollBarRef = useRef<HTMLDivElement>(null)
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState({ loading: false })

	const init = useMemoizedFn(() => {
		const scrollNode = scrollBarRef.current?.firstChild as HTMLDivElement | null
		const node = getTextToNode('销售公司打款信息')
		if (scrollNode) {
			const y = getTopDifference(scrollNode, node)
			scrollBarRef?.current?.scrollTo(0, y)
		}
	})

	const onCancel = useMemoizedFn(() => {
		ReactBus.$emit('closeCurrentPage')
	})

	const onSubmit = useMemoizedFn(() => {
		form.current?.validateFields().then(values => {
			const { id, processInstanceId } = History ?? {}
			const { paymentProof: paymentProofCopy, invoicingInfo } = values
			const paymentProof = JSON.stringify(
				paymentProofCopy?.map(({ name, src }: Partial<{ name: string; src: string }>) => ({
					fileName: name,
					fileUrl: src
				})) ?? []
			)
			const params = {
				redevelopmentId: id,
				paymentProof,
				invoicingInfo,
				processInstanceId
			}
			setState({ loading: true })
			setUploadPaymentProof(params)
				.then(({ data }) => {
					if (data) {
						message.success('打款证明上传成功')
						onCancel()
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
			<Divider />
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
