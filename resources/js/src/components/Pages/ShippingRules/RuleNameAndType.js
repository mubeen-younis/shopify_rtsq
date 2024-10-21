import { FormLayout, Select, TextField } from "@shopify/polaris";
import React from "react";

function RuleNameAndType({
    shippingRuleState,
    handleShippingRuleStateChange,
    validationErrors,
    ruleTypes,
    setValidationErrors,
}) {
    console.log(shippingRuleState,'RULE TYPES')
    return (
        <FormLayout>
            <FormLayout.Group>
                <TextField
                    label="Rule name"
                    value={shippingRuleState.rule_name}
                    maxLength={50}
                    onChange={(val) =>
                        handleShippingRuleStateChange("rule_name", val)
                    }
                    error={
                        validationErrors?.rule_name
                            ? validationErrors?.rule_name
                            : false
                    }
                    requiredIndicator
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <Select
                    label="Type"
                    options={ruleTypes}
                    onChange={(val) => {
                        handleShippingRuleStateChange("rule_type", val);
                        setValidationErrors({});
                    }}
                    value={shippingRuleState.rule_type}
                />
            </FormLayout.Group>
        </FormLayout>
    );
}

export default RuleNameAndType;
