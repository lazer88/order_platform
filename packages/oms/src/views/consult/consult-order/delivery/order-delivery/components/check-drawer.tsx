import { IConsultFobListItem } from '@/interface/consult-order'
import React, { FC } from '@shared/deps/react'
export enum CREATE_CONSULT_SUB_TYPE {
	/** 导入价格 */
	IMPORT_PRICE = 'second-import-price'
}

interface IProps {
	open?: boolean
	onClose?: () => void
	data?: Pick<IConsultFobListItem, 'id' | 'consultType' | 'processInstanceId'>
	showFooterClose?: boolean
	subType?: CREATE_CONSULT_SUB_TYPE
    onImportOk?: (val: any) => void
}
const CheckDrawer: FC<IProps>= ({ onClose, open, data, showFooterClose, subType, onImportOk }) => {
	return <div>check-drawer</div>
}
export default CheckDrawer
