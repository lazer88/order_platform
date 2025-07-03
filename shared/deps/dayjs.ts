import dayjs from 'dayjs';
// 可选：扩展 dayjs 插件
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);
export type { ConfigType, Dayjs, ManipulateType } from 'dayjs';
export default dayjs;
