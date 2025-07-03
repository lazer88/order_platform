import axios from 'axios';

axios.defaults.baseURL = import.meta.env.VITE_API_BASE;

export type {
    AxiosError,
    AxiosRequestConfig,
    AxiosRequestHeaders
} from 'axios';
export { default as axios } from 'axios';
