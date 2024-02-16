import { useEffect, memo } from "react";
import { useDispatch } from "react-redux";
import { redirectApp } from "../../Actions/Actions";
import qs from "query-string";

const OAuth = () => {
    const dispatch = useDispatch();
    console.log("In dispatch");

    useEffect(() => {
        let params = qs.parse(window.location.search);

        dispatch(redirectApp(params));
    }, [dispatch]);

    return <div>{}</div>;
};

export default memo(OAuth);
