import { LegacyCard, Checkbox, FormLayout, Layout } from "@shopify/polaris";
import React from "react";

const Guaranteed = ({ state, handleChange }) => {
    return (
        <Layout.AnnotatedSection title="Show guaranteed options">
            <LegacyCard.Section>
                <FormLayout>
                    <Checkbox
                        label="Show guaranteed options"
                        checked={state?.show_guaranteed_abf}
                        onChange={(val) => {
                            handleChange(val, "show_guaranteed_abf");
                        }}
                    />
                </FormLayout>
            </LegacyCard.Section>
        </Layout.AnnotatedSection>
    );
};

export default Guaranteed;
