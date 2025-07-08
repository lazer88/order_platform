import { Modal } from '@shared/deps/antd'
import modules from '../../index.module.scss'
import ScrollBar from "@/components/scroll-bar"
import { privacyPolicy } from "../../config"

interface Props {
    isModalOpen: boolean
    handleOk: () => void
    handleCancel: () => void
}

export default (props: Props) => {
    const { isModalOpen, handleOk, handleCancel } = props
    return (
        <Modal
            title="隐私政策"
            open={isModalOpen}
            onOk={handleOk}
            onCancel={handleCancel}
            footer={null}
            width="632px"
        >
            <div style={{ margin: '16px 18px' }}>
                <div className={modules.titlebg}>格力营销一体化平台隐私政策</div>
            </div>
            <ScrollBar style={{ height: '550px' }}>
                <div style={{ margin: '0px 18px' }} dangerouslySetInnerHTML={{ __html: privacyPolicy }}></div>
            </ScrollBar>
        </Modal>
    )
}