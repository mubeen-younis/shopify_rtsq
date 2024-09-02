// Packages
import { Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Frame, Loading } from "@shopify/polaris";
import qs from "query-string";

// Action Listeners
import { getInstalledProviders, getProviders } from "./Actions/Providers";
import { getRADSettings } from "./Actions/RAD";
import {
    checkAppStatus,
    getCSVDownloadStatus,
    getCarrierServiceStatus,
    getPlans,
    setSyncProductsStatus,
} from "./Actions/Actions";

// Components
import AppRoutes from "./components/AppRoutes";
import Sidebar from "./components/Sidebar";
import Alert from "./components/Toast";

import { dispatchAlert } from "./Actions/Locations";
import CarrierServiceAlert from "./components/CarrierServiceAlert";
import CSVDownloadBanner from "./components/CSVDownloadBanner";
import { appBridgeRedirect } from "./utils/appBridge";
import { useHistory } from "react-router-dom/cjs/react-router-dom";

function App() {
    const {
        installedProviders,
        providers,
        host,
        shopOrigin,
        plans,
        appStatus,
        isCarrierServiceRegistered,
        CSVDownloadLinkStatus,
        activePlan,
    } = useSelector((state) => state.app);
    const dispatch = useDispatch();

    const shopifyParams = qs.parse(window.location.search);
    const history = useHistory();

    // Redirect to / if there's no active plan and trying to access any route other than /
    useEffect(() => {
        if (
            !activePlan &&
            window.location.pathname !== "/" &&
            appStatus.status
        ) {
            history.push("/");

            // appBridgeRedirect(
            //     { shop: shopOrigin, host },
            //     "App",
            //     "/",
            //     false,
            //     true
            // );
        }
    }, [appStatus.status, activePlan, host]);

    useEffect(() => {
        const params = qs.parse(window.location.search);

        // check app installation status
        if (Object.keys(params).length > 0) {
            dispatch(checkAppStatus(params));

            if (params["show_message"]) {
                dispatch(
                    dispatchAlert(
                        true,
                        "FreightDesk Online is connected successfully.",
                        "success"
                    )
                );
            }
        }
    }, [dispatch]);

    useEffect(() => {
        const params = qs.parse(window.location.search);

        // set host and shopOrigin in global state
        if (Object.keys(params).length > 0 && (!host || !shopOrigin)) {
            dispatch({
                type: "SET_STORE_CREDENTIALS",
                payload: params,
            });

            if (params["show_message"]) {
                dispatch(
                    dispatchAlert(
                        true,
                        "FreightDesk Online is connected successfully.",
                        "success"
                    )
                );
            }
        }

        if (appStatus.status && shopOrigin) {
            dispatch(getPlans(shopOrigin));
            dispatch(getInstalledProviders(shopOrigin));
            dispatch(getProviders(shopOrigin));
            // For checking is carrier service registered on installing app
            dispatch(getCarrierServiceStatus(shopOrigin));
            // For checking is CSV link Exist on app initalization
            dispatch(getCSVDownloadStatus(shopOrigin));
            dispatch(getRADSettings(shopOrigin));
            dispatch(setSyncProductsStatus(shopOrigin));
        }
    }, [appStatus.status, dispatch, host, shopOrigin]);

    // waits until app status is verified and we get plans & activePlans info
    if (!appStatus.status || !plans || !installedProviders || !providers) {
        return (
            <Fragment>
                <Frame>
                    <Loading />
                </Frame>
            </Fragment>
        );
    }

    return (
        <Fragment>
            <Frame>
                <Sidebar shopifyParams={shopifyParams} />
                <div className={"main_content"}>
                    <div className={"body-main"}>
                        {!isCarrierServiceRegistered.status && (
                            <CarrierServiceAlert />
                        )}
                        {CSVDownloadLinkStatus?.status && <CSVDownloadBanner />}
                        <AppRoutes />
                    </div>
                    <Alert content="Alert Message" />
                </div>
            </Frame>
        </Fragment>
    );
}

export default App;
