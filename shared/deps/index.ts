
export { default as ReactDOM } from 'react-dom';
export { default as _ } from 'lodash';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn'

// 可选：antd 统一配置
import { ConfigProvider } from 'antd';
export const AntdConfig = ConfigProvider;

// 可选：扩展 dayjs 插件
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);
export { default as dayjs } from 'dayjs';

import zhCN from 'antd/es/locale/zh_CN';

// 导出给其他模块使用
export { zhCN };
export * from './styles';