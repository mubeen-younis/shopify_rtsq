import {
    Layout,
    LegacyCard,
    FormLayout,
    Checkbox,
    TextField,
} from "@shopify/polaris";
import DESCRIPTIONS from "../Constants/descriptions";
import { negativeOrPositiveNumber } from "../utils/helper";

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
            <LegacyCard.Section>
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
                <br />
                <FormLayout>
                    <TextField
                        label="Limited access delivery fee"
                        type="text"
                        helpText="The limited access delivery fee may differ depending on the type of facility.
                         The app can't prompt for the type of facility. So, enter the amount you'd like to collect regardless of facility type."
                        placeholder="Limited access delivery fee"
                        value={state?.limited_access_delivery_fee}
                        onChange={(val) => {
                            if (negativeOrPositiveNumber(val)) {
                                handleChange(
                                    val,
                                    "limited_access_delivery_fee"
                                );
                            }
                        }}
                        disabled={
                            !state?.offer_limited_access_delivery &&
                            !state?.always_quote_limited_access_delivery
                        }
                    />
                </FormLayout>
            </LegacyCard.Section>
        </Layout.AnnotatedSection>
    );
};

export default LimitedAccess;
