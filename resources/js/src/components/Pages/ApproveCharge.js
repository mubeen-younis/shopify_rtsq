import { useEffect, memo } from "react";
import { completeCharge } from "../../Actions/Actions";
import qs from "query-string";

const ApproveCharge = () => {
    useEffect(() => {
        const params = qs.parse(window.location.search);
        completeCharge(params, window.btoa(params.shop + "/admin"));
    }, []);

    return <div></div>;
};

export default memo(ApproveCharge);
