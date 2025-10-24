export { default as ReactDOM } from "react-dom";
export { default as _ } from "lodash";
export { default as FlipMove } from "react-flip-move";
export { default as cx } from "classnames";
export { default as QRCode } from "qrcode";
export { default as Decimal } from "decimal.js";
export { default as JSEncrypt } from "jsencrypt";
import * as XLSX from "xlsx";
export { XLSX };
import "dayjs/locale/zh-cn";

// 可选：antd 统一配置
import { ConfigProvider } from "antd";
export const AntdConfig = ConfigProvider;

import zhCN from "antd/es/locale/zh_CN";

// 导出给其他模块使用
export { zhCN };
export * from "./styles";
