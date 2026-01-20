// src/services/detailService.ts
import { message } from 'antd';
import { PriceReviewStatus, SceneType } from '../interface';

// Mock 数据接口定义
export interface DetailInfo {
    id: string;
    title: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    // ... 其他字段
}

export interface Tab1Data {
    // ============ MOCK 数据占位符 ============
    // 请替换下面的示例字段为实际接口返回的字段
    basicInfo: {
        name: string;
        age: number;
        gender: string;
        email: string;
        phone: string;
        address: string;
    };
    accountInfo: {
        accountNumber: string;
        accountType: string;
        balance: number;
        currency: string;
    };
    // ========================================
}

export interface Tab2Data {
    // ============ MOCK 数据占位符 ============
    orderHistory: Array<{
        id: string;
        orderNumber: string;
        amount: number;
        status: string;
        date: string;
    }>;
    totalOrders: number;
    totalAmount: number;
    // ========================================
}

export interface Tab3Data {
    // ============ MOCK 数据占位符 ============
    transactionList: Array<{
        id: string;
        type: string;
        amount: number;
        date: string;
        status: string;
        remark?: string;
    }>;
    statistics: {
        totalIncome: number;
        totalExpense: number;
        netAmount: number;
    };
    // ========================================
}

export interface Tab4Data {
    // ============ MOCK 数据占位符 ============
    documents: Array<{
        id: string;
        name: string;
        type: string;
        size: string;
        uploadTime: string;
        url: string;
    }>;
    // ========================================
}

export interface Tab5Data {
    // ============ MOCK 数据占位符 ============
    logs: Array<{
        id: string;
        action: string;
        operator: string;
        time: string;
        ip: string;
        details: string;
    }>;
    // ========================================
}

export interface Tab6Data {
    // ============ MOCK 数据占位符 ============
    settings: {
        notifications: boolean;
        autoRenew: boolean;
        language: string;
        timezone: string;
        theme: string;
    };
    permissions: string[];
    // ========================================
}

export interface Tab7Data {
    // ============ MOCK 数据占位符 ============
    analytics: {
        weeklyVisits: number[];
        conversionRate: number;
        popularItems: Array<{
            name: string;
            count: number;
        }>;
    };
    // ========================================
}

// 当前页面的基本信息（可能所有 tab 都需要）
export async function getDetailInfo(id: string): Promise<DetailInfo> {
    // ============ MOCK 数据 ============
    // 联调时替换为真实接口
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                id,
                title: '示例详情',
                status: 'active',
                createdAt: '2024-01-01',
                updatedAt: '2024-01-10',
            });
        }, 300);
    });
    // ===================================

    // 联调时使用下面的代码：
    // return request<DetailInfo>(`/details/${id}`);
}

// Tab1 接口
export async function getTab1Data(id: string): Promise<any> {
    // ============ MOCK 数据 ============
    // 联调时替换为真实接口
    return new Promise(resolve => {
        setTimeout(() => {
            resolve([
                    {
                        id: 1,
                        status: 'enabled',
                        isApproved: true,
                        sceneType: SceneType.CHANNEL,
                        productModel: 'ABC-123',
                        productCode: 'PC001',
                        specification: {
                            displayName: '高性能服务器',
                            attributes: 'CPU: Intel Xeon, RAM: 64GB'
                        },
                        productionCodes: [
                            { code: 'LR01001084', isBasePrice: true, priceStatus: PriceReviewStatus.COMPLETED },
                            { code: 'LR01001080', isBasePrice: false, priceStatus: PriceReviewStatus.COMPLETED, isTopCode: true },
                        ],
                        unit: '台',
                        isStandard: '标品',
                        isCustomized: '非定制',
                        inquiryNumber: 'INQ2023001',
                        approvedQuantity: 10,
                        approvedUnitPrice: 5000,
                        usedQuantity: 3,
                        applyQuantity: 10,
                        applyUnitPrice: 4800,
                        basePrice: 4500,
                        applicantPriceVisible: true,
                        contractUnitPrice: 5200,
                        similarModel: 'XYZ-456',
                        similarModelCode: 'SMC001'
                    }
                ]);
        }, 500);
    });
    // ===================================

    // 联调时使用下面的代码：
    // return request<Tab1Data>(`/details/${id}/tab1`);
}

// Tab2 接口
export async function getTab2Data(id: string): Promise<any> {
    // ============ MOCK 数据 ============
    // 联调时替换为真实接口
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(generateSampleData(5));
        }, 600);
    });
    // ===================================

    // return request<Tab2Data>(`/details/${id}/tab2`);
}

// Tab3 接口
export async function getTab3Data(id: string): Promise<Tab3Data> {
    // ============ MOCK 数据 ============
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                transactionList: [
                    {
                        id: '1',
                        type: '收入',
                        amount: 1000,
                        date: '2024-01-10 14:30:00',
                        status: '成功',
                        remark: '产品销售收入',
                    },
                ],
                statistics: {
                    totalIncome: 8500,
                    totalExpense: 3200,
                    netAmount: 5300,
                },
            });
        }, 500);
    });
    // ===================================

    // return request<Tab3Data>(`/details/${id}/tab3`);
}

// 其他 Tab 的接口类似定义...
// Tab4, Tab5, Tab6, Tab7...

// 批量获取接口（如果需要）
export async function getMultipleTabData(id: string, tabKeys: string[]) {
    const promises = tabKeys.map(key => {
        switch (key) {
            case 'tab1': return getTab1Data(id);
            case 'tab2': return getTab2Data(id);
            case 'tab3': return getTab3Data(id);
            // ... 其他 tab
            default: return Promise.resolve(null);
        }
    });

    const results = await Promise.allSettled(promises);
    console.log(results)
    return results.map((result, index) => ({
        key: tabKeys[index],
        data: result.status === 'fulfilled' ? result.value : null,
        error: result.status === 'rejected' ? result.reason : null,
    }));
}