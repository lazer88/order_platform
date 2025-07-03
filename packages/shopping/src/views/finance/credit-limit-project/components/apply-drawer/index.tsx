import Drawer from '@/components/drawer'
import FormRender, { FormInstance, Schema } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import { CN_RULES_BOOLEAN } from '@/const'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { FC, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import ChooseContractWidget from '../choose-contract-widget'
import ScrollBar from '@/components/scroll-bar'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { DefaultOptionType } from '@shared/deps/antd'
import {
	addProjectCreditLimit,
	checkProjectApplicationType,
	checkProjectCreditLimit,
	downloadProjectCreditLimitFile,
	editProjectCreditLimit,
	getContractSignTypeList
} from '@/api/finance/project-credit-limit'
import { pick } from '@shared/deps/lodash'
import { Button, message } from '@shared/deps/antd'
import { getListCreditAccountDetails } from '@/api/finance/company-credit-limit'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { IAuthContractOpptyInfoItem, ICreditLimitApplicationTypeRes } from '@/interface/credit-limit'
import { downLoadFileFromID, toPrice } from '@/utils/common'
import Style from './index.module.scss'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import { APPLICATION_TYPE } from '@/views/finance/credit-limit-company/company/config'

interface IProps {
	open: boolean
	onClose?: (refresh?: boolean) => void
	isCheck?: boolean
	dict?: Record<string, any>
	id?: number
}

const ApplyDrawer: FC<IProps> = ({ open, onClose, isCheck = false, dict, id }) => {
	const formRef = useRef<FormInstance>(null)
	const { user } = useSelector((store: StoreState) => store.counter)
	const [accountOptions, setAccountOptions] = useState<DefaultOptionType[]>([])
	const [modalLoading, setModalLoading] = useState(false)
	const [customerOptions, setCustomerOptions] = useState<DefaultOptionType[]>([])
	// 回显合同数据
	const [defaultContractOption, setDefaultContractOption] = useState<DefaultOptionType[]>([])

	const [confirmData, setConfirmData] = useSetState<ConfirmProps>({
		visible: false,
		title: '提示',
		warningMsg: undefined,
		description: undefined,
		content: undefined
	})

	const [applicationType, setApplicationType] = useSetState<ICreditLimitApplicationTypeRes>({
		isAssign: false,
		unfinished: false
	})

	const handleOk = useMemoizedFn(async () => {
        const values = await formRef.current?.validateFields()
        const hiddenValues = await formRef.current?.getHiddenValues()
		const customer = customerOptions.find(i => i.value === values?.customerId)
		const params: any = {
			...pick(values, [
				'accountDetailId',
				'applicationLimit',
				'applicationReason',
				'applicationType',
				'contractId',
				'customerId',
				'contractNo'
			]),
			contractName: hiddenValues?.contractName,
			customerName: customer?.label
		}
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
				const res = await addProjectCreditLimit(params)
				if (res.code === '00000') {
					message.success('额度申请提交成功')
					handleCloseDrawer?.(true)
				}
			} else {
				setModalLoading(true)
				params.id = id
				const res = await editProjectCreditLimit(params)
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
			} else {
				message.error(e?.msg ?? e?.message)
			}
		} finally {
			setModalLoading(false)
		}
	})

	// 获取受理方
	const getReceiverCompany = useMemoizedFn(async () => {
		// 项目受理方取token接口的outletsName
		formRef.current?.setValues({
			receiverName: user.outletsName
		})
	})

	// 获取详情
	const getCreditLimit = useMemoizedFn(async () => {
		if (!id) {
			return
		}
		checkProjectCreditLimit(id).then(({ data }) => {
			formRef.current?.setValues({
				...data,
				applicationType: String(data.applicationType),
				file: data.file ? [data.file] : undefined,
				opptyCode: data.projectInfo.opptyCode,
				opptyName: data.projectInfo.opptyName,
				projectCode: data.projectInfo.projectCode,
				projectName: data.projectInfo.projectName
			})
			if (isCheck) {
				setCustomerOptions([
					{
						label: data.customerName,
						value: data.customerId
					}
				])
			} else {
				getContractCustomer(data.contractId)
			}
			// 回显申请类型
			if (data.applicationType === APPLICATION_TYPE.DONATE) {
				setApplicationType({
					isAssign: true
				})
			}
			setDefaultContractOption([
				{
					label: data.contractName,
					value: data.contractId
				}
			])
			getCustomerAccount(data.customerId)
		})
	})

	useEffect(() => {
		if (open) {
			if (id) {
				getCreditLimit()
			} else {
				getReceiverCompany()
			}
		}
	}, [open])

	const handleClose = useMemoizedFn(async () => {
		const values = await formRef.current?.getValues()
		const whiteList = ['receiverName']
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
		onClose?.(refresh)
		setApplicationType({
			isAssign: false,
			unfinished: false
		})
		setCustomerOptions([])
		setAccountOptions([])
	})

	const getContractCustomer = useMemoizedFn(async (contractId: number) => {
		getContractSignTypeList({ contractInfoId: contractId }).then(({ data }) => {
			const customerOptions =
				data?.map((i: { customerName: string; customerId: number }) => {
					return {
						label: i.customerName,
						value: i.customerId
					}
				}) ?? []
			setCustomerOptions(customerOptions)
		})
	})

	// 合同改变时
	const handleChangeContract = useMemoizedFn((data: IAuthContractOpptyInfoItem) => {
		formRef.current?.setValues({
			contractName: data.contractName,
			contractNo: data.contractNo,
			contractDeviceTotalPrice: `￥${toPrice(data.devicePrice)}`,
			opptyCode: data.opptyCode,
			opptyName: data.opptyName,
			projectCode: data.opptyProjectCode,
			projectName: data.opptyProjectName,
            customerId: undefined,
            accountDetailId: undefined
		})
		getContractCustomer(data.id)
	})

	// 合同取消时重置
	const handleResetContract = useMemoizedFn(() => {
		formRef.current?.setValues({
			contractName: undefined,
			contractNo: undefined,
			contractDeviceTotalPrice: undefined,
			opptyCode: undefined,
			opptyName: undefined,
			projectCode: undefined,
			projectName: undefined,
			customerId: undefined,
			accountDetailId: undefined
		})
		setCustomerOptions([])
		setAccountOptions([])
		resetApplicationType()
	})

	const handleDownloadFile = useMemoizedFn(fileId => {
		if (id) {
			const file = formRef.current?.getValueByPath('file')
			downLoadFileFromID({ fileId, id }, file?.[0]?.name, downloadProjectCreditLimitFile)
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
				},
				contractId: {
					widget: 'ChooseContractWidget',
					type: 'array',
					title: '选择合同',
					required: true,
					disabled: isCheck,
					rules: [{ required: true, message: '请选择合同' }],
					props: {
						allowClear: true,
						placeholder: '请选择账户',
						options: [{ label: '请选择', value: 1 }],
						onChangeContract: handleChangeContract,
						onResetContract: handleResetContract,
						defaultOptions: defaultContractOption,
                        searchObj: {
                            isSignStatusOrQueries: true
                        }
					}
				},
				contractName: {
					type: 'string',
					title: '合同名称',
					hidden: true
				},
				contractNo: {
					type: 'string',
					title: '合同编号',
					readOnly: true,
					required: true
				},
				contractDeviceTotalPrice: {
					type: 'string',
					title: '合同设备总价(元)',
					readOnly: true,
					required: true
				},
				customerId: {
					widget: 'select',
					type: 'array',
					title: '选择客户',
					required: true,
					disabled: isCheck,
					rules: [{ required: true, message: '请选择客户' }],
					props: {
						allowClear: true,
						placeholder: '请选择客户',
						options: customerOptions
					}
				},
				accountDetailId: {
					widget: 'select',
					type: 'array',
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
					title: '申请额度(元)',
					required: true,
					disabled: isCheck,
					rules: [{ required: true, message: '请输入申请额度(元)' }],
					props: {
						placeholder: '请输入申请额度(元)',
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
						maxLength: 800,
						showCount: true,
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
				},
				titleBar: {
					widget: 'TitleBar',
					labelWidth: 10,
					type: 'string',
					width: '100%',
					title: '',
					props: {
						label: '项目信息'
					}
				},
				opptyCode: {
					span: 24,
					type: 'string',
					title: '商机编号',
					readOnly: true,
					required: true
				},
				opptyName: {
					span: 24,
					type: 'string',
					title: '商机名称',
					readOnly: true,
					required: true
				},
				projectCode: {
					span: 24,
					type: 'string',
					title: '项目编号',
					readOnly: true,
					required: true
				},
				projectName: {
					span: 24,
					type: 'string',
					title: '项目名称',
					readOnly: true,
					required: true
				}
			}
		}
	}, [isCheck, dict, accountOptions, customerOptions, defaultContractOption, applicationType.isAssign])

	const handleCloseConfirm = useMemoizedFn(() => {
		setConfirmData({
			visible: false,
			content: undefined,
			description: undefined,
			warningMsg: undefined,
			footer: undefined
		})
	})

	// 获取客户的账户信息
	const getCustomerAccount = useMemoizedFn(async (customerId: number) => {
		const res = await getListCreditAccountDetails({
			businessId: customerId,
			businessType: 2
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

	// 选择客户时
	const handleChangeCustomerId = useMemoizedFn((customerId: number) => {
		formRef.current?.setValueByPath('accountDetailId', undefined)
		resetApplicationType()
		getCustomerAccount(customerId)
	})

	// 申请判断
	const handleCheckApplicationType = useMemoizedFn(async (accountDetailId?: number) => {
		if (!accountDetailId) {
			resetApplicationType()
			return
		}
		const contractId = await formRef.current?.getValueByPath('contractId')
		const res = await checkProjectApplicationType({
			accountDetailId,
			contractId,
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
				width={600}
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
                        removeHiddenData={false}
						watch={{
							customerId: handleChangeCustomerId,
							contractId: value => console.log('contractId', value),
							accountDetailId: handleCheckApplicationType
						}}
						ref={formRef}
						schema={schema}
						widgets={{ TitleBar, ChooseContractWidget }}
					/>
				</ScrollBar>
			</Drawer>
			<ConfirmModal {...confirmData} onCancel={handleCloseConfirm} />
		</>
	)
}

export default ApplyDrawer
