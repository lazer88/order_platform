import { DatePicker, Form, Input, InputNumber, Space, Table, Tooltip, Typography } from '@shared/deps/antd'
import SearchCode from './components/search-code'
import dayjs from '@shared/deps/dayjs'
import Template from "@/components/template"
import { Decimal } from "@shared/deps"
import AsyncButton from '@shared/src/components/async-button'
import { getBtnJurisdiction } from '@/utils/common'
// import { getConsultPermission } from '@/views/consult/consult-order/futures/config'
import { CONSULT_TECHNICAL_PERMISSION } from '@/views/consult/technical/config'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { getConsultPermission } from '@shared/src/views/consult/consult-order/futures/config'
