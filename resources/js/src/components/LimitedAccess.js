import { Layout, Card, FormLayout, Checkbox } from "@shopify/polaris";
import DESCRIPTIONS from "../Constants/descriptions";

const LimitedAccess = ({ handleChange, state }) => {
    return (
        <Layout.AnnotatedSection
            title="Limited access settings"
            description={
                <>
                    <p>
                        <b>Always quote limited access delivery</b> -{" "}
                        {DESCRIPTIONS.quote_limited_access}
                    </p>
                    <p>
                        <b>Offer limited access delivery as an option</b> -{" "}
                        {DESCRIPTIONS.offer_limited_access}
                    </p>
                </>
            }
        >
            <Card.Section>
                <FormLayout>
                    <Checkbox
                        label="Always quote limited access delivery"
                        checked={state?.always_quote_limited_access_delivery}
                        onChange={(e) => {
                            handleChange(
                                e,
                                "always_quote_limited_access_delivery"
                            );
                            handleChange(
                                false,
                                "offer_limited_access_delivery"
                            );
                        }}
                    />
                </FormLayout>

                <FormLayout>
                    <Checkbox
                        label="Offer limited access delivery as an option"
                        checked={state?.offer_limited_access_delivery}
                        onChange={(e) => {
                            handleChange(e, "offer_limited_access_delivery");
                            handleChange(
                                false,
                                "always_quote_limited_access_delivery"
                            );
                        }}
                    />
                </FormLayout>
            </Card.Section>
        </Layout.AnnotatedSection>
    );
};

export default LimitedAccess;
