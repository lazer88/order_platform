import React, { useEffect, useState, useRef } from '@shared/deps/react'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import { message, Button } from '@shared/deps/antd'
import ComDawer from '@/components/drawer'
import modules from './config.module.scss'
import { configWallet } from '@/api/finance/customer-wallet'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { useSetState } from '@shared/deps/ahooks'
interface Props {
	open: boolean
	onClose: Function
	customerName: string
	availableAccountTypeList: string[]
	openedAccountTypeList: number[]
	dict: Record<string, any>
	id: number
	getList: () => void
}

const ConfigModal = (props: Props) => {
	const { open, onClose, customerName, availableAccountTypeList, openedAccountTypeList, dict, id, getList } = props
	const [modalData, setModalData] = useSetState<ConfirmProps>({
		visible: false,
		title: '',
		description: ''
	})
	const formRef = useRef<FormInstance>(null)
	const [options, setOptions] = useState([])
	const configSchema: Schema = {
		type: 'object',
		column: 1,
		labelCol: 4,
		fieldCol: 18,
		displayType: 'row',
		properties: {
			customerName: {
				type: 'string',
				title: '客户名称',
				readOnly: true
			},
			openedAccountTypeList: {
				type: 'string',
				title: '已开账户',
				readOnly: true
			},
			openAccount: {
				title: '可开账户',
				type: 'array',
				widget: 'select',
				required: true,
				props: {
					mode: 'multiple',
					options: dict?.map.finance_wallet_account_type.map((v: { value: string }) => {
						if (openedAccountTypeList.includes(Number(v.value))) {
							return {
								...v,
								disabled: true
							}
						}
						return v
					})
				}
			}
		}
	}

	useEffect(() => {
		if (open) {
			formRef.current?.setValues({
				customerName,
				openedAccountTypeList:
					openedAccountTypeList.map(code => dict?.finance_wallet_account_type?.[code]).join(',') ?? '-',
				openAccount: availableAccountTypeList
			})
			// getOptions()
		}
	}, [open])
	useEffect(() => {
		console.log(openedAccountTypeList);

	}, [options])

	//  禁用的选项处理
	// const getOptions = () => {
	// 	const options = dict.map.finance_wallet_account_type.filter((i: { name: string; value: string }) => {
	// 		if (openedAccountTypeList.includes(i.value)) {
	// 			return { ...i, disabled: true }
	// 		}
	// 	})
	// 	setOptions(options)
	// }

	// const getContext = () => {
	// 	const context = openedAccountTypeList.map((i: string) => {
	// 		return dict.finance_wallet_account_type[i]
	// 	})
	// 	return context.join(',')
	// }

	const onOk = () => {
		formRef.current?.validateFields().then((values: any) => {
			const params = {
				id: id,
				availableAccountTypeList: values.openAccount
			}
			configWallet(params)
				.then((res: any) => {
					if (res.code == '00000') {
						message.success('配置成功')
						onClose()
						getList()
					}
				})
				.catch(err => {
					if (err.popupType === 2 && err.code === 'G2663') {
						setModalData({
							visible: true,
							title: '配置保存失败',
							description: `${err.msg}`,
							warningMsg: '保存失败，请检查!',
							errList: (
								<div style={{ display: 'flex', flexWrap: 'wrap' }}>
									{err.data.map((i: number) => {
										return (
											<span
												style={{
													background: '#d9d7e4',
													borderRadius: '3px',
													padding: '5px 8px',
													marginRight: 10,
													marginBottom: 10
												}}
											>
												{dict.finance_wallet_account_type[i]}
											</span>
										)
									})}
								</div>
							),
							footer: [
								<Button type="primary" onClick={() => setModalData({ visible: false })}>
									确定
								</Button>
							]
						})
					}
				})
		})
	}

	return (
		<>
			<ComDawer
				open={open}
				title="配置"
				width={632}
				okButtonProps={{ value: '保存' }}
				onClose={() => onClose()}
				onOk={() => onOk()}
				className={modules['config-drawer']}
			>
				<FormRender schema={configSchema} ref={formRef} />
			</ComDawer>
			<ConfirmModal {...modalData} width={720} onCancel={() => setModalData({ visible: false })} />
		</>
	)
}

export default ConfigModal
