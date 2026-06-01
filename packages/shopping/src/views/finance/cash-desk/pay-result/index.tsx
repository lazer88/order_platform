import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Button, Space } from '@shared/deps/antd'
import { BASE_PATH, toPath, stripPath } from '@/const'
import React, { useEffect, useState } from '@shared/deps/react'
import modules from './index.module.scss'
import themeConfigToken from '@/const/theme-config-token'

import { toPrice } from '@/utils/common'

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
	const navigate: any = useNavigate()
	const [resultType, setResultType] = useState(1)
	const { state }: any = useLocation()
	useEffect(() => {
		console.log(state)
		if (state?.msg) {
			setResultType(2)
		} else {
			setResultType(1)
		}
	}, [])
	const goDetail = () => {
		if (state?.type == 1) {
			navigate('/order-center/order/detail', { state: { id: state?.id } })
		} else {
			navigate('/send-out-goods/send-order/detail', { state: { id: state?.id } })
		}
	}
	return (
		<div>
			<div className={modules['pay-result']}>
				<Space direction="vertical" style={{ width: '100%', marginTop: '100px' }} align="center">
					<img
						style={{ width: '80px', height: '80px' }}
						src={ICONS[`./images/icon${resultType}.png`]}
						alt=""
					/>
					<div style={{ fontSize: '16px', color: '#333', fontWeight: 'bold' }}>
						{resultType === 1 ? '支付成功' : '支付失败'}
					</div>
					{resultType === 2 ? <div style={{ color: '#F03C3C' }}>{state?.msg}</div> : <></>}

					<div className={modules.order}>
						<div className={modules['order-item']} style={{ marginBottom: '16px' }}>
							{state?.type == 1 ? '订单号' : '发货单号'}：<span>{state?.oddNum}</span>
						</div>
						<div className={modules['order-item']}>
							支付金额：
							<span className={modules.money}>￥{state?.money ? toPrice(state?.money) : '--.--'}</span>
						</div>
					</div>
					<Space style={{ marginTop: '32px' }} size={16}>
						<Button
							style={{ color: themeConfigToken.colorPrimary, borderColor: themeConfigToken.colorPrimary }}
							onClick={goDetail}
						>
							查看{state?.type == 1 ? '订单' : '发货单'}
						</Button>
						{resultType === 1 ? (
							<Button
								type="primary"
								onClick={() => {
									state?.type == 1 ? navigate('/') : navigate('/send-out-goods/send-order')
								}}
							>
								{state?.type == 1 ? '返回商城' : '继续申请发货单'}
							</Button>
						) : (
							<Button
								type="primary"
								onClick={() => {
									navigate(-1)
								}}
							>
								重新支付
							</Button>
						)}
					</Space>
				</Space>
			</div>
		</div>
	)
}
