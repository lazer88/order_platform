// src/utils/operationFactory.ts
import * as deviceApi from '@/api/consult/price/device';
import * as codedApi from '@/api/consult/price/coded';
import * as uncodedApi from '@/api/consult/price/uncoded';
import { IResponseData } from '@/interface/api';
import { getBtnJurisdiction } from '@/utils';

// 定义操作类型
export type OperationType =
    | 'getTable'
    

// 定义Tab类型
export type TabType = 'device' | 'coded' | 'uncoded';
// 定义API接口类型
interface DeviceApi {
    submitInquiry: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    cancelInquiry: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    modifyPrice: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    exportData: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    viewDetails: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    updatePriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    submitCreatePriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    getOrderConsultDetail: (payload?: any) => Promise<IResponseData<any>>;
    getCommodityListByConsultCode: (payload?: any) => Promise<IResponseData<any>>;
    getCommodityListByInquiryId: (payload?: any) => Promise<IResponseData<any>>;
    getOrderConsultApprovalDetail: (payload?: any) => Promise<IResponseData<any>>;
    approveCommodityList: (payload?: any) => Promise<IResponseData<any>>;
    submitPriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    delPriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    applyApprovalPricing: (payload?: any) => Promise<IResponseData<any>>;
    approvePriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    // 其他API方法...
}

interface CodedApi {
    submitInquiry: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    cancelInquiry: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    modifyPrice: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    exportData: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    viewDetails: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    updatePriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    submitCreatePriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    getOrderConsultDetail: (payload?: any) => Promise<IResponseData<any>>;
    getCommodityListByConsultCode: (payload?: any) => Promise<IResponseData<any>>;
    getCommodityListByInquiryId: (payload?: any) => Promise<IResponseData<any>>;
    getOrderConsultApprovalDetail: (payload?: any) => Promise<IResponseData<any>>;
    approveCommodityList: (payload?: any) => Promise<IResponseData<any>>;
    submitPriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    delPriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    getCreateTemplateFileTemplate: (payload?: any) => Promise<IResponseData<any>>;
    uploadCreateMaterialImportFile: (payload?: any) => Promise<IResponseData<any>>;
    getCreateMaterialImportSuccessData: (payload?: any) => Promise<IResponseData<any>>;
    getCreateMaterialFailData: (payload?: any) => Promise<IResponseData<any>>;
    getTemplateFileTemplate: (payload?: any) => Promise<IResponseData<any>>;
    uploadMaterialImportFile: (payload?: any) => Promise<IResponseData<any>>;
    getMaterialImportSuccessData: (payload?: any) => Promise<IResponseData<any>>;
    getMaterialFailData: (payload?: any) => Promise<IResponseData<any>>;
    applyApprovalPricing: (payload?: any) => Promise<IResponseData<any>>;
    approvePriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    getReferList: (payload?: any) => Promise<IResponseData<any>>;
    // 其他API方法...
}

interface UncodedApi {
    submitInquiry: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    cancelInquiry: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    modifyPrice: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    exportData: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    viewDetails: (recordId: string, payload?: any) => Promise<IResponseData<any>>;
    updatePriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    submitCreatePriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    getOrderConsultDetail: (payload?: any) => Promise<IResponseData<any>>;
    getCommodityListByConsultCode: (payload?: any) => Promise<IResponseData<any>>;
    getCommodityListByInquiryId: (payload?: any) => Promise<IResponseData<any>>;
    getOrderConsultApprovalDetail: (payload?: any) => Promise<IResponseData<any>>;
    approveCommodityList: (id:number,payload?: any) => Promise<IResponseData<any>>;
    submitPriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    delPriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    getCreateTemplateFileTemplate: (payload?: any) => Promise<IResponseData<any>>;
    uploadCreateMaterialImportFile: (payload?: any) => Promise<IResponseData<any>>;
    getCreateMaterialImportSuccessData: (payload?: any) => Promise<IResponseData<any>>;
    getCreateMaterialFailData: (payload?: any) => Promise<IResponseData<any>>;
    getTemplateFileTemplate: (payload?: any) => Promise<IResponseData<any>>;
    uploadMaterialImportFile: (payload?: any) => Promise<IResponseData<any>>;
    getMaterialImportSuccessData: (payload?: any) => Promise<IResponseData<any>>;
    getMaterialFailData: (payload?: any) => Promise<IResponseData<any>>;
    applyApprovalPricing: (payload?: any) => Promise<IResponseData<any>>;
    approvePriceConsult: (payload?: any) => Promise<IResponseData<any>>;
    editMaterialInfo: (payload?: any) => Promise<IResponseData<any>>;
    editConsultInfo: (payload?: any) => Promise<IResponseData<any>>;
    applyAndSubmit: (payload?: any) => Promise<IResponseData<any>>;
    listApplyAndSubmit: (payload?: any) => Promise<IResponseData<any>>;
    getReferList: (payload?: any) => Promise<IResponseData<any>>;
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
    private static instances: Record<TabType, Record<OperationType, OperationFunction>> = {
        device: {
            getTable: deviceApi.getPriceConsultPage,
            // submit: deviceApi.submitInquiry,
            // del: deviceApi.cancelInquiry,
            // edit: deviceApi.modifyPrice,
            // exportData: deviceApi.exportData,
            // view: deviceApi.viewDetails,
            // approval: deviceApi.approval
        },
        coded: {
            getTable: codedApi.getPriceConsultPage,
            // submit: codedApi.submitPriceConsult,
            // del: codedApi.delPriceConsult,
            // edit: codedApi.modifyPrice,
            // exportData: codedApi.exportData,
            // view: codedApi.viewDetails,
            // approval: codedApi.approval,
        },
        uncoded: {
            getTable: uncodedApi.getPriceConsultPage,
            // submit: uncodedApi.submitInquiry,
            // del: uncodedApi.cancelInquiry,
            // edit: uncodedApi.modifyPrice,
            // exportData: uncodedApi.exportData,
            // view: uncodedApi.viewDetails,
            // approval: uncodedApi.approval
        }
    };

    // 获取操作执行器
    static getExecutor(tabType: TabType): (operation: OperationType, payload?: any) => Promise<IResponseData<any>> {
        const operations = this.instances[tabType];

        return async (operation, payload) => {
            if (!operations[operation]) {
                throw new Error(`Operation '${operation}' not supported for tab '${tabType}'`);
            }

            try {
                const res= await operations[operation](payload);
                // 这里可以添加全局操作成功处理逻辑
                return Promise.resolve(res) 
            } catch (error) {
                // 全局错误处理
                console.error(`Operation ${operation} failed:`, error);
                throw error;
            }
        };
    }
    static getApis<T extends TabType>(tabType: T):
        T extends 'device' ? DeviceApi :
        T extends 'coded' ? CodedApi :
        T extends 'uncoded' ? UncodedApi : never {

        const apiMap = {
            device: deviceApi,
            coded: codedApi,
            uncoded: uncodedApi
        };

        return apiMap[tabType] as any;
    }
    // 获取操作配置（用于表格列）
    // static getActionsConfig(tabType: TabType): Record<OperationType, { label: string }> {
    //     return {
    //         submit: { label: '提交' },
    //         del: { label: '删除' },
    //         edit: { label: '编辑' },
    //         exportData: { label: '导出数据' },
    //         approval: {label: '审批单'},
    //         view: { label: '查看' },
    //         progress: {label: '审批进度'}
    //     };
    // }
}

export default OperationFactory;

export type { UncodedApi , CodedApi, DeviceApi, OperationFunction };