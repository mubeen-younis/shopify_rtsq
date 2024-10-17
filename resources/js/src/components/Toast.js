import { memo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { dispatchAlert } from "../Actions/Locations";
import { useAppBridge } from "@shopify/app-bridge-react";

function Toaster() {
    const { alertMessage, showAlertMessage, alertMessageType } = useSelector(
        (state) => state.app
    );
    const dispatch = useDispatch();
    const shopify = useAppBridge();

    useEffect(() => {
        if (showAlertMessage) {
            shopify.toast.show(alertMessage, {
                duration: 3000,
                onDismiss: () =>
                    dispatch(
                        dispatchAlert(false, "", null)
                        //dispatchAlert(false, alertMessage, alertMessageType)
                    ),
                isError: alertMessageType === "error",
            });
        }
    }, [showAlertMessage]);

    // return showAlertMessage ? (
    //     <div style={{ height: "250px" }}>
    //         <Toast
    //             content={alertMessage}
    //             error={alertMessageType === 'error'}
    //             onDismiss={() => dispatch(dispatchAlert(false, alertMessage, alertMessageType))}
    //             duration={3000}
    //         />
    //     </div>
    // ) : null;
}

export default memo(Toaster);
