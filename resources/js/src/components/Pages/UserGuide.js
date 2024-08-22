import { LegacyCard, Page } from "@shopify/polaris";
import { appBridgeRedirect } from "../../utils/appBridge";
import { useSelector } from "react-redux";

const UserGuide = () => {
    const { shopOrigin, host } = useSelector((state) => state.app);
    return (
        <Page title="User Guide">
            <LegacyCard>
                <LegacyCard.Section>
                    <p>
                        The User Guide for this application is maintained on the
                        publisher's website. To view it click{" "}
                        <span
                            className="link-like"
                            //target={"_blank"}
                            rel="noreferrer"
                            //href="https://eniture.com/shopify-real-time-shipping-quotes-2/"
                            href="javascript:void(0)"
                            onClick={() =>
                                appBridgeRedirect(
                                    {
                                        shop: shopOrigin,
                                        host,
                                    },
                                    "REMOTE",
                                    "https://eniture.com/shopify-real-time-shipping-quotes-2/",
                                    true
                                )
                            }
                        >
                            here
                        </span>{" "}
                        or paste the following link into your browser.
                    </p>
                    <br />
                    https://eniture.com/shopify-real-time-shipping-quotes-2/
                </LegacyCard.Section>
            </LegacyCard>
        </Page>
    );
};

export default UserGuide;
