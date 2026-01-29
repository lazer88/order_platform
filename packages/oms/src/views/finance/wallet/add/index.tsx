import React, { useState, useRef } from '@shared/deps/react'
import { Form, Steps, Col, Row } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import ChooseCustomer, { Item } from './components/choose-customer'
import ConfigAccount from './components/config-account'
import Finish from './components/finish'
import ScrollBar from 'react-custom-scrollbars'
import { getDictInfo } from '@/utils/common'
import { createWallet } from '@/api/finance/customer-wallet'
import modules from './index.module.scss'
import { STRUCTURE } from '@/utils/dict.handler'

const dict = await getDictInfo('finance_wallet_account_type,finance_wallet_business_type', false, STRUCTURE.OBJECT_MAP)

const Index = () => {
	const [current, setCurrent] = useState<number>(0) //当前进度
	let wholeData = useRef<{ customerData: any }>({ customerData: [] }) // 全部数据
	const formRef1 = useRef<any>()
	const formRef2 = useRef<any>()
	const [failData, setFailData] = useSetState<{ data: any; failNum: number; successNum: number }>({
		data: [],
		failNum: 0,
		successNum: 0
	})
	const [loading, setLoading] = useState(false)
	const onFormFinish = async (name: string, { values, forms }: { values: any; forms: any }) => {
		if (name === 'step1') {
			wholeData.current = { ...wholeData.current, customerData: formRef1.current?.data }
			next()
		}
		if (name === 'step2') {
			formRef2.current.submit().then((res: any) => {
				if (res[0].fillingMethod == 1) {
					//  统一填写
					const data = wholeData.current.customerData.map((i: any) => {
						return { ...i, accountType: res[0].accountType }
					})
					wholeData.current = { ...wholeData.current, customerData: data }
				} else {
					//  分别填写
					const data = wholeData.current.customerData.map((i: any) => {
						return { ...i, accountType: res[1][i.id].accountType }
					})
					wholeData.current = { ...wholeData.current, customerData: data }
				}
				const params = {
					walletAccountConfigList: wholeData.current.customerData.map(
						(i: Item & { accountType: string[] }) => {
							return {
								businessId: i.id,
								accountType: i.accountType,
								businessType: i.type.split('-')[1] === 'channel' ? 1 : 2
							}
						}
					)
				}
				console.log(params)
				setLoading(true)
				createWallet(params)
					.then((res: any) => {
						if (res.code == '00000') {
							setFailData({
								data: res.data.failVOList,
								failNum: res.data.failNum,
								successNum: res.data.successNum
							})
							next()
						}
					})
					.finally(() => {
						setLoading(false)
					})
			})
		}
	}

	const prev = () => {
		setCurrent(current - 1)
	}
	const next = () => {
		setCurrent(current + 1)
	}

	const initAdd = () => {
		setCurrent(0)
		wholeData.current.customerData = []
	}

	const steps = [
		{
			title: '选择客户',
			content: <ChooseCustomer formRef={formRef1} chooseData={wholeData.current.customerData} />
		},
		{
			title: '配置可开账户',
			content: (
				<ConfigAccount
					prev={prev}
					formRef={formRef2}
					chooseData={wholeData.current.customerData}
					dict={dict}
					loading={loading}
				/>
			)
		},
		{
			title: '完成',
			content: <Finish failData={failData} dict={dict} initAdd={initAdd} />
		}
	]

	return (
		<div style={{ height: '100%' }} className={modules.add}>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 185px)' }}>
				<Row style={{ marginBottom: '32px' }}>
					<Col span={12} offset={6}>
						<Steps current={current} labelPlacement="vertical" items={steps}></Steps>
					</Col>
				</Row>
				<Form.Provider onFormFinish={onFormFinish}>{steps[current].content}</Form.Provider>
			</ScrollBar>
		</div>
	)
}

export default Index
