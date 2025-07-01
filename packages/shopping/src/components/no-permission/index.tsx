import modules from './no-permission.module.scss'
import noPerPic from '@/assets/images/no-permission.png'

const NoPer = () => {
    return (
		<div className={modules.noPer}>
			<div style={{ display: 'flex', flexDirection: 'column' }}>
				<img src={noPerPic} style={{ marginBottom: 24 }} />
				<div style={{ display: 'flex', alignItems: 'center', flexDirection: 'column' }}>
					<b style={{ color: '#333333', marginBottom: 16, fontSize: 16}}>无此权限</b>
					<div>
						权限开通请联系：
						<span style={{ color: '#503FA6' }}>系统管理员</span>
					</div>
				</div>
			</div>
		</div>
	)
}

export default NoPer