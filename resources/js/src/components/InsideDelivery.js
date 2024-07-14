import { Layout, LegacyCard, FormLayout, Checkbox } from "@shopify/polaris";

const InsideDelivery = ({ handleChange, state }) => {
    return (
        <Layout.AnnotatedSection
            title="Inside delivery settings"
            description={
                <>
                    <p>
                        <b>Offer inside delivey as an option</b> - When checked,
                        an additional option will be presented to the shopper
                        that will include the inside delivery fee. The shopper
                        will be able to choose between options that exclude or
                        include inside delivery.
                    </p>
                </>
            }
        >
            <LegacyCard.Section>
                <FormLayout>
                    <Checkbox
                        label="Offer inside delivery as an option"
                        checked={state.inside_delivery_as_option}
                        onChange={(checked) => {
                            handleChange(checked, "inside_delivery_as_option");
                        }}
                    />
                </FormLayout>
            </LegacyCard.Section>
        </Layout.AnnotatedSection>
    );
};

export default InsideDelivery;
