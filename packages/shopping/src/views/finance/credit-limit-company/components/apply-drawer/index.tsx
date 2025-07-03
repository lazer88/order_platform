import {
	addCompanyCreditLimit,
	checkCompanyApplicationType,
	checkCompanyCreditLimit,
	downloadCompanyCreditLimitFile,
	editCompanyCreditLimit,
	getListCreditAccountDetails
} from '@/api/finance/company-credit-limit'
import { getReceiverCompanyName } from '@/api/finance/price-apply'
import Drawer from '@/components/drawer'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import { CN_RULES_BOOLEAN } from '@/const'
import { StoreState } from '@/store'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { DefaultOptionType } from '@shared/deps/antd'
import { FC, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { useSelector } from 'react-redux'
import { pick } from '@shared/deps/lodash'
import { Button, message } from '@shared/deps/antd'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { downLoadFileFromID } from '@/utils/common'
import ScrollBar from '@/components/scroll-bar'
import { ICreditLimitApplicationTypeRes } from '@/interface/credit-limit'
import { APPLICATION_TYPE } from '../../company/config'
import Style from './index.module.scss'
import { ExclamationCircleTwoTone } from '@ant-design/icons'

interface IProps {
	open: boolean
	onClose?: (refresh?: boolean) => void
	isCheck?: boolean
	id?: number
	dict?: Record<string, any>
}

const ApplyDrawer: FC<IProps> = ({ open, onClose, isCheck = false, id, dict }) => {
	const formRef = useRef<FormInstance>(null)
	const { user } = useSelector((store: StoreState) => store.counter)
	const [accountOptions, setAccountOptions] = useState<DefaultOptionType[]>([])

	const [modalLoading, setModalLoading] = useState(false)

	const [applicationType, setApplicationType] = useSetState<ICreditLimitApplicationTypeRes>({
		isAssign: false,
		unfinished: false
	})

	const [confirmData, setConfirmData] = useSetState<ConfirmProps>({
		visible: false,
		title: '提示',
		warningMsg: undefined,
		description: undefined,
		content: undefined
	})

	const handleOk = useMemoizedFn(async () => {
		const values = await formRef.current?.validateFields()
		const params: any = pick(values, [
			'accountDetailId',
			'applicationLimit',
			'applicationReason',
			'applicationType',
			'customerName'
		])
		setModalLoading(true)
		if (values?.file?.length) {
			const file = values?.file[0]
			params.file = {
				id: file?.id,
				name: file?.name,
				ossUrl: file?.src
			}
		}
		try {
			if (!id) {
				const res = await addCompanyCreditLimit(params)
				if (res.code === '00000') {
					message.success('额度申请提交成功')
					handleCloseDrawer?.(true)
				}
			} else {
				setModalLoading(true)
				params.id = id
				const res = await editCompanyCreditLimit(params)
				if (res.code === '00000') {
					message.success('额度申请提交成功')
					handleCloseDrawer?.(true)
				}
			}
		} catch (e: any) {
			if (e?.popupType === 2) {
				setConfirmData({
					visible: true,
					title: '操作失败',
					description: '提交额度申请',
					warningMsg: '操作失败，请检查',
					content: e?.msg,
					footer: [
						{
							key: 'submit',
							type: 'primary',
							onClick: () => handleCloseConfirm?.(),
							btnText: '确定'
						}
					]
				})
			}
		} finally {
			setModalLoading(false)
		}
	})

	// 获取受理方
	const getReceiverCompany = useMemoizedFn(async () => {
		getReceiverCompanyName().then(({ data }) => {
			if (data?.id) {
				// 存在受理方
				formRef.current?.setValues({
					receiverName: data?.name
				})
			} else {
				formRef.current?.setErrorFields([{ name: 'receiverName', error: ['受理方不存在'] }])
			}
		})
	})

	// 客户【信用类】的已开账户列表
	const getCreditAccount = useMemoizedFn(async () => {
		getListCreditAccountDetails({
			businessId: user.outletsId,
			businessType: 1
		}).then(({ data }) => {
			const accountOptions = data?.map((i: { accountTypeName: string; id: number }) => {
				return {
					label: i.accountTypeName,
					value: i.id
				}
			})
			setAccountOptions(accountOptions)
		})
	})

	// 获取详情
	const getCreditLimit = useMemoizedFn(async () => {
		if (!id) {
			return
		}
		checkCompanyCreditLimit(id).then(({ data }) => {
			// 回显申请类型
			if (data.applicationType === APPLICATION_TYPE.DONATE) {
				setApplicationType({
					isAssign: true
				})
			}
			formRef.current?.setValues({
				...data,
				applicationType: String(data.applicationType),
				file: data.file ? [data.file] : undefined
			})
		})
	})

	useEffect(() => {
		if (open) {
			getCreditAccount()
			if (id) {
				getCreditLimit()
			} else {
				getReceiverCompany()
				formRef.current?.setValues({
					customerName: user.outletsName
				})
			}
		}
	}, [open])

	const handleClose = useMemoizedFn(async () => {
		const values = await formRef.current?.getValues()
		const whiteList = ['receiverName', 'customerName']
		const hasChangeKeys = !!Object.keys(values).filter(i => !whiteList.includes(i)).length
		// 检测是否有修改
		if (hasChangeKeys && !isCheck) {
			setConfirmData({
				title: '提示',
				visible: true,
				content: '当前内容未保存、是否继续关闭？',
				warningMsg: '关闭弹窗将不会保存已填写的内容！',
				onConfirm: () => {
					handleCloseConfirm()
					handleCloseDrawer()
				}
			})
		} else {
			handleCloseDrawer()
		}
	})

	const handleCloseDrawer = useMemoizedFn((refresh?: boolean) => {
		formRef.current?.resetFields()
		setApplicationType({
			unfinished: false,
			isAssign: false
		})
		onClose?.(refresh)
		setAccountOptions([])
	})

	const handleDownloadFile = useMemoizedFn(fileId => {
		if (id) {
			const file = formRef.current?.getValueByPath('file')
			downLoadFileFromID({ fileId, id }, file?.[0]?.name, downloadCompanyCreditLimitFile)
		}
	})

	const schema: Schema = useMemo(() => {
		return {
			type: 'object',
			column: 1,
			labelWidth: 140,
			displayType: 'row',
			properties: {
				receiverName: {
					type: 'string',
					title: '受理方',
					readOnly: true,
					required: true
					// extra: `<div style="color: #ff4d4f">受理方不存在</div>`
				},
				customerName: {
					type: 'string',
					title: '客户名称',
					readOnly: true,
					required: true
				},
				accountDetailId: {
					widget: 'select',
					type: 'string',
					title: '选择账户',
					required: true,
					disabled: isCheck,
					rules: [{ required: true, message: '请选择账户' }],
					props: {
						allowClear: true,
						placeholder: '请选择账户',
						options: accountOptions
					}
				},
				applicationType: {
					widget: 'radio',
					title: '申请类型',
					required: true,
					disabled: isCheck,
					rules: [{ required: true, message: '请选择申请类型' }],
					props: {
						options: Array.isArray(dict?.map?.finance_credit_limit_application_type)
							? dict?.map?.finance_credit_limit_application_type?.filter?.(
									(i: DefaultOptionType) => {
										if (applicationType.isAssign) {
											return Number(i.value) === APPLICATION_TYPE.DONATE
										}
										return Number(i.value) !== APPLICATION_TYPE.DONATE
									}
							  )
							: []
					}
				},
				applicationLimit: {
					widget: 'inputNumber',
					title: '申请额度（元）',
					required: true,
					disabled: isCheck,
					rules: [{ required: true, message: '请输入申请额度（元）' }],
					props: {
						placeholder: '请输入申请额度（元）',
						min: 0.01,
						precision: 2,
						max: '99999999.99'
					}
				},
				applicationReason: {
					widget: 'textArea',
					title: '申请原因',
					required: true,
					disabled: isCheck,
					rules: [{ required: true, message: '请输入申请原因' }, ...CN_RULES_BOOLEAN],
					props: {
						placeholder: '请输入申请原因（800字符内）',
						showCount: true,
						maxLength: 800,
						rows: 5,
						style: {
							width: '100%'
						}
					}
				},
				file: {
					widget: 'inlineUpload',
					title: '附件',
					disabled: isCheck,
					props: {
						accept: '.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg',
						singleMaxSize: 10,
						maxNum: 1,
						upName: '上传附件',
						disable: isCheck,
						downloadFileFromID: handleDownloadFile
					}
				}
			}
		}
	}, [isCheck, dict, accountOptions, applicationType.isAssign])

	const handleCloseConfirm = useMemoizedFn(() => {
		setConfirmData({
			visible: false,
			content: undefined,
			description: undefined,
			warningMsg: undefined,
			footer: undefined
		})
	})

	// 申请判断
	const handleCheckApplicationType = useMemoizedFn(async (accountDetailId?: number) => {
		if (!accountDetailId) {
			resetApplicationType()
			return
		}
		const res = await checkCompanyApplicationType({
			accountDetailId,
			id
		})
		if (res.data.isAssign !== applicationType.isAssign) {
			formRef.current?.setValueByPath('applicationType', undefined)
		}
		if (res.data.isAssign) {
			formRef.current?.setValueByPath('applicationType', String(APPLICATION_TYPE.DONATE))
		}
		setApplicationType(res.data)
	})

	// 重置申请类型
	const resetApplicationType = useMemoizedFn(() => {
		setApplicationType({
			isAssign: false,
			unfinished: false
		})
		formRef.current?.setValueByPath('applicationType', undefined)
	})

	return (
		<>
			<Drawer
				className={Style['drawer-wrapper']}
				closeButtonProps={isCheck ? { value: '关闭', type: 'primary' } : undefined}
				okButtonProps={{ loading: modalLoading, show: !isCheck }}
				onClose={handleClose}
				onOk={handleOk}
				title="申请额度"
				open={open}
				footer={
					<div className={Style['footer-node']}>
						{applicationType.unfinished && (
							<div className={Style.tips}>
								<ExclamationCircleTwoTone className={Style['tips-icon']} twoToneColor="#FF5F67" />
								提示：存在未完成的信用额度申请单
							</div>
						)}
						<Button type="primary" ghost onClick={handleClose}>
							{isCheck ? '关闭' : '取消'}
						</Button>

						{!isCheck && (
							<Button
								disabled={applicationType.unfinished}
								loading={modalLoading}
								type="primary"
								onClick={handleOk}
							>
								提交
							</Button>
						)}
					</div>
				}
			>
				<ScrollBar>
					<TitleBar label="申请信息" />
					<FormRender
						watch={{
							accountDetailId: handleCheckApplicationType
						}}
						ref={formRef}
						schema={schema}
					/>
				</ScrollBar>
			</Drawer>
			<ConfirmModal {...confirmData} onCancel={handleCloseConfirm} />
		</>
	)
}

export default ApplyDrawer
