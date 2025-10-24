import ComModal, { ConfirmProps } from '@/components/confirm-modal'
import { useEffect, useState } from '@shared/deps/react'

interface Props {
	cancelModal: boolean
	loading: boolean
	onCancel: () => void
	cancelOk: () => void
}

const Index = (props: Props) => {
	const { cancelModal, loading, onCancel, cancelOk } = props
	const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
		title: '',
		description: '',
		onCancel: () => {}
	})
	useEffect(() => {
		if (cancelModal) {
			setModalData({
				title: '取消计划',
				onCancel: onCancel,
				description: '取消月计划',
				warningMsg: '请确认，是否继续取消',
				footer: [
					{
						ghost: true,
						type: 'primary',
						onClick: onCancel,
						btnText: '我再想想'
					},
					{
						danger: true,
						loading: loading,
						onClick: cancelOk,
						btnText: '取消计划'
					}
				]
			})
		}
	}, [cancelModal])

	return <>{cancelModal && <ComModal visible={cancelModal} {...modalData} />}</>
}
export default Index
