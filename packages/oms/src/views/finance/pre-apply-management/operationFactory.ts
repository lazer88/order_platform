// src/utils/operationFactory.ts
import * as applyApi from '@/api/finance/forecast/pre-apply';
import * as delayApi from '@/api/finance/forecast/delay-apply';
import * as changeApi from '@/api/finance/forecast/change-apply';
import { IResponseData } from '@/interface/api';
import { getBtnJurisdiction } from '@/utils/common';

// 定义操作类型
export type OperationType =
    | 'getTable'
    

// 定义Tab类型
export type TabType = 'pre-apply' | 'change-apply' | 'delay-apply';
// 定义API接口类型
interface PreApplyApi {
    getTableInfo: (payload?: any) => Promise<IResponseData<any>>;
    exportPreApply: (payload?: any) => Promise<IResponseData<any>>;
    // 其他API方法...
}

interface ChangeApplyApi {
    getTableInfo: (payload?: any) => Promise<IResponseData<any>>;
    exportPreApply: (payload?: any) => Promise<IResponseData<any>>;
    // 其他API方法...
}

interface DelayApplyApi {
    getTableInfo: (payload?: any) => Promise<IResponseData<any>>;
    exportPreApply: (payload?: any) => Promise<IResponseData<any>>;
    // 其他API方法...
  }
// 操作函数类型
type OperationFunction = (payload: object) => Promise<IResponseData<any>>;
const checkPermission: (tabType: TabType, operation: OperationType)=> boolean = (tabType, operation) => {
    const userPermissions = getBtnJurisdiction(`/consult/consult-price/${tabType}/${operation}`); // 获取当前用户权限
    return userPermissions;
}
// 操作工厂类
class OperationFactory {
    static getApis<T extends TabType>(tabType: T):
        T extends 'pre-apply' ? PreApplyApi :
        T extends 'change-apply' ? ChangeApplyApi :
        T extends 'delay-apply' ? DelayApplyApi : never {

        const apiMap = {
            'pre-apply': applyApi,
            'change-apply': changeApi,
            'delay-apply': delayApi
        };

        return apiMap[tabType] as any;
    }
}

export default OperationFactory;

export type { ChangeApplyApi, DelayApplyApi, PreApplyApi, OperationFunction };