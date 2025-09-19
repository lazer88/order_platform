// 1. 按需导出常用 API
import React from 'react';
export {
    useState,
    useEffect,
    createRef,
    useRef,
    useCallback,
    useMemo,
    useContext,
    useReducer,
    forwardRef,
    memo,
    lazy,
    createContext,
    Suspense,
    useImperativeHandle,
    useLayoutEffect,
} from 'react';

// 2. 导出常用类型
export type {
    FC,
    Ref,
    Key,
    SetStateAction,
    ReactNode,
    CSSProperties,
    ComponentType,
    PropsWithChildren,
    ReactElement,
    RefObject,
    ReactChild, ReactFragment, ReactPortal,
    ExoticComponent,
    ElementRef,
    SuspenseProps,
    ChangeEvent,
    ForwardRefRenderFunction,
    MouseEvent,
    FunctionComponent,
    MouseEventHandler
} from 'react';



export default React;
