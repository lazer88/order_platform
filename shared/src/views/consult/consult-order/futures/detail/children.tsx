import {
  useEffect,
  useState,
  useRef,
  useContext,
  useMemo,
} from "@shared/deps/react";
import { Button, Form, message, Space, Spin } from "@shared/deps/antd";
import { useNavigate, useLocation } from "react-router-dom";
import TitleBar from "@/components/title-bar";
import FormRender, { FormInstance, Schema } from "@/components/form-render";
import {
  orderApproveDetail,
  queryTaskFormFieldPermission,
} from "@/api/order-management/order/approve";
// import Head from '../detail/components/head'
import modules from "./index.module.scss";
import { AContext } from "../../../components/approval";
import { useBoolean } from "@/hooks";
import type { FCP as AFCP } from "@/components/approval";
import ResultModal, { ModuleProps } from "../../../components/result-modal";
import { FormDetail } from "../../../components/form-detail";
import {
  consultFormConfig,
  getConsultColumns,
  getProjectColumns,
  procureColumns,
  procureFormConfig,
  goodsColumns,
  productFormConfig,
  productColumns,
  productModelColumns,
  replyColumns,
  replyFormConfig,
  technologyFormConfig,
  technologylColumns,
  pricingFormConfig,
  pricingColumns,
  DeliveryCycleTxt,
  areAllPropertiesEmpty,
} from "./config";
import { useMemoizedFn, useSetState } from "@shared/deps/ahooks";
import { SetState } from "@shared/deps/ahooks";
import { MyDrawerProps, TShowType } from "../interface";
import ProductType from "../../../components/product-type";
// import DeliveryCycleTxt from '../../../components/deliveryCycle-txt'
import { consultApprove, getConsultDetailById, getProjectDetailById, viewConsultDetail, getReferDetailFuture } from '@/api/consult/order'
import dayjs from '@shared/deps/dayjs'
import { ConsultData, IOpptyPermissionKeyRes, TModelOrlData, TPricingReplies } from './interface'
import pricingRepliesDom from './pricingReplies'
import { TaskInfo } from '../../../components/approval/interface'
import Detail from '.'
import { checkModelForConsultOrder } from "@/api/consult/technical";
interface Item {
  id: number;
  commodityModel?: string;
  commodityTotalQty?: number;
  actualPrice?: number;
  totalPrice?: number;
  deliveryPeriod?: number;
}
interface PContextProps extends AFCP {
  onUpdateConfig: SetState<Partial<PContextProps>>
  setDrawerConfig: SetState<MyDrawerProps>
  state: TShowType
  getPageList: () => void
  source?: string
}
export enum REPLY_TYPE {
  /**咨询答复vo，包含产品选型、交货周期和待报价*/
  DELIVERYREPLY = "deliveryReply",
  /**技术信息答复vo*/
  TECHNICALREPLY = "technicalReply",
  /**核价物料信息vo*/
  PRICINGREPLIES = "pricingReplies",
  /**货期信息-采购信息VO*/
  PROCUREMENTREPLY = "procurementReply",
  /**货期信息-生产答复vo*/
  PRODUCTIONREPLY = "productionReply",
}
export default function index(props: Partial<PContextProps>) {
  const { onUpdateConfig, setDrawerConfig, state, getPageList, source } = props
  const { showType, apiFn } = state ?? {}
  const [loading, setLoading] = useBoolean(false)
  const replyForm = useRef<FormInstance>(null)
  const consultForm = useRef<FormInstance>(null)
  const technologyForm = useRef<FormInstance>(null)
  const pricingForm = useRef<FormInstance>(null)
  const procureForm = useRef<FormInstance>(null)
  const productForm = useRef<FormInstance>(null)
  const [spinning, setSpinning] = useBoolean(false)
  const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})

  const [modelOrlData, setModelOrlData] = useSetState<TModelOrlData>({
    applicationModel: {},
    referenceModel: {},
    submitApplicationModelErr: void 0,
    canSubmitReferenceModel: false
  })
  // 审批 和查看的弹窗配置
  const [drawerConfig, setHistoryDrawerConfig] = useSetState<MyDrawerProps>({
    type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
    state: { id: 0, showType: "see", consultType: 0 },
    title: "查看咨询单",
    open: false,
    loading: false,
    width: 1400,
  });
  const {
    toggle,
    onAsyncInit,
    onParamsHandler,
    onCancel,
    onSetApprovalState,
    taskKey,
  } = useContext(AContext);

  const [consultDetail, setConsultDetail] = useState<ConsultData>() // 咨询信息详细
  const [projectDetail, setProjectDetail] = useState({}) //项目信息
  const [lastProductTypeVal, setLastProductTypeVal] = useState<string | undefined>('')

  const [deliveryCycleEdit, setDeliveryCycleEdit] = useSetState<{ edit: boolean; isError: boolean; value?: number }>({
    edit: false,
    isError: false,
    value: void 0,
  });
  const [permissionKey, setPermissionKey] = useState<IOpptyPermissionKeyRes>({
    invisibleFieldTags: [],
    uneditableFieldTags: [],
  }); //列表字段不可查看和不可编辑权限
  const [satisfyReceiveCondition, setSatisfyReceiveCondition] = useState<
    number | undefined
  >(undefined);
  let showWarnList = true;

  useEffect(() => {
    setSpinning.on();
    if (state?.id && state?.processInstanceId && toggle) {
      setSpinning.off();
      toggle?.();
      onAsyncInit?.()
        .then((res) => {
          getConsultDetail(res);
          if (state.showType != "see") {
            queryTaskFormFieldPermission({
              processInstanceId: state?.processInstanceId,
              taskKey: res?.taskKey,
            }).then(({ data }) => {
              setPermissionKey(data);
              // const { invisibleFieldTags, uneditableFieldTags } = data
              // // 审批人没有审批权限 不出现
              // if (uneditableFieldTags.includes('appointDeliverBaseList')) {
              // 	setIsEdit(false)
              // }
            });
          }
        })
        .finally(toggle);
    } else if (state?.id) {
      getConsultDetail();
    }
  }, [state?.id]);

  useEffect(() => {
    // onUpdateConfig存在就是审批
    if (onUpdateConfig && setDrawerConfig) {
      if (showType == "see") {
        onUpdateConfig({
          footer:
            state?.status === 124 ? (
              void 0
            ) : (
              <Space className={modules["flex-end"]}>
                <Button
                  type="primary"
                  onClick={() => setDrawerConfig({ open: false })}
                >
                  关闭
                </Button>
              </Space>
            ),
          okButtonProps: void 0,
          cancelButtonProps: void 0,
        });
      } else {
        onUpdateConfig({
          footer: (
            <Space className={modules["flex-end"]}>
              <Button
                type="primary"
                ghost
                onClick={() => setDrawerConfig({ open: false })}
              >
                取消
              </Button>
              <Button type="primary" onClick={onSubmit} loading={loading}>
                提交
              </Button>
            </Space>
          ),
          okButtonProps: void 0,
          cancelButtonProps: void 0,
        });
      }
    }
  }, [
    onUpdateConfig,
    setDrawerConfig,
    deliveryCycleEdit.edit,
    consultDetail,
    loading,
  ]);
  useEffect(() => {
    if (modelOrlData.referenceModel?.label) {
      consultForm?.current?.setValues({
        referenceModelMaterialCode:
          modelOrlData.referenceModel?.productionCode ||
          modelOrlData.referenceModel?.commodityCode,
        series: modelOrlData.referenceModel?.series,
      });
    }
    consultForm?.current?.setSchemaByPath("referenceModelMaterialCode", {
      readOnly: !!modelOrlData.referenceModel?.label,
    });
  }, [modelOrlData]);
  // 检测是否有权限查看
  const checkEditPermission = useMemo(() => {
    const data: Record<
      any,
      Record<any, { check: boolean; edit?: boolean; name?: string }>
    > = {
      deliveryReply: {
        //咨询答复vo，包含产品选型、交货周期和待报价
        productType: { check: true, edit: true }, //产品类型
        referenceModel: { check: true, edit: true }, //参考型号
        referenceModelMaterialCode: { check: true, edit: true }, //参考型号物料编码
        applicationModel: { check: true, edit: true }, //申请型号
        series: { check: true, edit: true }, //产品系列
        selectionReportFile: { check: true, edit: true }, //选型报告/参数表文件
        description: { check: true, edit: true }, // 说明
        deliveryCycle: { check: true, edit: true, name: "deliveryCycle" }, // 交货周期日
        financialQuotation: { check: true, edit: true }, //财务报价
      },
      technicalReply: {
        // 技术信息答复vo
        isCompressorNonstandard: { check: true, edit: true }, //压缩机是否非标
        compressorNonstandardDesc: { check: true, edit: true }, //压缩机非标描述
        isInverterNonstandard: { check: true, edit: true }, //变频器是否非标
        inverterNonstandardDesc: { check: true, edit: true }, //变频器非标描述
        isShellNonstandard: { check: true, edit: true }, //壳管是否非标
        shellNonstandardDesc: { check: true, edit: true }, //壳管非标描述
        nonstandardDescription: { check: true, edit: true }, //非标描述
        longTermDevCycle: { check: true, edit: true }, //长线物料开发周期
        graphicAndTextDevCycle: { check: true, edit: true }, //图文明细开发周期
        // satisfyReceiveCondition: { check: true, edit: true }, //是否满足开单条件
        // dissatisfyConditionDescription: { check: true, edit: true } //不满足条件说明
      },
      pricingReplies: {
        pricingReplies: { check: true, edit: true }, //核价物料信息
      },
      procurementReply: {
        //货期信息-采购信息VO
        compressorProcurementCycle: { check: true, edit: true }, //压缩机采购周期
        shellProcurementCycle: { check: true, edit: true }, //壳管采购周期
        inverterProcurementCycle: { check: true, edit: true }, //变频器采购周期
        longTermProcurementCycle: { check: true, edit: true }, //长线采购周期
      },
      productionReply: {
        // 生产答复vo
        isCompressorStock: { check: true, edit: true }, //压缩机是否有库存
        compressorProductionDays: { check: true, edit: true }, //压缩机的生产天数
        wholeMachineProductionCycle: { check: true, edit: true }, //整机生产周期
      },
    };
    permissionKey?.invisibleFieldTags?.forEach((i: string) => {
      Object.values(data).map((v) => {
        if (v[i]) {
          v[i].check = false;
        }
      });
    });
    permissionKey?.uneditableFieldTags?.forEach((i: string) => {
      Object.values(data).map((v) => {
        if (v[i]) {
          v[i].edit = false;
        }
      });
    });
    // data.pricingReplies.pricingReplies = { check: true, edit: true } //调试代码
    // 如果是查看，所有的可编辑变成不可编辑
    if (showType == "see" || showType == "receive") {
      Object.values(data).map((v) => {
        Object.values(v)?.map((val) => {
          val.edit = false;
        });
      });
    }
    return data;
  }, [permissionKey, taskKey]);
  console.log(
    "checkEditPermission",
    checkEditPermission,
    Object.values(checkEditPermission.procurementReply).findIndex((v) => v.edit)
  );

  const onSubmit = useMemoizedFn(async () => {
    onParamsHandler?.().then(async (params) => {
      let obj: any = {
        ...params,
        id: state?.id,
        actTaskHandleDTO: {
          ...params,
        },
      };

      console.log("params", params);
      // return
      if (params.actionType == 1) {
        if (deliveryCycleEdit.edit) {
          message.warning("请完成交货周期(接单日到发货日)的填写");
          return;
        }
        let consultRes = await consultForm?.current?.validateFields(); //选型信息
        let replyRes = await replyForm?.current?.validateFields(); // 回复内容
        let technologyRes = await technologyForm?.current?.validateFields(); // 技术信息
        let pricingRes = await pricingForm?.current?.validateFields(); // 核价物料信息
        let procureRes = await procureForm?.current?.validateFields(); //采购信息
        let productRes = await productForm?.current?.validateFields(); // 生产信息
        console.log(
          "consultRes",
          consultRes,
          modelOrlData,
          technologyRes,
          pricingRes
        );

        if (consultRes) {
          let file = consultRes?.selectionReportFile ?? [];
          const { applicationModel, referenceModel } = modelOrlData;
          const {
            applicationModel: conRes_applicationModel,
            referenceModel: conRes_referenceModel,
            description,
            productType,
            referenceModelMaterialCode,
            satisfyReceiveCondition,
            dissatisfyConditionDescription,
          } = consultRes;
          // const conRes_applicationModel_split = conRes_applicationModel?.split('/')
          // const conRes_referenceModel_split = conRes_referenceModel?.split('/')
          obj.deliveryReply = {
            applicationModel: applicationModel
              ? applicationModel?.commodityModel
              : conRes_applicationModel, // 这个参考型号如果是接口返回的选项，则用选项的型号值，否则如果是手动回填值，需要切割判断，/ 数量大于2的时候切割出具体型号；否则直接取手动回填值型号,
            applicationModelCommodityId: applicationModel?.commodityId,
            consultOrderDeliveryId: state?.id,
            description: description,
            productType: productType,
            categoryId: referenceModel?.category, // 取参考型号的类目id
            referenceModel: referenceModel
              ? referenceModel?.commodityModel
              : conRes_referenceModel, // 这个参考型号如果是接口返回的选项，则用选项的型号值，否则如果是手动回填值，需要切割判断，/ 数量大于2的时候切割出具体型号；否则直接取手动回填值型号
            referenceModelCommodityId: referenceModel?.commodityId,
            referenceModelMaterialCode: referenceModel?.productionCode
              ? referenceModel?.commodityCode +
              "/" +
              referenceModel?.productionCode
              : referenceModel?.commodityCode
                ? referenceModel?.commodityCode
                : referenceModelMaterialCode, //顶码或子码
            selectionReportFile: JSON.stringify(
              file?.map((v: { name: any; src: any }) => ({
                fileName: v.name,
                fileUrl: v.src,
              }))
            ),
            series: consultRes?.series,
            id: consultDetail?.deliveryReply?.id,
          };
          obj.technicalReply = {
            satisfyReceiveCondition,
            dissatisfyConditionDescription,
            consultOrderDeliveryId: state?.id,
            id: consultDetail?.technicalReply?.id,
          };
          // 订单提交的时候还要校验一次标准机类型时的申请型号
          if (obj.deliveryReply?.productType == 1) {
            let { data } = await checkModelForConsultOrder({ model: obj.deliveryReply?.applicationModel })
            if (!data) {
              consultForm?.current?.setErrorFields([{ name: 'applicationModel', error: ['商品未上架，请修改产品类型为衍生机或者全新开发'] }])
              setModelOrlData({ submitApplicationModelErr: '商品未上架，请修改产品类型为衍生机或者全新开发' })
              return
            }
          }

        }
        if (pricingRes) {
          let {
            pricingReplies,
            editingKey,
          }: { pricingReplies: TPricingReplies[]; editingKey: string } =
            pricingRes?.pricingReplies ?? {};
          console.log(editingKey, pricingReplies, pricingRes);

          let config: Record<string, boolean> = {
            1:
              pricingReplies?.length === 0 &&
              consultRes?.satisfyReceiveCondition === 1,
            2:
              !!editingKey &&
              editingKey !== "修改" &&
              consultRes?.satisfyReceiveCondition === 1,
            3: pricingReplies?.length > 100,
            4:
              pricingReplies?.findIndex((v) => v.type == 3) == -1 &&
              consultRes?.satisfyReceiveCondition === 1,
            // 5:
            // 	pricingReplies.findIndex(v => v.type == 3) > -1 &&
            // 	pricingReplies?.length == 1 &&
            // 	Number(consultRes?.productType) !== 1 // 标准机型不必包含一个其他类型
          };
          let values: Record<string, string> = {
            1: "请添加核价物料信息",
            2: "先保存核价物料信息数据",
            3: "加减物料明细最多100行",
            4: "必须包含一个参考机型",
            // 5: '必须包含一个其他类型'
          };
          let checkRes =
            Object.keys(config)
              .map((key) => config[key] && values[key])
              .find((e) => e) ?? true;

          if (checkRes === true) {
            obj.pricingReplies = pricingReplies?.map((v: TPricingReplies) => ({
              type: v?.type,
              code: v?.code,
              qty: v?.qty,
              commodityCode: v?.topCode,
              unit: v?.unit,
              modelOrName: v?.model,
              signalCode: v?.signalCode,
              warningMsg: v?.warningMsg,
              id: v?.id,
              consultOrderDeliveryId: state?.id,
            }));
            console.log(obj.pricingReplies);

            if (
              obj.pricingReplies.findIndex(
                (v: { warningMsg: any }) => v.warningMsg
              ) > -1 &&
              showWarnList
            ) {
              // 如果有警告信息，需要二次弹窗提示
              setResultModalConfig({
                title: "审批确认",
                open: true,
                contTxt: {
                  title: "审批订单执行",
                  txt: `以下生产用编码已报废，`,
                  warn: "请确认，是否继续？",
                  columns: [
                    {
                      width: 70,
                      title: "序号",
                      dataIndex: "index",
                      render: (value, record, index) => {
                        return index + 1;
                      },
                    },
                    {
                      title: "生产用编码",
                      dataIndex: "code",
                    },
                    {
                      title: "型号/名称",
                      dataIndex: "modelOrName",
                    },
                  ],
                  list: obj.pricingReplies.filter(
                    (v: { warningMsg: any }) => v.warningMsg
                  ),
                },
              });
              return;
            }
          } else {
            pricingForm?.current?.setErrorFields([
              { name: "pricingReplies", error: [checkRes] },
            ]);
            message.warning(checkRes);
            return;
          }
        }
        if (technologyRes) {
          obj.technicalReply = {
            ...technologyRes,
            ...obj.technicalReply,
            consultOrderDeliveryId: state?.id,
            id: consultDetail?.technicalReply?.id,
          };
        }
        if (procureRes) {
          obj.procurementReply = {
            ...procureRes,
            consultOrderDeliveryId: state?.id,
            id: consultDetail?.procurementReply?.id,
          };
        }
        if (productRes) {
          obj.productionReply = {
            ...productRes,
            consultOrderDeliveryId: state?.id,
            id: consultDetail?.productionReply?.id,
          };
        }
        // 如果有交货周期编辑权限，需要传接口修改
        if (
          checkEditPermission?.deliveryReply?.deliveryCycle?.edit &&
          deliveryCycleEdit.value
        ) {
          obj.deliveryReply = {
            ...obj?.deliveryReply,
            id: consultDetail?.deliveryReply?.id,
            deliveryCycle: deliveryCycleEdit.value,
          };
        }
      }
      // if (params.actionType == 2) {
      // 	let consultRes = await consultForm?.current?.validateFields() // 技术信息
      // 	if (consultRes?.satisfyReceiveCondition === 0 && consultRes) {
      // 		obj.technicalReply = {
      // 			...consultRes,
      // 			consultOrderDeliveryId: state?.id,
      // 			id: consultDetail?.technicalReply?.id
      // 		}
      // 	}
      // 	console.log(consultRes);

      // }

      onSetApprovalState?.({ submit: true });
      // return console.log('obj', obj)

      setLoading.on();
      consultApprove(obj)
        .then(() => {
          message.success("审批成功");
          setDrawerConfig && setDrawerConfig({ open: false });
          getPageList && getPageList();
        })
        .catch((error) => {
          error?.msg && message.error(error?.msg);
          // setDrawerConfig && setDrawerConfig({ open: false })
          // getPageList && getPageList()
        })
        .finally(() => {
          setLoading.off();
        });
    });
  });
  /* 获取咨询单详情 */
  const getConsultDetail = useMemoizedFn(async (processParams?: Partial<TaskInfo> | undefined) => {

    try {
      setSpinning.on()
      let res: any
      if (showType == 'see') {
        res = source == 'price' ? await getReferDetailFuture({ consultId: state?.id }) : await viewConsultDetail({ consultId: state?.id })
      } else {
        let fn = apiFn ? apiFn : getConsultDetailById
        res = await fn({ consultId: state?.id, processInstanceId: processParams?.processInstanceId, taskKey: processParams?.taskKey })
      }
      // res.data.templateType=1
      setConsultDetail({
        ...res.data
      })
      setLastProductTypeVal(res?.data?.deliveryReply?.productType?.toString())
      setDeliveryCycleEdit({ value: res?.data?.deliveryReply?.deliveryCycle })
      //根据项目id查询项目详情信息
      let res2: any = await getProjectDetailById({ id: res?.data?.opptyProjectId })
      setProjectDetail({ ...res2.data, engineeringDescription: res.data.engineeringDescription })
      setSpinning.off()
      // 如果是审批，需要把字段回填
      let { deliveryReply, technicalReply, procurementReply, productionReply, pricingReplies } = res.data
      if (state?.processInstanceId && state.showType == 'approval') {
        let referenceModelMaterialCode = deliveryReply?.referenceModelMaterialCode?.split('/')
        let referenceModel = {
          series: deliveryReply?.series,
          category: deliveryReply?.categoryId,
          commodityModel: deliveryReply?.referenceModel,
          commodityId: deliveryReply?.referenceModelCommodityId,
          commodityCode: referenceModelMaterialCode?.[0],
          productionCode: referenceModelMaterialCode?.[1],
          label: `${deliveryReply?.series ? deliveryReply?.series + '/' : ''}${deliveryReply?.referenceModel ? deliveryReply?.referenceModel + '/' : ''
            }${deliveryReply?.referenceModelMaterialCode}`
        }
        let applicationModel = {
          value: deliveryReply?.applicationModel,
          label: deliveryReply?.applicationModel,
          commodityModel: deliveryReply?.applicationModel,
          commodityId: deliveryReply?.applicationModelCommodityId
        }
        setModelOrlData({
          referenceModel: referenceModel,
          applicationModel: applicationModel,
          submitApplicationModelErr: void 0,
          canSubmitReferenceModel: true
        })

        consultForm?.current?.setValues({
          productType: deliveryReply?.productType
            ? deliveryReply?.productType?.toString()
            : null,
          referenceModel: deliveryReply ? referenceModel.label : null,
          referenceModelMaterialCode:
            referenceModelMaterialCode?.length > 1
              ? referenceModelMaterialCode?.[1]
              : referenceModelMaterialCode?.[0],
          applicationModel: deliveryReply ? applicationModel.label : null,
          series: deliveryReply?.series,
          selectionReportFile: deliveryReply?.selectionReportFile
            ? JSON.parse(deliveryReply?.selectionReportFile)?.map(
              (v: { fileName: any; fileUrl: any }) => ({
                name: v.fileName,
                src: v.fileUrl,
              })
            )
            : null,
          description: deliveryReply?.description,
          satisfyReceiveCondition:
            technicalReply?.satisfyReceiveCondition === null
              ? 1
              : technicalReply?.satisfyReceiveCondition,
          dissatisfyConditionDescription:
            technicalReply?.dissatisfyConditionDescription,
        }); //答复信息

        replyForm?.current?.setValues({
          financialQuotation: deliveryReply?.financialQuotation
            ? deliveryReply?.financialQuotation
            : "待报价",
          deliveryCycle: deliveryReply?.deliveryCycle
            ? deliveryReply?.deliveryCycle
            : "待回复",
        });
        pricingForm?.current?.setValues({
          pricingReplies: {
            pricingReplies: pricingReplies
              ?.sort((a: { type: number }, b: { type: number }) => {
                if (a?.type?.toString() === "3") return -1;
                if (b?.type?.toString() === "3") return 1;
                return 0; // 其余元素位置不变
              })
              ?.map((v: any, index: number) => ({
                ...v,
                type: v.type.toString(),
                model: v.modelOrName,
                key: (index + 1).toString(),
              })),
            editingKey: "修改",
          },
        }); // 核价答复
        technologyForm?.current?.setValues({ ...technicalReply }); //技术信息
        procureForm?.current?.setValues({ ...procurementReply }); //采购信息
        productForm?.current?.setValues({ ...productionReply }); //生产信息
      }
      if (technicalReply) {
        setSatisfyReceiveCondition(
          technicalReply?.satisfyReceiveCondition === null
            ? 1
            : technicalReply?.satisfyReceiveCondition
        ); //
      }
    } catch (error) {
      console.log(error);
      setSpinning.off();
    }
  })
  useEffect(() => {
    console.log(satisfyReceiveCondition);

  }, [satisfyReceiveCondition])
  const watch = {
    wholeMachineProductionCycle: (e: any) => {
      let { deliveryReply, procurementReply, productionReply, technicalReply } =
        consultDetail ?? {};
      if (consultDetail?.templateType == 1) return;
      setConsultDetail({
        ...consultDetail,
        deliveryReply: {
          ...deliveryReply,
          deliveryCycle:
            (e ?? 0) +
            procurementReply?.longTermProcurementCycle +
            technicalReply?.longTermDevCycle,
        },
      });
    },
    referenceModel: (e: any) => {
      console.log("referenceModel参考信号", e, modelOrlData, consultDetail);
      if (!modelOrlData.referenceModel?.label && e) {
        let seriesSpl = consultDetail?.categoryName?.split("/");
        consultForm?.current?.setValues({
          series: seriesSpl?.[seriesSpl?.length - 1],
        });
      } else if (!e) {
        consultForm?.current?.setValues({
          series: void 0,
        });
      }
    },
    satisfyReceiveCondition: (e?: number) => {
      console.log(e);
      setSatisfyReceiveCondition(e)
    },
    productType: (e?: string) => {
      if (e == '1' && Number(lastProductTypeVal)) {
        setResultModalConfig({
          title: '提示',
          open: true,
          contTxt: {
            title: '更改提醒',
            txt: `标准机的申请型号必须是已上架的产品`,
            warn: '更改产品类型后需要重新选择申请型号，你还要继续吗？'
          }
        })
      } else {
        setLastProductTypeVal(e)
        if (modelOrlData.submitApplicationModelErr === '商品未上架，请修改产品类型为衍生机或者全新开发') {
          consultForm?.current?.removeErrorField('applicationModel')
          setModelOrlData({ submitApplicationModelErr: '' })
        }
      }

      // if (e == 1 && !modelOrlData.submitApplicationModelErr) {// 标准机，要校验申请型号是否上架
      //   let { data } = await checkModelForConsultOrder({ model: modelOrlData.applicationModel?.commodityModel })
      //   if (!data) return
      //   consultForm?.current?.setErrorFields([{ name: 'applicationModel', error: ['商品未上架，请修改产品类型为衍生机或者全新开发'] }])
      //   setModelOrlData({ submitApplicationModelErr: '商品未上架，请修改产品类型为衍生机或者全新开发' })
      // } else if (modelOrlData.submitApplicationModelErr === '商品未上架，请修改产品类型为衍生机或者全新开发') {
      //   consultForm?.current?.removeErrorField('applicationModel')
      //   setModelOrlData({ submitApplicationModelErr: '' })
      // }
    }
  }
  //   产品选型描述组件
  const productModelDom = useMemoizedFn(() => {
    if (!consultDetail?.deliveryReply) return "";
    return consultDetail?.sourceType == 1 ? (
      <>
        <TitleBar label="产品选型信息"></TitleBar>
        <FormDetail
          columns={[
            ...productModelColumns(checkEditPermission, REPLY_TYPE.DELIVERYREPLY, satisfyReceiveCondition, showType),
            ...replyColumns(
              checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
              setDeliveryCycleEdit,
              deliveryCycleEdit,
              showType
            ),
          ]}
          // labelStyle={{ width: consultDetail?.deliveryReply?.deliveryCycle !== void 0 ? '140px' : '130px' }}
          labelStyle={{ width: "140px" }}
          datas={{
            ...consultDetail?.deliveryReply,
            satisfyReceiveCondition: consultDetail?.technicalReply?.satisfyReceiveCondition,
            dissatisfyConditionDescription:
              consultDetail?.technicalReply?.dissatisfyConditionDescription,
          }}
        ></FormDetail>
        <div style={{ marginBottom: "45px" }}></div>
      </>
    ) : (
      <>
        <TitleBar label="产品选型信息"></TitleBar>
        <FormDetail
          columns={productModelColumns(checkEditPermission, REPLY_TYPE.DELIVERYREPLY, satisfyReceiveCondition, showType)}
          labelStyle={{ width: '140px' }}
          datas={{ ...consultDetail?.deliveryReply, satisfyReceiveCondition: consultDetail?.technicalReply?.satisfyReceiveCondition, dissatisfyConditionDescription: consultDetail?.technicalReply?.dissatisfyConditionDescription }}
        ></FormDetail>
        <div style={{ marginBottom: "45px" }}></div>
        <TitleBar label="答复内容"></TitleBar>
        <FormDetail
          columns={replyColumns(
            checkEditPermission[REPLY_TYPE.DELIVERYREPLY],
            setDeliveryCycleEdit,
            deliveryCycleEdit,
            showType
          )}
          labelStyle={{ width: "140px" }}
          datas={consultDetail?.deliveryReply}
        ></FormDetail>
        <div style={{ marginBottom: "45px" }}></div>
      </>
    );
  });
  const seatDom = () => {
    return <></>;
  };
  return (
    <Spin
      spinning={spinning}
      style={{ marginBottom: "48px", position: "relative" }}
    >
      <div className={modules.boaseData}>
        <div className={modules["boaseData-tit"]}>
          <span>咨询单号：</span>
          <i>{consultDetail?.code}</i>
        </div>
        <div className={modules["boaseData-cont"]}>
          <div className={modules["boaseData-cont-item"]}>
            <span>申请人</span>
            <i>{consultDetail?.applicationPerson}</i>
          </div>
          <em></em>
          <div className={modules["boaseData-cont-item"]}>
            <span>申请人联系电话</span>
            <i>{consultDetail?.applicationPersonPhone}</i>
          </div>
          <em></em>
          <div className={modules["boaseData-cont-item"]}>
            <span>申请时间</span>
            <i>
              {consultDetail?.applicationTime
                ? dayjs(consultDetail?.applicationTime).format(
                  "YYYY-MM-DD HH:mm:ss"
                )
                : ""}
            </i>
          </div>
        </div>
      </div>
      <TitleBar label="项目信息"></TitleBar>
      <FormDetail
        columns={getProjectColumns()}
        labelStyle={{ width: "140px" }}
        datas={projectDetail}
      ></FormDetail>
      <div style={{ marginBottom: "45px" }}></div>
      <div style={{ display: "flex", gap: "20px" }}>
        <div style={{ flex: 1 }}>
          <TitleBar label="咨询信息"></TitleBar>
          <div className={modules.card} style={{ marginBottom: "45px" }}>
            <TitleBar label="产品信息"></TitleBar>
            <FormDetail
              columns={goodsColumns(consultDetail)}
              labelStyle={{ width: "140px" }}
              datas={consultDetail}
            ></FormDetail>
            <div style={{ marginBottom: "45px" }}></div>
            <TitleBar label="咨询内容"></TitleBar>
            <FormDetail
              columns={getConsultColumns(consultDetail)}
              labelStyle={{ width: "140px" }}
              datas={consultDetail}
            ></FormDetail>
            <div style={{ marginBottom: "45px" }}></div>
          </div>
        </div>
        {consultDetail?.historyDeliveryDetail ? (
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignContent: "center",
              }}
            >
              <TitleBar label="历史咨询信息"></TitleBar>
              <div>
                咨询单号：
                <span
                  onClick={() => {
                    setHistoryDrawerConfig({
                      open: true,
                      type: 1,
                      state: {
                        id: consultDetail?.historyDeliveryDetail?.id ?? 0,
                        showType: "see",
                        consultType:
                          consultDetail?.historyDeliveryDetail?.consultType,
                        status: consultDetail?.historyDeliveryDetail?.status,
                      },
                      statusActionList: ["查看"],
                      footer: void 0,
                    });
                  }}
                  style={{ color: "#503FA6", cursor: "pointer" }}
                >
                  {consultDetail?.historyDeliveryDetail?.code}
                </span>
              </div>
            </div>
            <div className={modules.card}>
              <TitleBar label="产品信息"></TitleBar>
              <FormDetail
                columns={goodsColumns(consultDetail)}
                labelStyle={{ width: "140px" }}
                datas={consultDetail?.historyDeliveryDetail}
              ></FormDetail>
              <div style={{ marginBottom: "45px" }}></div>
              <TitleBar label="咨询内容"></TitleBar>
              <FormDetail
                columns={getConsultColumns(consultDetail)}
                labelStyle={{ width: "140px" }}
                datas={consultDetail?.historyDeliveryDetail}
              ></FormDetail>
              <div style={{ marginBottom: "45px" }}></div>
            </div>
          </div>
        ) : (
          <></>
        )}
      </div>

      <TitleBar label="答复信息"></TitleBar>
      <div className={modules.card}>
        {/* 接单和查看都只能看信息，其中查看 */}
        {state?.showType == "receive" ||
          (state?.showType == "see" && !state?.processInstanceId) ? (
          productModelDom()
        ) : (
          <div>
            {/* 审批弹窗的产品选型信息 */}
            {consultDetail?.sourceType == 1 ? (
              <div>
                {/* 如果是审批，且当前字段需要编辑，就用formRender组件 */}
                {state?.showType == "approval" &&
                  Object.values(
                    checkEditPermission[REPLY_TYPE.DELIVERYREPLY]
                  ).findIndex((v) => v.edit && v?.name != "deliveryCycle") >
                  -1 ? (
                  <>
                    <TitleBar label="产品选型信息"></TitleBar>
                    <FormRender
                      ref={consultForm}
                      schema={consultFormConfig(
                        checkEditPermission,
                        REPLY_TYPE.DELIVERYREPLY,
                        satisfyReceiveCondition,
                        setModelOrlData,
                        modelOrlData,
                        consultDetail
                      )}
                      widgets={{ ProductType, seatDom }}
                      watch={watch}
                    ></FormRender>
                    {satisfyReceiveCondition ? (
                      <FormRender
                        ref={replyForm}
                        disabled
                        schema={replyFormConfig(
                          checkEditPermission,
                          REPLY_TYPE.DELIVERYREPLY,
                          consultDetail
                        )}
                        widgets={{ DeliveryCycleTxt }}
                        watch={watch}
                      ></FormRender>
                    ) : (
                      <></>
                    )}

                    <div style={{ marginBottom: "45px" }}></div>
                  </>
                ) : (
                  productModelDom()
                )}
              </div>
            ) : (
              <div>
                {state?.showType == "approval" &&
                  Object.values(
                    checkEditPermission[REPLY_TYPE.DELIVERYREPLY]
                  ).findIndex((v) => v.edit && v?.name != "deliveryCycle") >
                  -1 ? (
                  <>
                    <TitleBar label="产品选型信息"></TitleBar>
                    <FormRender
                      ref={consultForm}
                      schema={consultFormConfig(
                        checkEditPermission,
                        REPLY_TYPE.DELIVERYREPLY,
                        satisfyReceiveCondition,
                        setModelOrlData,
                        modelOrlData,
                        consultDetail
                      )}
                      widgets={{ ProductType, seatDom }}
                      watch={watch}
                    ></FormRender>
                    <div style={{ marginBottom: "45px" }}></div>
                    {satisfyReceiveCondition ? (
                      <>
                        <TitleBar label="答复内容"></TitleBar>
                        <FormRender
                          ref={replyForm}
                          schema={replyFormConfig(
                            checkEditPermission,
                            REPLY_TYPE.DELIVERYREPLY,
                            consultDetail
                          )}
                          widgets={{ DeliveryCycleTxt }}
                          watch={watch}
                        ></FormRender>
                        <div style={{ marginBottom: "45px" }}></div>
                      </>
                    ) : (
                      <></>
                    )}
                  </>
                ) : (
                  productModelDom()
                )}
              </div>
            )}
            {state?.showType == "approval" &&
              Object.values(checkEditPermission.technicalReply).findIndex(
                (v) => v.edit
              ) > -1 && Boolean(satisfyReceiveCondition) ? (
              <>
                <TitleBar label="货期信息-技术信息"></TitleBar>
                <FormRender
                  ref={technologyForm}
                  schema={technologyFormConfig(
                    checkEditPermission,
                    REPLY_TYPE.TECHNICALREPLY,
                    consultDetail,
                    satisfyReceiveCondition
                  )}
                  watch={watch}
                ></FormRender>
                <div style={{ marginBottom: "45px" }}></div>
              </>
            ) : (
              // 查看时候，详情接口有对应数据才显示模块，且如果有审批id，要根据权限显示对应字段
              <>
                {consultDetail?.[REPLY_TYPE.TECHNICALREPLY] &&
                  Boolean(
                    consultDetail?.[REPLY_TYPE.TECHNICALREPLY]?.longTermDevCycle
                  ) && Boolean(satisfyReceiveCondition) && (
                    <>
                      <TitleBar label="货期信息-技术信息"></TitleBar>
                      <FormDetail
                        columns={technologylColumns(
                          checkEditPermission[REPLY_TYPE.TECHNICALREPLY],
                          consultDetail,
                          showType
                        )}
                        labelStyle={{ width: "140px" }}
                        datas={consultDetail?.[REPLY_TYPE.TECHNICALREPLY]}
                      ></FormDetail>
                      <div style={{ marginBottom: "45px" }}></div>
                    </>
                  )}
              </>
            )}
            {consultDetail?.consultType == 4 ? (
              state?.showType == "approval" &&
                Object.values(checkEditPermission.pricingReplies).findIndex(
                  (v) => v.edit
                ) > -1 ? (
                <>
                  <TitleBar label="货期信息-核价物料信息"></TitleBar>
                  <FormRender
                    ref={pricingForm}
                    schema={pricingFormConfig(
                      checkEditPermission,
                      REPLY_TYPE.PRICINGREPLIES,
                      satisfyReceiveCondition
                    )}
                    widgets={{ pricingRepliesDom }}
                  ></FormRender>
                  <div style={{ marginBottom: "45px" }}></div>
                </>
              ) : (
                // 查看时候，详情接口有对应数据才显示模块，且如果有审批id，要根据权限显示对应字段
                <>
                  {!areAllPropertiesEmpty(
                    consultDetail?.[REPLY_TYPE.PRICINGREPLIES]
                  ) &&
                    checkEditPermission[REPLY_TYPE.PRICINGREPLIES]?.[
                      "pricingReplies"
                    ]?.check && (
                      <>
                        <TitleBar label="货期信息-核价物料信息"></TitleBar>
                        <FormDetail
                          columns={pricingColumns(
                            checkEditPermission[REPLY_TYPE.PRICINGREPLIES],
                            consultDetail
                          )}
                          labelStyle={{ width: "0px" }}
                          valueStyle={{ maxWidth: "100%" }}
                          datas={consultDetail}
                        ></FormDetail>
                        <div style={{ marginBottom: "45px" }}></div>
                      </>
                    )}
                </>
              )
            ) : (
              ""
            )}

            {state?.showType == "approval" &&
              Object.values(checkEditPermission.procurementReply).findIndex(
                (v) => v.edit
              ) > -1 ? (
              <>
                <TitleBar label="货期信息-采购信息"></TitleBar>
                <FormRender
                  ref={procureForm}
                  schema={procureFormConfig(
                    checkEditPermission,
                    REPLY_TYPE.PROCUREMENTREPLY,
                    consultDetail?.templateType
                  )}
                ></FormRender>
                <div style={{ marginBottom: "45px" }}></div>
              </>
            ) : (
              <>
                {!areAllPropertiesEmpty(
                  consultDetail?.[REPLY_TYPE.PROCUREMENTREPLY]
                ) && (
                    <>
                      <TitleBar label="货期信息-采购信息"></TitleBar>
                      <FormDetail
                        labelStyle={{ width: "140px" }}
                        columns={procureColumns(
                          checkEditPermission[REPLY_TYPE.PROCUREMENTREPLY],
                          consultDetail
                        )}
                        datas={consultDetail?.[REPLY_TYPE.PROCUREMENTREPLY]}
                      ></FormDetail>
                      <div style={{ marginBottom: "45px" }}></div>
                    </>
                  )}
              </>
            )}
            {state?.showType == "approval" &&
              Object.values(checkEditPermission.productionReply).findIndex(
                (v) => v.edit
              ) > -1 ? (
              <>
                <TitleBar label="货期信息-生产信息"></TitleBar>
                <FormRender
                  ref={productForm}
                  watch={watch}
                  schema={productFormConfig(
                    checkEditPermission,
                    REPLY_TYPE.PRODUCTIONREPLY,
                    consultDetail
                  )}
                ></FormRender>
                <div style={{ marginBottom: "45px" }}></div>
              </>
            ) : (
              <>
                {!areAllPropertiesEmpty(
                  consultDetail?.[REPLY_TYPE.PRODUCTIONREPLY]
                ) && (
                    <>
                      <TitleBar label="货期信息-生产信息"></TitleBar>
                      <FormDetail
                        columns={productColumns(
                          checkEditPermission[REPLY_TYPE.PRODUCTIONREPLY],
                          consultDetail
                        )}
                        labelStyle={{ width: "140px" }}
                        datas={consultDetail?.[REPLY_TYPE.PRODUCTIONREPLY]}
                      ></FormDetail>
                      <div style={{ marginBottom: "45px" }}></div>
                    </>
                  )}
              </>
            )}
          </div>
        )}
      </div>
      <ResultModal
        {...resultModalConfig}
        onOk={() => {
          if (resultModalConfig.title == '提示') {
            consultForm.current?.setValueByPath('applicationModel', '')
            setResultModalConfig({ open: false })
            return
          }
          showWarnList = false
          setResultModalConfig({ open: false })
          onSubmit()
        }}
        onCancel={() => {
          if (resultModalConfig.title == '提示') {
            console.log(lastProductTypeVal);

            consultForm.current?.setValueByPath('productType', lastProductTypeVal)
            setResultModalConfig({ open: false });
            return
          }
          showWarnList = true
          setResultModalConfig({ open: false })

        }}
      ></ResultModal>
      <Detail
        drawerConfig={drawerConfig}
        setDrawerConfig={setHistoryDrawerConfig}
        state={{ ...drawerConfig?.state }}
      ></Detail>
    </Spin>
  );
}
