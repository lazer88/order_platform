import { Button, ButtonProps, Typography } from '@shared/deps/antd'
import React, { MouseEvent } from '@shared/deps/react'
import style from './style.module.scss'

interface FCP {
	selectQty: number
	closeButtonProps: ButtonProps
	okButtonProps: ButtonProps
	onClose: (e: MouseEvent<HTMLButtonElement>) => void
	onOk: (e: MouseEvent<HTMLButtonElement>) => void
}

const Index: React.FC<Partial<FCP>> = props => {
	const { selectQty, closeButtonProps, okButtonProps } = props
	return (
		<div className={style.commodity_select_footer}>
			<div>
				已选择 <Typography.Link strong>{selectQty ?? 0}</Typography.Link> 项
			</div>
			<div>
				<Button type="primary" ghost onClick={props.onClose} {...closeButtonProps}>
					取消
				</Button>
				<Button type="primary" disabled={selectQty === 0} onClick={props.onOk} {...okButtonProps}>
					确定
				</Button>
			</div>
		</div>
	)
}

export default Index
