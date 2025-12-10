import React, { forwardRef, memo, useCallback, useImperativeHandle, useMemo, useRef, useState } from '@shared/deps/react'
import ConfirmModal, { ConfirmProps as ModalProps } from '@/components/confirm-modal'

type IProps = Omit<ModalProps, 'visible'>

const ModalWrap = memo(forwardRef((props: any, ref: any) => {
    const [modalProps, setModalProps] = useState<ModalProps>({
        visible: false,
        title: ''
    })

    const onClose = React.useCallback(() => {
        setModalProps((source: any) => ({
            ...source,
            visible: false,
        }));
    }, []);

    const onOpen = useCallback(() => {
        setModalProps((source: any) => ({
            ...source,
            visible: true,
        }));
    }, []);

    useImperativeHandle(ref, () => ({
        injectModalProps: (props: any) => { // 用于注入modal的props
            setModalProps((source: any) => ({
                // ...source,
                ...props,
            })
            )
        },
        open: onOpen,
        close: onClose,

    }), []);

    const handleOk = useCallback((e: any) => {
        modalProps?.onConfirm && modalProps.onConfirm(e);
    }, [modalProps]);

    return (
        <ConfirmModal
            {...modalProps}
            onConfirm={handleOk}
            onCancel={onClose}
        >
        </ConfirmModal>
    );
}));


interface modalRefType {
    open: () => void
    close: () => void
    injectModalProps: (props: IProps) => void
}



const useConfirmModal = () => {
    const modalRef = useRef<modalRefType>()
    const handle = useMemo(() => {
        return {
            open: (rest: IProps) => {
                modalRef.current?.injectModalProps(rest) // 注入Modal的参数
                modalRef.current?.open()
            },
            close: () => {
                modalRef.current?.close()
            }
        }
    }, [])

    return [handle, <ModalWrap ref={modalRef} />] as const
}


export default useConfirmModal
