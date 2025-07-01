import { APPLICATION_TYPE } from "@/views/finance/credit-limit-company/company/config"

export interface IAccountItem {
    accountType: number
    accountTypeName: string
    id: number
}


interface IFileItem {
  classification: number
  id: number
  name: string
  source: number
  sourceId: number
  type: number
}

export interface ICompanyCreditLimitDetail {
  accountDetailId: number
  accountType: number
  applicationLimit: number
  applicationReason: string
  applicationType: APPLICATION_TYPE
  channelOutletsId: number
  customerName: string
  file: IFileItem
  id: number
  receiver: number
  receiverName: string
  receiverOutletsId: number
}

export interface IAuthContractOpptyInfoItem {
  contractName: string
  contractNo: string
  contractStatus: number
  contractType: number
  devicePrice: number
  id: number
  opptyCode: string
  opptyId: number
  opptyName: string
  opptyProjectCode: string
  opptyProjectId: number
  opptyProjectName: string
}


export interface IContractCustomerItem {
    customerId: number
    customerName: string
}

export interface ICompanyCreditLimitPageItem {
  accountType: number
  actionList: string[]
  applicationLimit: number
  applicationStatus: number
  applicationType: number
  createdBy: number
  createdByName: string
  createdTime: string
  handleStatus: number
  id: number
  processInstanceId: string
  processInstanceName: string
  taskId: string
}

interface IProjectInfo {
  opptyCode: string
  opptyName: string
  projectCode: string
  projectName: string
}

export interface IProjectCreditLimitDetail {
  accountDetailId: number
  accountType: number
  applicationLimit: number
  applicationReason: string
  applicationType: APPLICATION_TYPE
  contractDeviceTotalPrice: string
  contractId: number
  contractName: string
  contractNo: string
  customerId: number
  customerName: string
  file: IFileItem
  id: number
  projectInfo: IProjectInfo
  receiver: number
  receiverName: string
  receiverOutletsId: number
}

export interface IProjectCreditApproveDetail {
  accountType: number
  applicationLimit: number
  applicationReason: string
  applicationType: number
  contractDeviceTotalPrice: string
  contractName: string
  contractNo: string
  createdBy: number
  createdByName: string
  createdTime: string
  customerName: string
  file: IFileItem
  id: number
  processInstanceId: string
  processKey: string
  projectInfo: IProjectInfo
}


export interface ICompanyCreditApproveDetail {
  accountType: number
  applicationLimit: number
  applicationReason: string
  applicationType: number
  channelOutletsId: number
  createdBy: number
  createdByName: string
  createdTime: string
  customerName: string
  file: IFileItem
  id: number
  processInstanceId: string
  processKey: string
}

// 申请类型判断
export interface ICreditLimitApplicationTypeRes {
    isAssign: boolean
    unfinished: boolean
}