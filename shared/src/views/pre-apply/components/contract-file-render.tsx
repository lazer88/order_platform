import { crossSystem, showStringByLength } from "@/utils/common"
import { message, Typography } from 'antd'
import { getSystemToken } from '@/api/login'
import { ShowLineUpload } from '@/views/finance/price-apply/components/const'
export default (({ value, supplementaryContractOption, contractId, contractName }: any) => {
    return <div>{!supplementaryContractOption ? '--' : supplementaryContractOption == 3 ?
        '已有合同' : (
            supplementaryContractOption === 1 ? <div>
                <span>合同名称: </span>
                <Typography.Link
                    onClick={async () => {
                        try {
                            const systemToken = await getSystemToken(2);
                            crossSystem('crm', systemToken.data, {
                                path: '/contract/contract-manage/contract-detail',
                                options: { state: { id: contractId ?? 0 } }
                            })
                        } catch (error) {
                            message.error('跳转失败，请稍后重试');
                        }
                    }
                    }
                >
                    {showStringByLength(contractName, 12)}
                </Typography.Link>
            </div> :
                <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex' }}>
                        <span style={{ color: '#9D9D9D', fontWeight: 'bold', marginRight: '4px' }}>
                            合同文件:{' '}
                        </span>
                        <ShowLineUpload value={value} width={200} len={8}></ShowLineUpload>
                    </div>
                </div>)
    }</div>
})