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
                    helpText="Amount excluding tax. Enter an amount, e.g 3.75, or a percentage, e.g, 5%."
                    maxLength={5}
                    value={shippingRuleState.discount_or_surcharge_amount}
                    onChange={(e) => {
                        let re = /^-?\d*\.?\d{0,6}$/;
                        var isValid = e.match(re) !== null;
                        if (isValid || e[e.length - 1] === "%")
                            handleShippingRuleStateChange(
                                "discount_or_surcharge_amount",
                                e
                            );
                    }}
                    requiredIndicator
                />
            </FormLayout.Group>
        </FormLayout>
    ) : (
        ""
    );
}

export default SurchargeDiscount;
