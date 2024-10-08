import { Checkbox, FormLayout, TextField } from "@shopify/polaris";
import React from "react";

function OverrideRates({
    shippingRuleState,
    handleShippingRuleStateChange,
    validationErrors,
}) {
    return shippingRuleState.rule_type == "overriderates" ? (
        <FormLayout>
            <FormLayout.Group>
                <TextField
                    label="Display as"
                    value={shippingRuleState.display_as}
                    onChange={(val) =>
                        handleShippingRuleStateChange("display_as", val)
                    }
                />
            </FormLayout.Group>
            <FormLayout.Group>
                <TextField
                    label="Description"
                    value={shippingRuleState.description}
                    onChange={(val) =>
                        handleShippingRuleStateChange("description", val)
                    }
                />
            </FormLayout.Group>
            <FormLayout.Group>
                <TextField
                    label="Flat rate"
                    value={shippingRuleState.flat_rate}
                    onChange={(val) => {
                        if (!isNaN(val)) {
                            handleShippingRuleStateChange("flat_rate", val);
                        }
                    }}
                    error={
                        validationErrors?.flat_rate
                            ? validationErrors?.flat_rate
                            : false
                    }
                    requiredIndicator
                />
            </FormLayout.Group>
            <FormLayout.Group>
                <Checkbox
                    label="Suppress other rates"
                    checked={shippingRuleState.suppress_rate || false}
                    onChange={(val) =>
                        handleShippingRuleStateChange("suppress_rate", val)
                    }
                />
            </FormLayout.Group>
        </FormLayout>
    ) : (
        ""
    );
}

export default OverrideRates;
