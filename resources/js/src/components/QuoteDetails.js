import { Layout, LegacyCard, FormLayout, RadioButton } from "@shopify/polaris";

const QuoteDetails = ({ quoteSettingsState, setQuoteSettingsState }) => {
    return (
        <>
            <Layout.AnnotatedSection title="Quote details">
                <LegacyCard.Section>
                    <FormLayout>
                        <RadioButton
                            label="Write the quote details to the additional details widget"
                            checked={quoteSettingsState.quote_details === 1}
                            onChange={() => {
                                setQuoteSettingsState({
                                    ...quoteSettingsState,
                                    quote_details: 1,
                                });
                            }}
                        />
                        <RadioButton
                            label="Write the quote details to the More Actions > Shipping Quote Details page"
                            checked={quoteSettingsState.quote_details === 2}
                            onChange={() => {
                                setQuoteSettingsState({
                                    ...quoteSettingsState,
                                    quote_details: 2,
                                });
                            }}
                        />
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>
        </>
    );
};

export default QuoteDetails;
