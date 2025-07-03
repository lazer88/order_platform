import Drawer from '@/components/drawer'
import FormRender, { FormInstance } from '@/components/form-render'
import TitleBar from '@/components/title-bar'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { FC, useEffect, useMemo, useRef, useState } from '@shared/deps/react'

import ScrollBar from '@/components/scroll-bar'
import { DefaultOptionType } from '@shared/deps/antd'
import { downloadProjectCreditLimitFile, getContractSignTypeList } from '@/api/finance/project-credit-limit'
import { pick } from '@shared/deps/lodash'
import { Button, message } from '@shared/deps/antd'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { IAuthContractOpptyInfoItem } from '@/interface/credit-limit'
import { downLoadFileFromID } from '@/utils/common'
import Style from './index.module.scss'
import ChooseContractWidget from '@/views/finance/credit-limit-project/components/choose-contract-widget'
import { applySchema } from '../../config'
import {
	createConfirmPaymentApply,
	getConfirmPaymentDetail,
	getContractSignCustomerTypeList,
	updateConfirmPaymentApply
} from '@/api/finance/confirm-payment'
import dayjs from '@shared/deps/dayjs'
import { cx } from '@shared/deps'
interface IProps {
	open: boolean
	onClose?: (refresh?: boolean) => void
	isCheck?: boolean
	id?: number
}

const ApplyDrawer: FC<IProps> = ({ open, onClose, isCheck = false, id }) => {
	const formRef = useRef<FormInstance>(null)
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

	const handleOk = useMemoizedFn(async () => {
		const values = await formRef.current?.validateFields()
		const hiddenValue = await formRef.current?.getHiddenValues()
		const customer = customerOptions.find(i => i.value === values?.customerId)
		const params: any = {
			...pick(values, [
				'customerId',
				'contractNo',
				'contractId',
				'payAmount',
				'payerAccountNumber',
				'payerName',
				'tranSerialNumber'
			]),
			payTime: dayjs(values?.payTime).valueOf(),
			contractName: hiddenValue.contractName,
			customerName: customer?.label,
			customerArchivesId: customer?.customerArchivesId
		}
		setModalLoading(true)
		if (values?.file?.length) {
			const file = values?.file[0]
			params.uploadFile = {
				id: file?.id,
				name: file?.name,
				ossUrl: file?.src,
				size: file?.size,
				type: 1 // 1是图片，2是文件
			}
		}
		try {
			if (!id) {
				const res = await createConfirmPaymentApply(params)
				if (res.code === '00000') {
					message.success('认款申请提交成功')
					handleCloseDrawer?.(true)
				}
			} else {
				setModalLoading(true)
				params.id = id
				const res = await updateConfirmPaymentApply(params)
				if (res.code === '00000') {
					message.success('认款申请提交成功')
					handleCloseDrawer?.(true)
				}
			}
		} catch (e: any) {
			const err = e?.response?.data ?? e
			if (err?.popupType === 2) {
				setConfirmData({
					visible: true,
					width: 360,
					title: '操作失败',
					description: '提交认款申请',
					warningMsg: '操作失败，请检查',
					content: err?.msg,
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
				message.error(err?.msg ?? err?.message)
			}
		} finally {
			setModalLoading(false)
		}
	})

	// 获取详情
	const getConfirmPayment = useMemoizedFn(async () => {
		if (!id) {
			return
		}
		getConfirmPaymentDetail(id).then(({ data }) => {
			if (isCheck) {
				formRef.current?.setValues({
					...data,
					file: data.financeFileDisplayVO
						? [{ ...data.financeFileDisplayVO, src: data.financeFileDisplayVO.ossUrl }]
						: undefined,
					contractId: data.contractName,
					customerId: data.customerName,
					payTime: dayjs(data.payTime)?.format('YYYY-MM-DD HH:mm:ss')
				})
				setCustomerOptions([
					{
						label: data.customerName,
						value: data.customerId
					}
				])
			} else {
				formRef.current?.setValues({
					...data,
					payTime: data.payTime ? dayjs(data.payTime)?.format('YYYY-MM-DD HH:mm:ss') : undefined,
					file: data.financeFileDisplayVO
						? [{ ...data.financeFileDisplayVO, src: data.financeFileDisplayVO.ossUrl }]
						: undefined
				})
				getContractCustomer(data.contractId)
			}

			setDefaultContractOption([
				{
					label: data.contractName,
					value: data.contractId
				}
			])
		})
	})

	useEffect(() => {
		if (open) {
			if (id) {
				getConfirmPayment()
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
				width: 360,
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
		setCustomerOptions([])
	})

	const getContractCustomer = useMemoizedFn(async (contractId: number) => {
		getContractSignCustomerTypeList(contractId).then(({ data }) => {
			const customerOptions =
				data?.map((i: { customerName: string; customerId: number; customerArchivesId: number }) => {
					return {
						label: i.customerName,
						value: i.customerId,
						customerArchivesId: i.customerArchivesId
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
			customerId: undefined
		})
		getContractCustomer(data.id)
	})

	// 合同取消时重置
	const handleResetContract = useMemoizedFn(() => {
		formRef.current?.setValues({
			contractName: undefined,
			contractNo: undefined,
			customerId: undefined
		})
		setCustomerOptions([])
	})

	const handleDownloadFile = useMemoizedFn(fileId => {
		if (id) {
			const file = formRef.current?.getValueByPath('file')
			downLoadFileFromID({ fileId, id }, file?.[0]?.name, downloadProjectCreditLimitFile)
		}
	})

	const handleCloseConfirm = useMemoizedFn(() => {
		setConfirmData({
			visible: false,
			content: undefined,
			description: undefined,
			warningMsg: undefined,
			footer: undefined
		})
	})

	// 选择客户时回填付款人名称
	const handleChangeCustomerId = useMemoizedFn((customerId: number) => {
		const customer = customerOptions.find(i => i.value === customerId)
		formRef.current?.setValueByPath('payerName', customer?.label)
	})

	const schema = useMemo(() => {
		return applySchema({
			isCheck,
			customerOptions,
			handleDownloadFile,
			handleChangeContract,
			handleResetContract,
			defaultContractOption
		})
	}, [isCheck, customerOptions, handleDownloadFile, handleChangeContract, handleResetContract, defaultContractOption])

	return (
		<>
			<Drawer
				className={Style['drawer-wrapper']}
				closeButtonProps={isCheck ? { value: '关闭', type: 'primary' } : undefined}
				okButtonProps={{ loading: modalLoading, show: !isCheck }}
				width={600}
				onClose={handleClose}
				onOk={handleOk}
				title={isCheck ? '认款申请详情' : '认款申请'}
				open={open}
				footer={
					<div className={Style['footer-node']}>
						<Button type="primary" ghost onClick={handleClose}>
							{isCheck ? '关闭' : '取消'}
						</Button>

						{!isCheck && (
							<Button loading={modalLoading} type="primary" onClick={handleOk}>
								提交
							</Button>
						)}
					</div>
				}
			>
				<ScrollBar>
					<FormRender
						className={cx({
							[Style['drawer-form']]: isCheck
						})}
						colon={isCheck}
						watch={{
							customerId: handleChangeCustomerId,
							contractId: value => console.log('contractId', value)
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
