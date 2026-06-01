import { ElementRef, FC, useMemo, useRef } from '@shared/deps/react'
import Drawer from '@/components/drawer'
import { Button } from '@shared/deps/antd'
import { IConsultFobListItem } from '@/interface/consult-order'
import CheckDrawerContent from './content'
import ScrollBar from '@/components/scroll-bar'
import { CREATE_CONSULT_SUB_TYPE } from '../../config'
import { useMemoizedFn } from 'ahooks'
import importPrice from '../import-price'

interface IProps {
	open?: boolean
	onClose?: () => void
	data?: Pick<IConsultFobListItem, 'id' | 'consultType' | 'processInstanceId'>
	showFooterClose?: boolean
	subType?: CREATE_CONSULT_SUB_TYPE
    onImportOk?: (val: any) => void
}

const CheckDrawer: FC<IProps> = ({ onClose, open, data, showFooterClose, subType, onImportOk }) => {
	
    const importRef = useRef<ElementRef<typeof importPrice>>(null)
    
    const onOk = useMemoizedFn(async () => {
        const values = await importRef.current?.validateFields()
        onImportOk?.(values)
    })

	const footer = useMemo(() => {
		if (subType === CREATE_CONSULT_SUB_TYPE.IMPORT_PRICE) {
			return (
				<div style={{ textAlign: 'right' }}>
					<Button ghost type="primary" onClick={onClose}>
						关闭
					</Button>
					<Button className='ml-8' type="primary" onClick={() => {onOk()}}>
						提交
					</Button>
				</div>
			)
		}
		return showFooterClose ? (
			<div style={{ textAlign: 'center' }}>
				<Button ghost type="primary" onClick={onClose}>
					关闭
				</Button>
			</div>
		) : null
	}, [showFooterClose, subType])

	return (
		<Drawer
			destroyOnHidden
			footer={footer}
			title={subType === CREATE_CONSULT_SUB_TYPE.IMPORT_PRICE ? '导入价格' : '查看咨询单'}
			width="80%"
			open={open}
			onClose={onClose}
		>
			<ScrollBar>
				<CheckDrawerContent ref={importRef} data={data} subType={subType} />
			</ScrollBar>
		</Drawer>
	)
}

export default CheckDrawer
