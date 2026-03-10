// 工程项目进展
const projectProgessDict: Record<number | string, string> = {
    1: '土建中',
    2: '土建完成',
    3: '初步沟通',
    4: '工程方案设计',
    5: '投标文件制作',
    6: '合同签订',
    7: '订单供货',
    8: '安装调试',
    9: '财务决算',
    10: '丢单',
    11: '项目完结',
    12: '投标结果跟进',
    13: '战略项目执行中',
    14: '项目质保',
    15: '项目收尾',
    16: '暂停',
    17: '关闭',
    18: '取消'
}

// 展示评价模块内容，月底版本发版再打开
const showEvaluationDom = false

export { projectProgessDict, showEvaluationDom }