import { Layout, LegacyCard, FormLayout, RadioButton } from "@shopify/polaris";

const ErrorManagement = ({ quoteSettingsState, setQuoteSettingsState }) => {
    return (
        <>
            <Layout.AnnotatedSection title="Error Management">
                <LegacyCard.Section>
                    <FormLayout>
                        <RadioButton
                            label="Quote shipping using known shipping parameters, even if other items are missing shipping parameters."
                            checked={
                                quoteSettingsState?.quote_shipping_unknown == 1
                            }
                            onChange={() => {
                                setQuoteSettingsState({
                                    ...quoteSettingsState,
                                    quote_shipping_unknown: "1",
                                });
                            }}
                        />
                        <RadioButton
                            label="Don't quote shipping if one or more items are missing the required shipping parameters."
                            checked={
                                quoteSettingsState?.quote_shipping_unknown == 2
                            }
                            onChange={() => {
                                setQuoteSettingsState({
                                    ...quoteSettingsState,
                                    quote_shipping_unknown: "2",
                                });
                            }}
                        />
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>
        </>
    );
};

export default ErrorManagement;
