declare module '@shared/deps' {
    export { default as axios } from 'axios';
    export { default as notification } from 'antd/es/notification'; // 根据实际导出调整

    // 导出类型
    export type {
        AxiosError,
        AxiosRequestConfig,
        AxiosRequestHeaders,
        AxiosResponse
    } from 'axios';
  }