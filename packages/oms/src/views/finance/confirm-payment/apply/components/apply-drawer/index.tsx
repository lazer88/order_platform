import Drawer from '@/components/drawer'
import FormRender, { FormInstance } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { FC, useEffect, useMemo, useRef, useState } from '@shared/deps/react'

import ScrollBar from '@/components/scroll-bar'
import { Button } from '@shared/deps/antd'
import Style from './index.module.scss'
import { getConfirmPaymentDetail } from '@/api/finance/confirm-payment'
import { applySchema } from '../../config'
import dayjs from '@shared/deps/dayjs'

interface IProps {
	open: boolean
	onClose?: (refresh?: boolean) => void
	isCheck?: boolean
	id?: number
}

const ApplyDrawer: FC<IProps> = ({ open, onClose, isCheck = false, id }) => {
	const formRef = useRef<FormInstance>(null)
	const [modalLoading, setModalLoading] = useState(false)

	// 获取详情
	const getConfirmPayment = useMemoizedFn(async () => {
		if (!id) {
			return
		}
		setModalLoading(true)
		getConfirmPaymentDetail(id)
			.then(({ data }) => {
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
			.finally(() => {
				setModalLoading(false)
			})
	})

	useEffect(() => {
		if (open) {
			if (id) {
				getConfirmPayment()
			}
		}
	}, [open])

	const handleCloseDrawer = useMemoizedFn(() => {
		formRef.current?.resetFields()
		onClose?.()
	})

	const schema = useMemo(() => {
		return applySchema()
	}, [])

	return (
		<>
			<Drawer
				className={Style['drawer-wrapper']}
				closeButtonProps={isCheck ? { value: '关闭', type: 'primary' } : undefined}
				okButtonProps={{ loading: modalLoading, show: !isCheck }}
				width={600}
				onClose={handleCloseDrawer}
				title={<b>认款申请详情</b>}
				open={open}
				footer={
					<div className={Style['footer-node']}>
						<Button type="primary" ghost onClick={handleCloseDrawer}>
							{isCheck ? '关闭' : '取消'}
						</Button>
					</div>
				}
			>
				<ScrollBar>
					<FormRender className={Style['drawer-form']} ref={formRef} schema={schema} widgets={{ TitleBar }} />
				</ScrollBar>
			</Drawer>
		</>
	)
}

export default ApplyDrawer
