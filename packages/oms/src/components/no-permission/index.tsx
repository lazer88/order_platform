import modules from './no-permission.module.scss'
import noPerPic from '@/assets/images/icons/noPerPic.png'

const NoPer = () => {
    return (
        <div className={modules.noPer}>
            <div style={{ marginBottom: '24px' }}>
                <img src={noPerPic} />
            </div>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#333333' }}>暂无权限</div>
            <div style={{ marginTop: '16px' }}>
                <span style={{ color: '#333333' }}>无此权限，权限开通请联系：</span>
                <span style={{ color: '#503fa6' }}>系统管理员</span>
            </div>
        </div>
    )
}

export default NoPer