
const TECHNOLOGY_DEVELOP_PERMISSION = {
    TECHNOLOGY_DEVELOP: '/produce-center/customized/technology-develop', // 技术开发tab
    DETAIL: '/produce-center/customized/technology-develop/detail', // 详情
    TECHNOLOGY_REQUIRE: '/produce-center/customized/technology-develop/technology-require', // 技术要求
    DRAWING_FILES: '/produce-center/customized/technology-develop/drawing-files', // 图纸文件
    LONGTERM_DEV: '/produce-center/customized/technology-develop/long-term', // 长线物料
}
const MATERIA_BUY_PERMISSION = {
    MATERIA_BUY: '/produce-center/customized/materia-buy', // 物料采购tab
    DETAIL: '/produce-center/customized/materia-buy/detail', // 详情
}

const productionScheduleStatusColor: Record<string, string> = {
    138: '#503FA6', //待处理
    194: '#F3B617', // 待排产
    195: '#F3B617', // 部分排产
    196: '#45AF2E', // 已排产
    23: '#F03C3C', // 已驳回
    197: '#B0AEB9', // 无需生产
}
export { TECHNOLOGY_DEVELOP_PERMISSION, MATERIA_BUY_PERMISSION, productionScheduleStatusColor }