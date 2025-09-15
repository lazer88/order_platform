import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import React, { useEffect, useState, useRef } from '@shared/deps/react'
import { Form, Button, Input, Table, Space, message } from '@shared/deps/antd'
import { ModalTypeEnum } from '../../modal-type.enum'
import { deletePrice, submitPrice, updatePrice, voidPrice } from '@/api/finance/price-list'
// import CommodityFailModal from './commodity-fail-modal'
import { useSetState } from '@shared/deps/ahooks'
import modules from '../add/index.module.scss';
interface Props {
	visible: boolean
	operateType: string
	onClose: Function
	updateData?: Function
	failData?: { type: string; name: string, failMsg: string, data: JSX.Element, context: string }
	id: number | number[]
	updateModal?: Function
	num?: number
	batchDel?: Function
	title?: string,
	modalType?: string
	onConfirm?: Function
	onNext?: Function
}

const OperateModal = (props: Props) => {
	const { visible,
		operateType,
		onClose,
		failData,
		num,
		batchDel,
		title,
		modalType,
		onConfirm,
		onNext,
	} = props

	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: ''
	})
	const [valueInput, setValueInput] = useState('')
	const [statusInput, setStatusInput] = useState<'' | "warning" | "error" | undefined>('')

	useEffect(() => {
		if (visible) {
			openModal(operateType)
		} else {
			setValueInput('')
		}
	}, [visible, valueInput])

	const openModal = (type: string) => {
		const cancleBth = (
			<Button onClick={() => onClose()} ghost type="primary">
				取消
			</Button>
		)
		const confirmBth = <Button type="primary" onClick={() => onClose()}>确定</Button>
		const nextBth = <Button type="primary" onClick={() => onNext?.(props)}>继续新增</Button>
		const modalOption: { [key: string]: Omit<ConfirmProps, 'visible'> } = {
			[ModalTypeEnum.OPERATE_FAIL]: {
				title: '操作失败',
				width: 360,
				description: (
					<>
						<div>{`${failData?.type}价格表`}</div>
						<div style={{ fontWeight: 'normal', padding: '8px 0' }}>{failData?.context}</div>
					</>
				),
				warningMsg: '操作失败，请检查！',
				footer: [confirmBth]
			},
			[ModalTypeEnum.NEW_BATCH_DEL]: {
				title: '批量-操作确认',
				num: num,
				width: 360,
				description: (
					<>
						<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px' }}>{title}</div>
						{modalType === 'policy' ? <div>已勾选商品将填入以下政策点位</div> :
							<div>删除后，数据不可恢复</div>
						}
					</>
				),
				warningMsg: <div style={{ display: 'inline-table' }}>
					<div>请确认，是否继续？</div>
					{
						modalType === 'policy' ?
							<div style={{ marginTop: '10px' }}>
								<div>

									<div className={modules['span_A']}>
										<span className={modules['spot']}>政策点位</span>
									</div>
									<Input
										style={{ width: '135px', }}
										placeholder="请输入"
										// className={modules['input-group']}
										status={statusInput}
										addonBefore="-" addonAfter="%"
										value={valueInput}
										onChange={(e: any) => {
											setValueInput(e.target.value.match(/^[0-9]{1,2}\.([0-9]{0,2})|^[0-9]{0,2}/)[0].replace(/^0\d/g, ''))
										}}
									/>
								</div>
								{
									statusInput &&
									<span style={{ marginLeft: '80px' }}>请输入两位小数(0.00~100.00)</span>
								}
							</div>
							: null
					}

				</div>,
				footer: [
					<>
						{cancleBth}
						{
							modalType !== 'policy' ?
								<Button style={{ borderColor: 'red', color: 'red' }} onClick={() => batchDel && batchDel()}>批量删除</Button> :
								<Button type='primary' onClick={() => batchDel && batchDel(valueInput)}>批量填入</Button>
						}
					</>
				]
			},
			[ModalTypeEnum.COVER_PRODUCTS]: {
				title: '选择确认',
				width: 360,
				description: '当前选择商品与已选商品产品线不一致，',
				warningMsg: '将覆盖已选商品，请确认，是否继续？',
				footer: [
					<>
						{cancleBth}
						<Button type="primary" onClick={() => onConfirm && onConfirm()}>
							覆盖
						</Button>
					</>
				]
			},
			[ModalTypeEnum.OPERATE_FAIL_TABLE]: {
				title: `${failData?.type}失败`,
				width: 900,
				description: (
					<>
						<div style={{ fontWeight: 'bold' }}>{`${failData?.name}`}</div>
						<div>{failData?.failMsg}</div>
					</>
				),
				warningMsg: `${failData?.type}失败，请检查！`,
				footer: [confirmBth],
				errList: failData?.data ?? <></>
			},
			[ModalTypeEnum.OPERATE_FAIL_TABLE_NEXT]: {
				title: `${failData?.type}失败`,
				width: 900,
				description: (
					<>
						<div style={{ fontWeight: 'bold' }}>{`${failData?.name}`}</div>
						<div>{failData?.failMsg}</div>
					</>
				),
				warningMsg: `${failData?.type}失败，请检查！`,
				footer: [nextBth],
				errList: failData?.data ?? <></>
			},
		}
		setModalData({ ...modalOption[type] })
	}

	return (
		<>
			<ConfirmModal visible={visible} {...modalData} onCancel={() => onClose()} />
			{/* <CommodityFailModal {...failModalData} onCancle={() => setFailModalData({ visible: false })} /> */}
		</>
	)
}

export default OperateModal
