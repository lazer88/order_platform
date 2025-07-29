import ConfirmModal from "../../../../components/confirm-modal"
import { SetState } from '@shared/deps/ahooks'
import { Button } from '@shared/deps/antd'

type IBindValue = {
    open: boolean
    showBindForm?: boolean
    username?: string
}

interface Props {
    setBindValue: SetState<IBindValue>
    bindValue: IBindValue
    setSmsValue: SetState<{
        open: boolean;
        phone: string;
    }>
}

export default (props: Props) => {
    const { setBindValue, bindValue, setSmsValue } = props
    return (
        <ConfirmModal
            onCancel={() => setBindValue({ open: false })}
            width={400}
            title={
                <>
                    <span style={{ fontWeight: 'bold' }}>操作失败</span>
                </>
            }
            visible={bindValue?.open}
            description={'账号未绑定手机号！'}
            warningMsg={'请先绑定手机号，继续则进行绑定。'}
            footer={[
                <Button key="close" onClick={() => setBindValue({ open: false })}>
                    关闭
                </Button>,
                <Button
                    key="submit"
                    type="primary"
                    onClick={() => {
                        setSmsValue({ open: false })
                        setBindValue({ open: false, showBindForm: true })
                    }}
                >
                    继续
                </Button>
            ]}
        ></ConfirmModal>
    )
}