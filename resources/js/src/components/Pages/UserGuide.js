import { Card, Page } from "@shopify/polaris";
import { appBridgeRedirect } from "../../utils/appBridge";
import { useSelector } from "react-redux";
import ReviewComponent from "../ReviewComponent";

const UserGuide = () => {
    const { shopOrigin, host } = useSelector((state) => state.app);
    return (
        <Page title="User Guide" primaryAction={<ReviewComponent />}>
            <Card>
                <p>
                    The User Guide for this application is maintained on the
                    publisher's website. To view it click{" "}
                    <span
                        className="link-like"
                        rel="noreferrer"
                        href="javascript:void(0)"
                        onClick={() =>
                            appBridgeRedirect(
                                {
                                    shop: shopOrigin,
                                    host,
                                },
                                "REMOTE",
                                "https://eniture.com/shopify-real-time-shipping-quotes-b4s/",
                                true
                            )
                        }
                    >
                        here
                    </span>{" "}
                    or paste the following link into your browser.
                </p>
                <br />
                https://eniture.com/shopify-real-time-shipping-quotes-b4s/
            </Card>
        </Page>
    );
};

export default UserGuide;
