import { memo, Fragment } from "react";
import LiftGate from "../../LiftGate";
import DeliveryEstimateOptions from "../../DeliveryEstimateOptions";
import CutOffTime from "../../CutOffTime";

function Settings(props) {
    return (
        <Fragment>
            <DeliveryEstimateOptions {...props} />
            <CutOffTime {...props} />
            <LiftGate {...props} />
        </Fragment>
    );
}
export default memo(Settings);
