import React, { useEffect, useState } from '@shared/deps/react'
import { Typography, Table, Space, Descriptions, Button, message } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import ComDawer from '@/components/drawer'
import { getFinanceToken, getFinanceUrl, getWalletDetails, openAccount } from '@/api/finance/customer-wallet'
import store from '@/store'
import TitleBar from '@/components/title-bar'

interface Props {
	open: boolean
	onClose: Function
	id: number
	dict: Record<string, any>
	getData: Function
}

interface Item {
	accountType: string
	operation: number
	walletAccountConfigId: number
	walletAccountId: number
}

const ViewModal = (props: Props) => {
	const { open, onClose, id, dict, getData } = props
	const [customerName, setCustomerName] = useState<string>()
	const [tableData, setTableData] = useSetState<{
		balanceAccountConfigList: any
		creditAccountConfigList: any
		rebateAccountConfigList: any
		loading: boolean
	}>({
		balanceAccountConfigList: [],
		creditAccountConfigList: [],
		rebateAccountConfigList: [],
		loading: false
	})
	const [balanceLoading, setBalanceLoading] = useState(false)
	const [creditLoading, setCreditLoading] = useState(false)
	const { APP_ENV } = store.getState().counter

	const columnsBalance = [
		{
			title: '序号',
			render: (text: string, record: Item, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operation',
			render: (text: number, record: Item, index: number) => (
				<Space>
					{text == 1 && <Typography.Link onClick={() => viewAccount(record)}>查看</Typography.Link>}
					{text == 2 && (
						<Button
							type="text"
							loading={balanceLoading}
							style={{ color: '#503fa6', padding: 0 }}
							onClick={() => openWallet(record, 1)}
						>
							开通
						</Button>
					)}
				</Space>
			)
		},
		{
			title: '账户名称',
			dataIndex: 'accountType',
			render: (text: string) => <>{dict.finance_wallet_account_type[text]}</>
		}
	]

	// const columnsCredit = [
	// 	{
	// 		title: '序号',
	// 		render: (text: string, record: Item, index: number) => <>{index + 1}</>
	// 	},
	// 	{
	// 		title: '操作',
	// 		dataIndex: 'operation',
	// 		render: (text: number, record: Item, index: number) => (
	// 			<Space>
	// 				{text == 1 && <Typography.Link onClick={() => viewAccount(record)}>查看</Typography.Link>}
	// 				{text == 2 && (
	// 					<Button
	// 						type="text"
	// 						loading={creditLoading}
	// 						style={{ color: '#503fa6', padding: 0 }}
	// 						onClick={() => openWallet(record, 2)}
	// 					>
	// 						开通
	// 					</Button>
	// 				)}
	// 			</Space>
	// 		)
	// 	},
	// 	{
	// 		title: '账户名称',
	// 		dataIndex: 'accountType',
	// 		render: (text: string) => <>{dict.finance_wallet_account_type[text]}</>
	// 	}
	// ]

	const viewAccount = (record: Item) => {
		toFinance(record)
	}

	const openWallet = async (record: Item, type: 1 | 2) => {
		type === 1 ? setBalanceLoading(true) : setCreditLoading(true)
		try {
			let res: any = await openAccount({
				accountType: record?.accountType,
				walletAccountConfigId: record.walletAccountConfigId,
				walletAccountId: record.walletAccountId
			})
			console.log(res)
			if (res.code === '00000') {
				type === 1 ? setBalanceLoading(false) : setCreditLoading(false)
				onClose()
				message.success('账户开通成功')
				getData()
			}
		} catch (error) {
			type === 1 ? setBalanceLoading(false) : setCreditLoading(false)
		}
	}

	//  跳转至财务中台
	const toFinance = (record: Item) => {
		const params = {
			// accountType: record.accountType,
			walletAccountConfigId: record.walletAccountConfigId,
			walletAccountId: record.walletAccountId,
			terminalType: '11801' //  PC端
		}
		// getFinanceToken(params).then((res: any) => {
		// 	if (res.code == '00000') {
		// 		if (APP_ENV == 'dev' || APP_ENV == 'qa') {
		// 			window.open(`https://qawallet.gree.com:9863/#/login?info=${res.data}`)
		// 		} else if (APP_ENV == 'uat') {
		// 			// window.open(`https://uatwallet.gree.com:9863/#/login?info=${res.data}`)
		// 			window.open(`https://qawallet.gree.com:9863/#/login?info=${res.data}`) //  uat环境对接到fms的qa
		// 		}
		// 	}
		// })
		getFinanceUrl(params).then((res: any) => {
			if (res.code === '00000') {
				console.log(res)
				window.open(res.data)
			}
		})
	}

	useEffect(() => {
		if (id) {
			getDetails()
		}
	}, [id])

	const getDetails = () => {
		setTableData({ loading: true })
		getWalletDetails(id)
			.then((res: any) => {
				if (res.code == '00000') {
					setCustomerName(res.data.customerName)
					setTableData({
						balanceAccountConfigList: res.data.balanceAccountConfigList,
						creditAccountConfigList: res.data.creditAccountConfigList,
						rebateAccountConfigList: res.data.rebateAccountConfigList,
						loading: false
					})
				}
			})
			.catch(() => {
				setTableData({ loading: false })
			})
	}

	return (
		<>
			<ComDawer
				open={open}
				title={<span style={{ fontWeight: 600 }}>账户详情</span>}
				closeButtonProps={{ show: false }}
				okButtonProps={{ value: '关闭' }}
				onClose={() => onClose()}
				width={632}
				onOk={() => onClose()}
			>
				<div style={{ fontSize: '16px', fontWeight: 600, color: '#333333', marginBottom: '24px' }}>
					{customerName}
				</div>
				<div style={{ marginBottom: 32 }}>
					<TitleBar label={<span style={{ fontWeight: 600 }}>余额账户</span>} />
					<Table
						columns={columnsBalance}
						dataSource={tableData.balanceAccountConfigList}
						loading={tableData.loading}
						rowKey="walletAccountId"
						pagination={false}
					></Table>
				</div>
				<div style={{ marginBottom: 32 }}>
					<TitleBar label={<span style={{ fontWeight: 600 }}>信用账户</span>} />
					<Table
						columns={columnsBalance}
						dataSource={tableData.creditAccountConfigList}
						loading={tableData.loading}
						rowKey="walletAccountId"
						pagination={false}
					></Table>
				</div>
				{
					tableData.rebateAccountConfigList?.length > 0 && <div style={{ marginBottom: 32 }}>
						<TitleBar label={<span style={{ fontWeight: 600 }}>返利账户</span>} />
						<Table
							columns={columnsBalance}
							dataSource={tableData.rebateAccountConfigList}
							loading={tableData.loading}
							rowKey="walletAccountId"
							pagination={false}
						></Table>
					</div>
				}
			</ComDawer>
		</>
	)
}

export default ViewModal
