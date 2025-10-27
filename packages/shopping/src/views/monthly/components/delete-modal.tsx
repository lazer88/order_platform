import ComModal, { ConfirmProps } from '@/components/confirm-modal'
import { useEffect, useState } from '@shared/deps/react'

interface Props {
    deleteModal: boolean
    loading: boolean
    onCancel: () => void
    deleteOk: () => void
}

const Index = (props: Props) => {
    const { deleteModal, loading, onCancel, deleteOk } = props
    const [modalData, setModalData] = useState<Omit<ConfirmProps, 'visible'>>({
        title: '',
        description: '',
        onCancel: () => {}
    })
    useEffect(() => {
        if (deleteModal) {
            setModalData({
                title: '操作确认',
                onCancel: onCancel,
                description: '删除数据',
                warningMsg: '删除后，将无法保留数据，确认是否删除?',
                footer: [
                    {
                        ghost: true,
                        type: 'primary',
                        onClick: onCancel,
                        btnText: '取消'
                    },
                    {
                        danger: true,
                        type: 'primary',
                        loading: loading,
                        onClick: deleteOk,
                        btnText: '删除'
                    }
                ]
            })
        }
    }, [deleteModal])

    return <>{deleteModal && <ComModal visible={deleteModal} {...modalData} />}</>
}
export default Index
