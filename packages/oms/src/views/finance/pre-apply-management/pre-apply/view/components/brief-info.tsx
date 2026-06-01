import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import modules from '../index.module.scss'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { BriefInfoType, BriefProps } from '../interface'
import { detailsInfo, dict, getStatusColor } from '../config'
import { getBtnJurisdiction, showStringByLength } from '@/utils/common'

export default (props: BriefProps) => {
    const { briefInfo, btn } = props
    const navigate = useNavigate()
    return <>
        <div className={modules.briefCalss} style={{ marginLeft: '16px' }}>
            <div>
                <span className={modules.tip}>
                    <span> {`预报单号 : ${briefInfo.code ?? ''}`}</span>
                    <span>
                        {briefInfo.sceneType
                            ? `(${dict?.finance_forecast_quotation_scene_type?.[briefInfo.sceneType] ?? ''})`
                            : ''}
                    </span>
                </span>
                {briefInfo.status && (
                    <span
                        className={modules.status}
                        style={{
                            background: getStatusColor(briefInfo.status),
                            color: '#ffffff',
                            margin: '0 10px'
                        }}
                    >
                        {dict?.finance_forecast_quotation_status?.[briefInfo.status] ?? ''}
                    </span>
                )}
                {briefInfo.isSpecialApproval === 1 && (
                    <span className={modules.status} style={{ background: '#F1761C', color: '#ffffff' }}>
                        特批
                    </span>
                )}
            </div>
            {getBtnJurisdiction(`/finance/pre-apply-management/pre-apply/approval`) && briefInfo.hasAssociatedApproval && (
                <a
                    style={{ color: '#503FA6', lineHeight: '26px' }}
                    onClick={() => {
                        navigate('/finance/pre-apply-management/pre-apply/approval', {
                            state: {
                                id: briefInfo.id,
                                type: briefInfo.sceneType,
                                processInstanceId: briefInfo.processInstanceId
                            }
                        })
                    }}
                >
                    审批单
                </a>
            )}
        </div>
        <div className={modules.info}>
            {detailsInfo.map((item, index) => {
                const value = briefInfo[item.value as keyof BriefInfoType] as string ?? '--'
                const info = (
                    <div className={modules.layout} key={index}>
                        <span className={modules['info-name']}>{item.name}</span>
                        <div className={modules.value}>
                            {showStringByLength(value, item.len ?? 20)}
                        </div>
                    </div>
                )
                return ['startTime', 'endTime'].includes(item.value as string)
                    ? briefInfo.isApprovalPass ? info : <></>
                    : info
            })}
        </div>
    </>
}