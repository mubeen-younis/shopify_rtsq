import { Button } from "@shopify/polaris";
import React from "react";
import { appBridgeRedirect } from "../utils/appBridge";
import { useSelector } from "react-redux";

function ReviewComponent() {
    const { shopOrigin, host } = useSelector((state) => state.app);
    return (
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
            Review this app
        </Button>
    );
}

export default ReviewComponent;
