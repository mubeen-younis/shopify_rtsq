import { memo, Fragment } from "react";
import LiftGate from "./../../../components//LiftGate";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import HoldAtTerminal from "../../HoldAtTerminal";
import Guaranteed from "./Guaranteed";
import ModalComponent from "../../../utils/ModalComponent";
import { Modal } from "@shopify/polaris";

function Settings(props) {
    return (

        <ModalComponent
        title="Connect Provider"
        // primaryAction={{
        //     content: "Save Settings",
        //     onAction: () => {
        //         setLoaderId("uniship_save");
        //         handleSubmit(null);
        //     },
        //     loading:
        //         alertMessageType === "loading" &&
        //         loaderId === "uniship_save",
        //     disabled:
        //         alertMessageType === "loading" &&
        //         loaderId === "uniship_save",
        // }}
        // secondaryActions={[
        //     {
        //         content: "Test Connection",
        //         onAction: () => {
        //             setLoaderId("uniship_test");
        //             handleSubmit(1);
        //         },
        //         loading:
        //             alertMessageType === "loading" &&
        //             loaderId === "uniship_test",
        //         disabled:
        //             alertMessageType === "loading" &&
        //             loaderId === "uniship_test",
        //     },
        // ]}
        large={true}
        type="QUOTE_MODAL"
        onClose={() => dispatch(toggleModalDisplay(false, ""))}
    >
        <Modal.Section>


        <Fragment>
            <Guaranteed {...props} />
            <DeliveryEstimateOptions {...props} />
            <CutOffTime {...props} />
            <LiftGate {...props} />
            <HoldAtTerminal
                {...props}
                labelHelpText={`What the user sees during checkout, e.g. "LTL Freight". If left blank, "Freight" will display as the shipping method.`}
            />
        </Fragment>

        </Modal.Section>
        </ModalComponent>
    );
}
export default memo(Settings);
