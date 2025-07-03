import { Modal, Button } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import type { ButtonProps } from '@shared/deps/antd'
import modules from './confirm-modal.module.scss'

interface iButtonType extends ButtonProps {
    showLoading?: boolean
    btnText: string
    key?: string | number
}

export type ConfirmProps = {
    title: string | JSX.Element
    type?:'text'|'table'
    description?: string | JSX.Element
    warningMsg?: string | JSX.Element //警示性文字
    visible: boolean
    num?: number
    loading?: boolean
    onCancel?: () => void
    onConfirm?: Function
    footer?: JSX.Element[] | iButtonType[]
    content?: JSX.Element | string
    width?: number
    extra?: string
    tableContent?: JSX.Element

}
const ConfirmModal: React.FC<ConfirmProps> = props => {
    const { title, type ="text",tableContent, description, loading, visible, num, footer, warningMsg, onCancel, onConfirm, content, width, extra } = props
    
    const defaultFooter = [
        <Button key="back" onClick={() => onCancel && onCancel()}>
            取消
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={() => onConfirm && onConfirm()}>
            确认
        </Button>
    ]

    const formatFooter =
        footer && React.isValidElement(footer[0]) ? (
            footer
        ) : (
            <>
                {footer &&
                    (footer as iButtonType[]).map(o => (
                        <Button {...o} loading={o.showLoading ? loading : undefined}>
                            {o.btnText}
                        </Button>
                    ))}
            </>
        )
    return (
		<Modal
			closable
			title={title}
			open={visible}
			onCancel={onCancel}
			footer={footer ? formatFooter : defaultFooter}
			width={width}
		>
			{type == 'text' ? (
				<div className={modules['confirm-modal__box']}>
					{num ? (
						<div
							style={{
								textAlign: 'right',
								fontSize: 13
							}}
						>
							已选择 <span style={{ color: '#503fa6' }}>{num} </span>项
						</div>
					) : (
						''
					)}
					{description && <div className={modules['confirm-modal__description']}>{description}</div>}
					{content ? <div>{content}</div> : <></>}
					{warningMsg ? (
						<div className={modules['confirm-modal__msg']}>
							<ExclamationCircleTwoTone
								className={modules['confirm-modal__icon']}
								twoToneColor="#FF5F67"
							/>
							{warningMsg}
							<span style={{ color: '#333' }}>{extra}</span>
						</div>
					) : (
						''
					)}
				</div>
			) : (
				<div>
					<div className={modules['confirm-modal__box']}>
						{description && <div className={modules['confirm-modal__description']}>{description}</div>}
						{content ? <div>{content}</div> : <></>}
						{warningMsg ? (
							<div className={modules['confirm-modal__msg']}>
								<ExclamationCircleTwoTone
									className={modules['confirm-modal__icon']}
									twoToneColor="#FF5F67"
								/>
								{warningMsg}
								<span style={{ color: '#333' }}>{extra}</span>
							</div>
						) : (
							''
						)}
					</div>
					{tableContent ? tableContent : null}
				</div>
			)}
		</Modal>
	)
}

export default ConfirmModal
