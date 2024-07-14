import {
    LegacyCard,
    FormLayout,
    Layout,
    RadioButton,
    TextField,
} from "@shopify/polaris";
import React from "react";
import { nonDecimalValue, nonNegaiveValue } from "../utils/helper";

const GroundTransit = ({ state, handleChange }) => {
    return (
        <Layout.AnnotatedSection title="Ground transit time restrictions">
            <LegacyCard.Section>
                <FormLayout>
                    <TextField
                        label="Number of transit days"
                        type="text"
                        helpText="Enter the number of transit days to restrict ground service to. Leave blank
                            to disable this service."
                        value={state.number_of_transit_days}
                        onChange={(val) => {
                            if (nonNegaiveValue(val))
                                handleChange(
                                    nonDecimalValue(val),
                                    "number_of_transit_days"
                                );
                        }}
                    />

                    <RadioButton
                        label="Restrict by the carrier's in transit days metric"
                        checked={state.ground_transit_time_restriction === 1}
                        onChange={(checked) =>
                            handleChange(1, "ground_transit_time_restriction")
                        }
                    />
                    <RadioButton
                        label="Restrict by the calendar days in transit"
                        checked={state.ground_transit_time_restriction === 2}
                        onChange={(checked) =>
                            handleChange(2, "ground_transit_time_restriction")
                        }
                    />
                </FormLayout>
            </LegacyCard.Section>
        </Layout.AnnotatedSection>
    );
};

export default GroundTransit;
