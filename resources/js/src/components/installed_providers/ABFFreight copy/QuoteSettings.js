import { memo, Fragment } from "react";
import LiftGate from "../../LiftGate";
import DeliveryEstimateOptions from "../../DeliveryEstimateOptions";
import CutOffTime from "../../CutOffTime";
import HoldAtTerminal from "../../HoldAtTerminal";
import Guaranteed from "./Guaranteed";

function Settings(props) {
    return (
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
    );
}
export default memo(Settings);
