import { ChoiceList, FormLayout } from "@shopify/polaris";
import React from "react";

function ApplyToChoiceList({
    shippingRuleState,
    handleShippingRuleStateChange,
}) {
    return shippingRuleState.rule_type != "showcheapest" ? (
        <FormLayout>
            <FormLayout.Group>
                <ChoiceList
                    title="Apply to:"
                    choices={[
                        {
                            label: "Cart",
                            value: "cart",
                        },
                        {
                            label: "Shipment",
                            value: "shipment",
                        },
                    ]}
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
