import { ChoiceList, FormLayout } from "@shopify/polaris";
import React from "react";

function ApplyToChoiceList({
    shippingRuleState,
    handleShippingRuleStateChange,
}) {
    let choices = [
        {
            label: "Cart",
            value: "cart",
            disabled: shippingRuleState.rule_type == "freeshipping",
        },
        {
            label: "Shipment",
            value: "shipment",
            disabled: shippingRuleState.rule_type == "freeshipping",
        },
        {
            label: "Product",
            value: "product",
            disabled: shippingRuleState.rule_type != "freeshipping",
        },
    ];
    return shippingRuleState.rule_type != "showcheapest" ? (
        <FormLayout>
            <FormLayout.Group>
                <ChoiceList
                    title="Apply to:"
                    choices={choices}
                    selected={shippingRuleState.apply_to}
                    onChange={(val) => {
                        handleShippingRuleStateChange(
                            "apply_to",
                            val[0] ?? "shipment"
                        );
                    }}
                />
            </FormLayout.Group>
        </FormLayout>
    ) : (
        <FormLayout>
            <FormLayout.Group>
                <ChoiceList
                    title="Apply to:"
                    choices={[
                        {
                            label: "LTL providers",
                            value: "ltl",
                        },
                        {
                            label: "Parcel providers",
                            value: "parcel",
                        },
                        {
                            label: "LTL and parcel providers",
                            value: "shipmentTypeBoth",
                        },
                        {
                            label: "Cheapest LTL or Parcel rate",
                            value: "cheapestParcelOrLTL",
                        },
                    ]}
                    selected={shippingRuleState.apply_to}
                    onChange={(val) => {
                        handleShippingRuleStateChange(
                            "apply_to",
                            val[0] ?? "ltl"
                        );
                    }}
                />
            </FormLayout.Group>
        </FormLayout>
    );
}

export default ApplyToChoiceList;
