import finishPic from '@/assets/images/icons/finish2.png'
import { Button, Table, Form, Space } from '@shared/deps/antd'
import modules from './choose-customer.module.scss'
import { showStringByLength } from '@/utils/common'
import reactBus from '@/utils/react-bus'

interface Props {
	failData: { data: FaliItem[]; failNum: number; successNum: number }
	dict: Record<string, any>
	initAdd: Function
}

interface FaliItem {
	customerName: string
	accountType: string[]
}

const Finish = (props: Props) => {
	const { failData, dict, initAdd } = props

	const columns = [
		{
			title: '序号',
			render: (text: string, record: FaliItem, index: number) => <>{index + 1}</>
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{
			title: '可开账户',
			dataIndex: 'accountType',
			render: (text: string[]) => {
				const context = text.map((i: string) => {
					return dict.finance_wallet_account_type[i]
				})
				return <>{showStringByLength(context.join(','), 12)}</>
			}
		},
		{
			title: '失败原因',
			dataIndex: 'reason'
		}
	]

	const continueAdd = () => {
		initAdd()
	}

	return (
		<>
			<Form name="step3">
				<div className={modules.finish}>
					<div>
						<Space className={modules['finish-content']} size={15}>
							<img src={finishPic} />
							<span className={modules['finish-title']}>新增完成</span>
							<Space>
								<span>
									成功<span style={{ color: '#45AF2E' }}>{failData.successNum}</span>条
								</span>
								<span>
									失败<span style={{ color: '#F03C3C' }}>{failData.failNum}</span>条
								</span>
							</Space>
						</Space>
					</div>
				</div>
				{failData.data.length > 0 && (
					<Table columns={columns} dataSource={failData.data} pagination={false} rowKey="customerId"></Table>
				)}
				<div className={modules['bottom-bth']}>
					<Space>
						<Button
							type="primary"
							ghost
							onClick={() => reactBus.$emit('closeCurrentPage', { to: '/finance/wallet' })}
						>
							关闭
						</Button>
						<Button type="primary" htmlType="submit" onClick={continueAdd}>
							继续新增
						</Button>
					</Space>
				</div>
			</Form>
		</>
	)
}

export default Finish
