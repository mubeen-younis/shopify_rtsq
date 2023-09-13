import { Checkbox, FormLayout, TextField } from "@shopify/polaris";
import React from "react";

function SurchargeDiscount({
    shippingRuleState,
    handleShippingRuleStateChange,
}) {
    return shippingRuleState.rule_type == "discount" ||
        shippingRuleState.rule_type == "surcharge" ? (
        <FormLayout>
            <FormLayout.Group>
                <TextField
                    label="Discount/Surcharge Amount"
                    value={shippingRuleState.discount_or_surcharge_amount}
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "discount_or_surcharge_amount",
                            val
                        )
                    }
                    requiredIndicator
                />
            </FormLayout.Group>
        </FormLayout>
    ) : (
        ""
    );
}

export default SurchargeDiscount;
