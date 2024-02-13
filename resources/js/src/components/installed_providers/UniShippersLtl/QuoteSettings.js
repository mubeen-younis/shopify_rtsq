import { memo, Fragment } from "react";
import LiftGate from "./../../../components//LiftGate";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import InsideDelivery from "../../InsideDelivery";
import LimitedAccess from "../../LimitedAccess";

function Settings(props) {
    return (
        <Fragment>
            <DeliveryEstimateOptions {...props} />
            <CutOffTime {...props} />
            <LiftGate {...props} />
            <InsideDelivery {...props} />
            <LimitedAccess {...props} />
        </Fragment>
    );
}
export default memo(Settings);
