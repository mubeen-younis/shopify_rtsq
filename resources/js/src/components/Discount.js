import {
    Layout,
    LegacyCard,
    FormLayout,
    RadioButton,
    TextField,
    Tooltip,
    Button,
} from "@shopify/polaris";
import SLUGS from "../Constants/constants";

const option1 = (
        <p>
            My account has negotiated LTL rates{" "}
            <Tooltip
                preferredPosition="mostSpace"
                content="Choose this option if you have negotiated LTL rates with FedEx."
            >
                <Button plain> [ ? ]</Button>
            </Tooltip>
        </p>
    ),
    option2 = (
        <p>
            My account receives an incentive discount{" "}
            <Tooltip
                preferredPosition="mostSpace"
                content="Choose this option if you don’t have negotiated LTL freight rates with FedEx and
		instead receive an incentive discount. To verify, sign into FedEx.com and retrieve an LTL freight quote. Under
		the rate estimates will be a note with the heading, “More information about your results? The note will
		confirm that your rates are not negotiated, and identify the incentive discount used to generate the rate
		estimates. Enter the incentive discount as an integer into the app settings. Otherwise the rates returned to
		the shopping cart will be list price. Sixty (60) percent is a common incentive discount."
            >
                <Button plain> [ ? ]</Button>
            </Tooltip>
        </p>
    );

const Discount = ({ quoteSettingsState, setQuoteSettingsState, slug }) => {
    return (
        slug === SLUGS.FEDEX_SLUG && (
            <Layout.AnnotatedSection title="Discounts">
                <LegacyCard.Section>
                    <FormLayout>
                        <RadioButton
                            label={option1}
                            checked={quoteSettingsState.account_discount === 1}
                            onChange={() =>
                                setQuoteSettingsState({
                                    ...quoteSettingsState,
                                    account_discount: 1,
                                })
                            }
                        />
                        <RadioButton
                            label={option2}
                            checked={quoteSettingsState.account_discount === 2}
                            onChange={() =>
                                setQuoteSettingsState({
                                    ...quoteSettingsState,
                                    account_discount: 2,
                                })
                            }
                        />

                        <TextField
                            label="Incentive discount percentage"
                            type="number"
                            min={1}
                            max={100}
                            value={
                                quoteSettingsState.incentive_discount_percentage
                            }
                            onChange={(val) =>
                                setQuoteSettingsState((prevState) => ({
                                    ...prevState,
                                    incentive_discount_percentage: val,
                                }))
                            }
                            disabled={quoteSettingsState.account_discount === 1}
                        />
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>
        )
    );
};

export default Discount;
