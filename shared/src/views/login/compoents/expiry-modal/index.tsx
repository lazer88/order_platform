import ConfirmModal from "../../../../components/confirm-modal"
import { SetState } from '@shared/deps/ahooks'
import { Button } from '@shared/deps/antd'

type IUpdateModal = {
    open: boolean;
    username?: string;
    id?: number | string;
    mobile?: string
}

interface Props {
    setUpdateModal: SetState<IUpdateModal>
    updateModal: IUpdateModal
    resetPasswordInfo: (user: any, isNewUser: boolean, mobile?: string) => void
    setSmsValue: SetState<{
        open: boolean;
        phone: string;
    }>
}

export default (props: Props) => {
    const { setUpdateModal, updateModal, resetPasswordInfo, setSmsValue } = props
    return (
        <ConfirmModal
            onCancel={() => setUpdateModal({ open: false })}
            width={400}
            title='登录确认'
            visible={updateModal?.open}
            description={'密码已到期'}
            warningMsg={'请先修改密码，修改后再次登录。'}
            footer={[
                <Button key="submit" type="primary" onClick={() => {
                    setUpdateModal({ open: false })
                    setSmsValue({ open: false })
                    resetPasswordInfo({ name: updateModal?.username, id: updateModal?.id }, false, updateModal?.mobile ? updateModal?.mobile : undefined)
                }}>
                    修改密码
                </Button>
            ]}
        >
        </ConfirmModal>
    )
}