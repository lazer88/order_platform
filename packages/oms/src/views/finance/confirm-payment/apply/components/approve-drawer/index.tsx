import { FC, useEffect, useRef } from '@shared/deps/react'

import FormRender, { FormInstance } from '@/components/form-render'
import { applySchema } from '../../config'
import TitleBar from '@/components/title-bar'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { getConfirmPaymentApprovalCenterDetail, getConfirmPaymentApprovalDetail } from '@/api/finance/confirm-payment'
import dayjs from '@shared/deps/dayjs'
import ApprovalDrawer from '@/components/approval/components/approval-drawer'

const ConfirmPaymentApprovalDrawer: FC<any> = props => {
	const formRef = useRef<FormInstance>(null)
	const { open, businessKey, isApprovalCenter = true } = props
	// 获取详情
	const getConfirmPayment = useMemoizedFn(async () => {
		if (!businessKey) {
			return
		}
		const api = isApprovalCenter ? getConfirmPaymentApprovalCenterDetail : getConfirmPaymentApprovalDetail
		api(Number(businessKey)).then(({ data }) => {
			formRef.current?.setValues({
				...data,
				file: data.financeFileDisplayVO
					? [{ ...data.financeFileDisplayVO, src: data.financeFileDisplayVO.ossUrl }]
					: undefined,
				contractId: data.contractName,
				customerId: data.customerName,
				payTime: data.payTime ? dayjs(data.payTime)?.format('YYYY-MM-DD HH:mm:ss') : null,
				receiptTime: data.receiptTime ? dayjs(data.receiptTime)?.format('YYYY-MM-DD HH:mm:ss') : null
			})
		})
	})

	useEffect(() => {
		if (open) {
			if (businessKey) {
				getConfirmPayment()
			}
		} else {
			formRef.current?.resetFields()
		}
	}, [open])

	return (
		<ApprovalDrawer title="审批" {...props}>
			<FormRender ref={formRef} schema={applySchema()} widgets={{ TitleBar }} />
		</ApprovalDrawer>
	)
}

export default ConfirmPaymentApprovalDrawer
