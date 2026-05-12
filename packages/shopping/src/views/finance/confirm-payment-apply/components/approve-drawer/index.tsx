import { FC, useEffect, useRef } from '@shared/deps/react'

import FormRender, { FormInstance } from '@/components/form-render'
import { applySchema } from '../../config'
import TitleBar from '@/components/title-bar'
import ApprovalDrawer from '@/components/approval/components/approval-drawer'
import { DFCP } from '@/views/approval/components/drawer-map/interface'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { getConfirmPaymentApprovalCenterDetail, getConfirmPaymentApprovalDetail } from '@/api/finance/confirm-payment'
import dayjs from '@shared/deps/dayjs'
import Style from '../apply-drawer/index.module.scss'

const ConfirmPaymentApprovalDrawer: FC<Partial<DFCP> & { isApprovalCenter?: boolean }> = props => {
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
				payTime: data.payTime ? dayjs(data.payTime)?.format('YYYY-MM-DD HH:mm:ss') : null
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
	}, [open, businessKey])

	return (
		<ApprovalDrawer title="审批" {...props}>
			<FormRender
                className={Style['drawer-form']}
				ref={formRef}
				schema={applySchema({
					isCheck: true
				})}
				widgets={{ TitleBar }}
			/>
		</ApprovalDrawer>
	)
}

export default ConfirmPaymentApprovalDrawer
