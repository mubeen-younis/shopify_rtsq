import { useSelector, useDispatch } from "react-redux";
import { Modal } from "@shopify/polaris";
import { Modal as AppBridgeModal } from "@shopify/app-bridge-react";
import { toggleModalDisplay } from "../Actions/Locations";

const ModalComponent = (props) => {
    const { modal } = useSelector((state) => state.app);
    console.log("modallll", modal);
    console.log("propssss", props);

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
                        // className={
                        //     props?.primaryAction?.loading
                        //         ? "Polaris-Button--disabled Polaris-Button--loading"
                        //         : ""
                        // }

                        onClick={props?.primaryAction.onAction}
                        disabled={props?.primaryAction?.loading || false}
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
                        >
                            {props?.secondaryActions[0]?.content}
                        </button>
                    )}
            </ui-title-bar>
        </AppBridgeModal>
    );
};

export default ModalComponent;
