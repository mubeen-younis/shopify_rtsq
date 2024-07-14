import {
    LegacyCard,
    Checkbox,
    FormLayout,
    Layout,
    TextField,
} from "@shopify/polaris";
import React from "react";
import { nonNegaiveValue } from "../utils/helper";

const HazardousMaterial = ({ state, handleChange }) => {
    return (
        <Layout.AnnotatedSection title="Hazardous material settings">
            <LegacyCard.Section>
                <FormLayout>
                    <Checkbox
                        label="Only quote ground service for hazardous materials shipments"
                        checked={state.only_quote_ground_hazardous}
                        onChange={(checked) =>
                            handleChange(checked, "only_quote_ground_hazardous")
                        }
                    />

                    <TextField
                        label="Ground hazardous material fee"
                        type="text"
                        helpText="Enter an amount, e.g 20. or Leave blank to disable."
                        value={state.ground_hazardous_material_fee}
                        onChange={(val) => {
                            if (nonNegaiveValue(val))
                                handleChange(
                                    val,
                                    "ground_hazardous_material_fee"
                                );
                        }}
                    />
                    <TextField
                        label="Air hazardous material fee"
                        helpText="Enter an amount, e.g 20. or Leave blank to disable."
                        value={state.air_hazardous_material_fee}
                        onChange={(val) => {
                            if (nonNegaiveValue(val))
                                handleChange(val, "air_hazardous_material_fee");
                        }}
                    />
                </FormLayout>
            </LegacyCard.Section>
        </Layout.AnnotatedSection>
    );
};

export default HazardousMaterial;
