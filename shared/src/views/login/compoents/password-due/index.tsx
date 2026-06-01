
import { useLocalStorageState, useSetState } from 'ahooks';
import { Button } from 'antd';
// import ReactBus from '@/utils/react-bus'
import { Link } from 'react-router-dom'
import { storageKey } from '@shared/src/utils/storage'
import { toAdminPath } from '@shared/src/utils/path'
import { isWithinThreeDaysBefore } from '../../config';
import { useEffect } from 'react';
import ConfirmModal from '../../../../components/confirm-modal';
import { ILoginType, IResponseData, User } from '../../interface';

interface IProps {
    getPasswordExpiry: () => Promise<IResponseData<any>>
    setPasswordOpen?: () => void
    loginType: ILoginType
}

export default (props: IProps) => {
    const { getPasswordExpiry, setPasswordOpen, loginType } = props
    const [user] = useLocalStorageState<User>(storageKey(`${loginType}-user`))
    const [updateModal, setUpdateModal] = useSetState<{ open: boolean; username?: string; id?: number | string }>({
        open: false
    })

    const [expiry, setExpiry] = useLocalStorageState<boolean>(storageKey(`${loginType}-expiry`))

    const init = () => {
        getPasswordExpiry().then(({ data }) => {
            const passwordUpdatedTime = user?.passwordUpdatedTime || new Date().getTime() - (data) * 24 * 60 * 60 * 1000
            if (isWithinThreeDaysBefore(passwordUpdatedTime, data)) {
                setUpdateModal({
                    open: true
                })
            }
        })
    }

    const closeModal = () => {
        setUpdateModal({ open: false })
        setExpiry(true)
    }

    useEffect(() => {
        if (!expiry) {
            init()
        }
    }, [expiry])

    return <ConfirmModal
        onCancel={() => closeModal()}
        width={400}
        title='登录确认'
        visible={updateModal?.open}
        description={'密码即将到期'}
        warningMsg={'为避免影响您后续继续使用，请尽快修改密码'}
        footer={[
            <Button key="close" onClick={() => closeModal()}>
                关闭
            </Button>,
            <Button key="submit" type="primary" onClick={() => {
                closeModal()
                setPasswordOpen?.()
            }}>
                {
                    loginType === 'shopping' ? '修改密码' : <Link to={toAdminPath('/personal')} state={{ setPassword: true }}>
                        修改密码
                    </Link>
                }

            </Button>
        ]}
    >
    </ConfirmModal>
}