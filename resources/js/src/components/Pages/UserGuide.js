import { LegacyCard, Page } from "@shopify/polaris";

const UserGuide = () => {
    return (
        <Page title="User Guide">
            <LegacyCard>
                <LegacyCard.Section>
                    <p>
                        The User Guide for this application is maintained on the
                        publisher's website. To view it click{" "}
                        <a
                            target={"_blank"}
                            rel="noreferrer"
                            href="https://eniture.com/shopify-real-time-shipping-quotes-2/"
                        >
                            here
                        </a>{" "}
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
