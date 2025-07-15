import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { Button, message } from '@shared/deps/antd'
import { FC, useRef } from '@shared/deps/react'
import { CONFIRM_PAYMENT_STATEMENT_PERMISSION, TabState, searchSchema, tabColumns } from './config'
import { PlusOutlined } from '@ant-design/icons'
import Style from './index.module.scss'
import AuthWrapper from '@/components/auth-wrapper'
import { getDictInfo } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import NumberRange from '@/components/form-render/components/number-range'
import { getConfirmPaymentStatementPage, updateConfirmPaymentStatement } from '@/api/finance/confirm-payment'
import { TableRefProps } from '@/components/table-render'
import TabTable from '@/components/table-render/tab-table'

const dict = await getDictInfo(`finance_receipt_transaction_flow_status`, false, ObjectMapStructure)

const ConfirmPaymentStatement: FC = () => {
	const tableForm = useRef<TableRefProps>(null)
	const [table, setTable] = useSetState<TabState>({ loading: false, data: [], total: 0 })

	const onRequest = useMemoizedFn(async params => {
		return new Promise<{ records: Partial<any>[]; total: number }>((resolve, reject) => {
			setTable({ loading: true })
			const s = {
				...params
			}
			if (s.receiptTime) {
				s.receiptTimeStart = s.receiptTime?.[0]
				s.receiptTimeEnd = s.receiptTime?.[1]
			}
			if (s.receiptAmount && s.receiptAmount?.filter((i: any) => i != undefined)?.length === 2) {
				s.receiptAmountMin = s.receiptAmount?.[0]
				s.receiptAmountMax = s.receiptAmount?.[1]
			}
			getConfirmPaymentStatementPage(s)
				.then(res => {
					resolve(res.data)
				})
				.catch(reject)
				.finally(() => {
					setTable({ loading: false })
				})
		})
	})

	// 接口补偿
	const handleUpdate = useMemoizedFn(async () => {
		setTable({ loading: true })
		try {
			const res = await updateConfirmPaymentStatement()
			if (res.data) {
				message.success('更新成功')
				tableForm.current?.tableInit()
			} else {
				message.error('更新失败，请重试')
			}
		} catch (e) {
			setTable({ loading: false })
		}
	})

	return (
		<>
			<div className={Style['index']} style={{ height: '100%' }}>
				<TabTable
					tableId="statement"
					ref={tableForm}
					query={{ properties: searchSchema(dict), widgets: { NumberRange } }}
					onRequest={onRequest}
					rowKey={'id'}
					columns={tabColumns(dict)}
					scroll={{ x: 1200 }}
					actions={
						<AuthWrapper permissionId={CONFIRM_PAYMENT_STATEMENT_PERMISSION.UPDATE}>
							<div>
								<Button
									className="add-btn"
									type="primary"
									disabled={table.loading}
									icon={<PlusOutlined />}
									onClick={handleUpdate}
								>
									更新
								</Button>
							</div>
						</AuthWrapper>
					}
				/>
			</div>
		</>
	)
}

export default ConfirmPaymentStatement
