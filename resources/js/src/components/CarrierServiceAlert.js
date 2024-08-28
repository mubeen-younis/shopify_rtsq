import { Banner, Page, ProgressBar } from "@shopify/polaris";
import { registerCarrierService } from "../Actions/Actions";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

function CarrierServiceAlert() {
    const { shopOrigin, isCarrierServiceRegistered } = useSelector(
        (state) => state.app
    );
    const dispatch = useDispatch();
    const registerService = () => {
        dispatch({
            type: "REGISTER_CARRIER_SERVICE",
            payload: { status: false, loader: true },
        });
        dispatch(registerCarrierService(shopOrigin));
    };

    useEffect(() => {}, [
        isCarrierServiceRegistered.status,
        isCarrierServiceRegistered.loader,
    ]);
    return (
        <Page>
            {isCarrierServiceRegistered.loader ? (
                <ProgressBar progress={70} size="small" tone="primary" />
            ) : (
                <Banner
                    title="The app is not connected to Shopify's Live Carrier Service"
                    tone="warning"
                    action={{
                        content: "Register Carrier Service",
                        onAction: () => {
                            registerService();
                        },
                    }}
                >
                    <p>
                        Click below to establish the connection and begin
                        retrieving rate estimates.
                    </p>
                </Banner>
            )}
        </Page>
    );
}

export default CarrierServiceAlert;
