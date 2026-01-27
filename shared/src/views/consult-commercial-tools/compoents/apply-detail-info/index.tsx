import dayjs from '@shared/deps/dayjs'

interface IProps {
    itemCode?: string                   // 咨询子单号
    code?: string                       // 咨询单号
    applicant?: string                  // 申请人
    applicationPersonPhone?: string     // 申请电话
    applicationTime?: number            // 申请时间
}

export default function Index(props: IProps) {
    const { itemCode, code, applicant, applicationPersonPhone, applicationTime } = props
    return <div style={{ marginLeft: '12px', paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px solid #ecebf0' }}>
                <div style={{ display: 'flex'}}>
                    <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px', marginRight: '30px' }}>咨询子单号：{itemCode ?? '--'}</div>
                    <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '16px' }}>咨询单号：{code ?? '--'}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ color: '#666666' }}>
                        <div style={{ marginBottom: '16px' }}>申请人</div>
                        <div>{applicant ?? '--'}</div>
                    </div>
                    <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px' }}></div>
                    <div style={{ color: '#666666' }}>
                        <div style={{ marginBottom: '16px' }}>申请人联系电话</div>
                        <div>{applicationPersonPhone ?? '--'}</div>
                    </div>
                    <div style={{ borderLeft: '1px solid #ecebf0', width: '1px', height: '40px', margin: '0 24px' }}></div>
                    <div style={{ color: '#666666' }}>
                        <div style={{ marginBottom: '16px' }}>申请时间</div>
                        <div>{ applicationTime && dayjs(applicationTime).format('YYYY-MM-DD HH:mm:ss')}</div>
                    </div>
                </div>
            </div>
}