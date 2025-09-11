import React, { useEffect, useState } from '@shared/deps/react'
import noData from '@/assets/images/nodata.png'
import modules from './index.module.scss'
import { Button, Spin, message } from '@shared/deps/antd'
import store from '@/store'
import { getJumpToken, getWalletList, openAccount } from '@/api/finance'
import { getDictDetails } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
const dict = await getDictDetails('finance_wallet_account_type,', false, ObjectMapStructure)
console.log(dict)
type WalletAc = {
	accountType: number
	operation: number
	walletAccountConfigId: number
	walletAccountId: number
}
const { APP_ENV } = store.getState().counter

const ICON_KEYS = Object.keys(import.meta.glob('./images/*.png'))

const ICONS = (
	await Promise.all(
		await Promise.all(Object.values(import.meta.glob('./images/*.png'))).then(list => {
			console.log(list)
			return list.map(async item => {
				return ((await item()) as { default: string }).default
			})
		})
	)
).reduce((page: Record<string, string>, cur: string, index: number) => {
	page[ICON_KEYS[index]] = cur
	return page
}, {})

export default function index() {
	const [loading, setLoading] = useState(false)
	const [account, setAccount] = useState<{
		customerName: string
		walletAccountConfigVOList: WalletAc[]
		creditAccountConfigList: WalletAc[]
		rebateAccountConfigList: WalletAc[]
	}>()
	useEffect(() => {
		getList()
		console.log('APP_ENV', APP_ENV)
	}, [])
	const getList = async () => {
		let res: any = await getWalletList()
		console.log(res)
		if (res.code === '00000') {
			let { data } = res
			setAccount({
				customerName: data.customerName,
				walletAccountConfigVOList: [...data?.balanceAccountConfigList ?? [], ...data.creditAccountConfigList ?? [], ...data?.rebateAccountConfigList ?? []],
				creditAccountConfigList: data?.creditAccountConfigList,
				rebateAccountConfigList: data?.rebateAccountConfigList
			})
			console.log('account', account)
		}
	}
	useEffect(() => {
		console.log('account', account)
	}, [account])
	const goJump = async (item: WalletAc) => {
		console.log(item)
		setLoading(true)
		try {
			let res: any = await getJumpToken({
				// accountType: item.accountType,
				terminalType: '11801',
				walletAccountConfigId: item.walletAccountConfigId,
				walletAccountId: item.walletAccountId
			})
			console.log(res)
			// return
			if (res.code === '00000') {
				setLoading(false)
				window.open(res.data)
				// switch (APP_ENV) {
				// 	case 'qa':
				// 	case 'dev':
				// 		window.open(`https://qawallet.gree.com:9863/#/login?info=${res.data}`)
				// 		break
				// 	case 'uat':
				// 		window.open(`https://uatwallet.gree.com:9863/#/login?info=${res.data}`)
				// 		break
				// 	default:
				// 		break
				// }
			}
		} catch (error) {
			setLoading(false)
		}
	}
	const openWallet = async (item: WalletAc) => {
		console.log(item)
		setLoading(true)
		try {
			let res: any = await openAccount({
				accountType: item?.accountType,
				walletAccountConfigId: item.walletAccountConfigId,
				walletAccountId: item.walletAccountId
			})
			console.log(res)
			if (res.code === '00000') {
				setLoading(false)

				message.success('账户开通成功')
				getList()
			}
		} catch (error) {
			setLoading(false)
		}
	}
	console.log(import.meta.glob('./images/*.png')[`./images/bg1.png`]())
	return (
		<div className={modules.wallet}>
			<p className={modules.title}>{account?.customerName}</p>
			<div>
				{!account?.walletAccountConfigVOList.length ? (
					<div className={modules.noData}>
						<div>
							<img src={noData} />
						</div>
						<div style={{ fontSize: 16, color: '#333', lineHeight: '60px' }}>暂无数据</div>
					</div>
				) : (
					<div className={modules['list-box']}>
						{account?.walletAccountConfigVOList?.map((item, index) => {
							return (
								<div className={modules.walletItem} key={index}>
									<img className={modules.bg} src={ICONS[`./images/bg${index + 1}.png`]} alt="" />
									<div className={modules['walletItem-cont']}>
										<p>{dict.finance_wallet_account_type[item?.accountType]}</p>
										{item.operation == 1 ? (
											<Button
												style={{
													border: 'none',
													backgroundColor: '#ffaa3f',
													color: '#fff',
													width: '96px'
												}}
												loading={loading}
												onClick={() => goJump(item)}
											>
												查看
											</Button>
										) : (
											<Button
												style={{ border: 'none', width: '96px' }}
												type="primary"
												loading={loading}
												onClick={() => openWallet(item)}
											>
												开通
											</Button>
										)}
									</div>
								</div>
							)
						})}
					</div>
				)}
			</div>
		</div>
	)
}
