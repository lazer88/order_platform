import React, { useState } from 'react'
import { Button, Form } from '@shared/deps/antd'
import ChooseModal from '@/components/choose-modal'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { chooseConList, getColumns } from './config'
import { pageQuotationForConsult } from '@/api/consult/order'
import modoles from './index.module.scss'
import { CloseOutlined } from '@ant-design/icons'
interface IProps {
	onChange?: any
	value?: any
	placeholder?: string
	disabled?: boolean
	// ...
}
export default function index(props: IProps) {
	console.log('props', props)
	const form = Form.useFormInstance()

	const [quoteModal, setQuoteModal] = useSetState<{
		open: boolean
		selectedObj:
			| {
					applicationTime?: number
					id?: number
					priceCode?: string
					code?: string
			  }
			| undefined
		title: string
	}>({
		open: false,
		selectedObj: {
			applicationTime: undefined,
			id: props.value?.id,
			priceCode: props.value?.priceCode,
			code: props.value?.code
		},
		title: '选择引用报价单'
	})
	const handleSubmit = useMemoizedFn(records => {
		setQuoteModal({ selectedObj: records })
		props?.onChange(records)
	})
	return (
		<div>
			<div className={modoles['quote-select']} style={{ marginBottom: 16 }}>
				<div
					className={`${modoles['quote-select-btn']} ${
						quoteModal.selectedObj?.code ? modoles['quote-select-active'] : ''
					}`}
					onClick={() => setQuoteModal({ open: true })}
				>
					{quoteModal.selectedObj?.code ? quoteModal.selectedObj?.code : '选择引用报价单'}
					{quoteModal.selectedObj?.code ? (
						<CloseOutlined
							style={{ marginLeft: '5px' }}
							onClick={e => {
								e.stopPropagation()
								setQuoteModal({ open: false, selectedObj: undefined, title: '选择引用报价单' })
								props?.onChange(undefined)
							}}
						/>
					) : (
						''
					)}
				</div>
				<div className={modoles['quote-select-tips']}>选择备品备件报价单进行物料打包</div>
			</div>
			<ChooseModal
				visible={quoteModal?.open}
				schemaList={chooseConList}
				title={quoteModal.title}
				keyName={'id'}
				type={'radio'}
				disabledIds={quoteModal.selectedObj?.id ? [quoteModal.selectedObj.id] : []}
				searchObj={{
					projectId: form.getFieldValue('opptyProjectId')
				}}
				columns={getColumns()}
				onSubmit={handleSubmit}
				onClose={() => {
					setQuoteModal({ open: false })
				}}
				getList={pageQuotationForConsult}
			></ChooseModal>
		</div>
	)
}
