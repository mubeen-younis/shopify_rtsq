import { useSelector, useDispatch } from "react-redux";
import { Modal as AppBridgeModal } from "@shopify/app-bridge-react";
import { toggleModalDisplay } from "../Actions/Locations";

const ModalComponent = (props) => {
    const { modal } = useSelector((state) => state.app);

    const dispatch = useDispatch();

    return (
        //     <Modal
        //         open={modal.open && modal.type === props.type}
        //         onClose={() => dispatch(toggleModalDisplay(false, ""))}
        //         {...props}
        //     >
        //         {props.children}
        //     </Modal>
        // );

        <AppBridgeModal
            id={props?.type}
            open={modal?.open && modal.type === props?.type}
            onHide={() => dispatch(toggleModalDisplay(false, ""))}
            variant={props?.large ? "large" : "base"}
        >
            {props.children}

            <ui-title-bar title={props?.title}>
                {props?.primaryAction && (
                    <button
                        variant="primary"
                        onClick={props?.primaryAction.onAction}
                        disabled={
                            props?.primaryAction?.disabled ||
                            props?.primaryAction?.loading ||
                            false
                        }
                        //Pasing null will load the loader
                        loading={props?.primaryAction?.loading ? "" : false}
                    >
                        {props?.primaryAction?.content}
                    </button>
                )}

                {props?.secondaryActions &&
                    props?.secondaryActions?.length > 0 && (
                        <button
                            onClick={props?.secondaryActions[0]?.onAction}
                            disabled={
                                props?.secondaryActions[0]?.loading || false
                            }
                            loading={
                                props?.secondaryActions[0]?.loading ? "" : false
                            }
                        >
                            {props?.secondaryActions[0]?.content}
                        </button>
                    )}
            </ui-title-bar>
        </AppBridgeModal>
    );
};

export default ModalComponent;
