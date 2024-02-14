import { Checkbox, FormLayout } from "@shopify/polaris";
import React from "react";

function Available({ shippingRuleState, handleShippingRuleStateChange }) {
    return (
        <FormLayout>
            <FormLayout.Group>
                <Checkbox
                    label="Available"
                    checked={shippingRuleState.available || false}
                    onChange={(val) =>
                        handleShippingRuleStateChange("available", val)
                    }
                />
            </FormLayout.Group>
        </FormLayout>
    );
}

export default Available;
