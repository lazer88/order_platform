import React from '@shared/deps/react'
import { Button } from '@shared/deps/antd'
import { getBtnJurisdiction } from '@/utils/common'
import { useBoolean } from '@/hooks'
import UploadModal from './upload-modal'
import { importConfigType } from './upload-modal/interface'

const Index: React.FC<{ importConfig: any }> = props => {
	const { importConfig } = props
	const { show, btnName, danger = false } = importConfig
	const [showModal, onShowModal] = useBoolean(false)
	return (
		<>
			{show ? (
				<Button type="primary" ghost={danger} danger={danger} onClick={() => onShowModal.on()}>
					{btnName ?? '导入审批'}
				</Button>
			) : <></>}
			{showModal && (
				<UploadModal
					type='prices'
					visible={showModal}
					stepsTitle={['上传文件', '导入文件', '执行导入']}
					hasTip={true}
					importConfig={importConfig}
					uploadConfig={{
						accept: '.xlsx',
						postName: 'file',
						max: 1
					}}
					onClose={() => onShowModal.off()}
				/>
			)}
		</>
	)
}

export default Index
