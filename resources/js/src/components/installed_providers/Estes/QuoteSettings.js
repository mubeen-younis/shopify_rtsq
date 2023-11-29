import { memo, Fragment } from "react";
import LiftGate from "./../../../components//LiftGate";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import HoldAtTerminal from "../../HoldAtTerminal";

function Settings(props) {
    return (
        <Fragment>
            <DeliveryEstimateOptions {...props} />
            <CutOffTime {...props} />
            <LiftGate {...props} />
            <HoldAtTerminal {...props} />
        </Fragment>
    );
}
export default memo(Settings);
