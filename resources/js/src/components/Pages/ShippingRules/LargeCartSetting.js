import { ChoiceList, FormLayout, TextField } from "@shopify/polaris";
import React from "react";
import { nonDecimalValue, nonNegaiveValue } from "../../../utils/helper";

function LargeCartSettings({
    shippingRuleState,
    handleShippingRuleStateChange,
    validationErrors,
}) {
    return (
        <FormLayout>
            <FormLayout.Group>
                <TextField
                    label="Max items"
                    value={shippingRuleState?.max_items}
                    maxLength={6}
                    onChange={(val) => {
                        if (nonNegaiveValue(val)) {
                            handleShippingRuleStateChange(
                                "max_items",
                                nonDecimalValue(val)
                            );
                        }
                    }}
                    helpText="When the Cart contains more than this number of items, the packaging algorithm will be bypassed and rates will be calculated exclusively on the basis of weight."
                    error={
                        validationErrors?.max_items
                            ? validationErrors?.max_items
                            : false
                    }
                    requiredIndicator
                />
            </FormLayout.Group>
            <FormLayout.Group>
                <TextField
                    label="Max weight per package"
                    value={shippingRuleState?.max_weight_per_package}
                    maxLength={6}
                    onChange={(val) => {
                        if (!isNaN(val)) {
                            handleShippingRuleStateChange(
                                "max_weight_per_package",
                                val
                            );
                        }
                    }}
                    helpText="Specify the maximum weight allowed per package when the packaging algorithm is bypassed. The maximum permitted value is 150 LB."
                    error={
                        validationErrors?.max_weight_per_package
                            ? validationErrors?.max_weight_per_package
                            : false
                    }
                    requiredIndicator
                />
            </FormLayout.Group>
        </FormLayout>
    );
}

export default LargeCartSettings;
