import { crossSystem, showStringByLength } from "@/utils/common"
import { message, Typography } from 'antd'
import { getSystemToken } from '@/api/login'
import { ShowLineUpload } from '@/views/finance/price-apply/components/const'
export default (({ value, supplementaryContractOption, contractId, contractName,contractOption }: any) => {
    return <div>{!supplementaryContractOption ? '--' : supplementaryContractOption == 3 ?
        <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex' }}>
                        <span style={{ color: '#9D9D9D', fontWeight: 'bold', marginRight: '4px' }}>
                            已有合同:
                        </span>
                {contractOption == 1 ? <Typography.Link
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
                </Typography.Link> : <ShowLineUpload value={value} width={200} len={8}></ShowLineUpload>}
                    </div>
                </div>
        : (
            supplementaryContractOption === 1 ? <div>
                <span style={{ color: '#9D9D9D', fontWeight: 'bold', marginRight: '4px' }}>关联合同: </span>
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
                            合同文件:
                        </span>
                        <ShowLineUpload value={contractOption == 1? {id: contractId, name: contractName}:value} width={200} len={8}></ShowLineUpload>
                    </div>
                </div>)
    }</div>
})