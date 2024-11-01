// Packages
import { Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button, Frame, InlineStack, Spinner } from "@shopify/polaris";
//import qs from "query-string";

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
import AppBridgeLoaderComponent from "./utils/AppBridgeLoaderComponent";
import { useLocation } from "react-router-dom";
import { appBridgeRedirect } from "./utils/appBridge";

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

        shopifyQueryParams,
    } = useSelector((state) => state.app);
    const dispatch = useDispatch();

    //Fixed issue of Reload frame not concatenating the required parameters
    const location = useLocation();

    useEffect(() => {
        if (shopifyQueryParams) {
            const queryString = new URLSearchParams(
                shopifyQueryParams
            ).toString();
            const updatedUrl = `${window.location.pathname}?${queryString}`;
            window.history.replaceState(null, "", updatedUrl);
        }
    }, [location, shopifyQueryParams]);

    useEffect(() => {
        const params = Object.fromEntries(
            new URLSearchParams(window.location.search)
        );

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
        const params = Object.fromEntries(
            new URLSearchParams(window.location.search)
        );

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
            // For checking if carrier service is registered on installing app
            dispatch(getCarrierServiceStatus(shopOrigin));
            // For checking if CSV link exists on app initialization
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
                    <AppBridgeLoaderComponent />
                    <div className="main-spinner mt5">
                        <Spinner size="large" />
                    </div>
                </Frame>
            </Fragment>
        );
    }

    return (
        <Fragment>
            <Frame>
                <Sidebar shopifyQueryParams={shopifyQueryParams} />
                <div className={"main_content"}>
                    <div className={"body-main"}>
                        {/* <div className="mt5" style={{ marginRight: "16px" }}>
                            <InlineStack gap={100} align="end">
                                <Button
                                    size="large"
                                    onClick={() =>
                                        appBridgeRedirect(
                                            {
                                                shop: shopOrigin,
                                                host,
                                            },
                                            "REMOTE",
                                            "https://apps.shopify.com/cdn-logistics#modal-show=ReviewListingModal",
                                            true
                                        )
                                    }
                                >
                                    Review
                                </Button>
                            </InlineStack>
                        </div> */}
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
