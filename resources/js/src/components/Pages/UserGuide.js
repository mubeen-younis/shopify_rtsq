import { Card, Page } from "@shopify/polaris";
import { appBridgeRedirect } from "../../utils/appBridge";
import { useSelector } from "react-redux";

const UserGuide = () => {
    const { shopOrigin, host } = useSelector((state) => state.app);
    const goToUserGuide = () => {
        const url = "https://eniture.com/shopify-real-time-shipping-quotes-2/";
        appBridgeRedirect({ shop: shopOrigin, host }, "REMOTE", url, true);
    };
    return (
        <Page title="User Guide">
            <Card>
                <Card.Section>
                    <p>
                        The User Guide for this application is maintained on the
                        publisher's website. To view it click{" "}
                        {/* <a
                            target={"_blank"}
                            rel="noreferrer"
                            href="https://eniture.com/shopify-real-time-shipping-quotes-2/"
                        >
                            here
                        </a>{" "} */}
                        <a
                            onClick={() => goToUserGuide()}
                            href="javascript:void(0)"
                        >
                            here
                        </a>{" "}
                        or paste the following link into your browser.
                    </p>
                    <br />
                    https://eniture.com/shopify-real-time-shipping-quotes-2/
                </Card.Section>
            </Card>
        </Page>
    );
};

export default UserGuide;
