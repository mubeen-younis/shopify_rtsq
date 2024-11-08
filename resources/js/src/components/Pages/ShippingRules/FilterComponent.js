import { Checkbox, FormLayout, RadioButton, TextField } from "@shopify/polaris";
import React from "react";
import { nonDecimalValue, nonNegaiveValue } from "../../../utils/helper";

function FilterComponent({
    shippingRuleState,
    handleShippingRuleStateChange,
    validationErrors,
}) {
    return shippingRuleState.rule_type != "showcheapest" &&
        shippingRuleState.rule_type != "largecartsettings" ? (
        <FormLayout>
            <FormLayout.Group>
                <TextField
                    label="Filter Name"
                    value={shippingRuleState.filter_name}
                    maxLength={50}
                    onChange={(val) =>
                        handleShippingRuleStateChange("filter_name", val)
                    }
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <Checkbox
                    label="Filter by weight"
                    checked={shippingRuleState.filter_by_weight_check || false}
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "filter_by_weight_check",
                            val
                        )
                    }
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <TextField
                    label="From"
                    value={shippingRuleState.filter_by_weight_from}
                    maxLength={6}
                    disabled={!shippingRuleState.filter_by_weight_check}
                    onChange={(val) => {
                        if (!isNaN(val)) {
                            handleShippingRuleStateChange(
                                "filter_by_weight_from",
                                val
                            );
                        }
                    }}
                    error={
                        validationErrors?.filter_by_weight_from
                            ? validationErrors?.filter_by_weight_from
                            : false
                    }
                />
                <TextField
                    label="To"
                    value={shippingRuleState.filter_by_weight_to}
                    maxLength={6}
                    disabled={!shippingRuleState.filter_by_weight_check}
                    onChange={(val) => {
                        if (!isNaN(val)) {
                            handleShippingRuleStateChange(
                                "filter_by_weight_to",
                                val
                            );
                        }
                    }}
                    error={
                        validationErrors?.filter_by_weight_to
                            ? validationErrors?.filter_by_weight_to
                            : false
                    }
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <Checkbox
                    label="Filter by price"
                    checked={shippingRuleState.filter_by_price_check || false}
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "filter_by_price_check",
                            val
                        )
                    }
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <TextField
                    label="From"
                    value={shippingRuleState.filter_by_price_from}
                    maxLength={6}
                    disabled={!shippingRuleState.filter_by_price_check}
                    onChange={(val) => {
                        if (!isNaN(val)) {
                            handleShippingRuleStateChange(
                                "filter_by_price_from",
                                val
                            );
                        }
                    }}
                    error={
                        validationErrors?.filter_by_price_from
                            ? validationErrors?.filter_by_price_from
                            : false
                    }
                />
                <TextField
                    label="To"
                    value={shippingRuleState.filter_by_price_to}
                    maxLength={6}
                    disabled={!shippingRuleState.filter_by_price_check}
                    onChange={(val) => {
                        if (!isNaN(val)) {
                            handleShippingRuleStateChange(
                                "filter_by_price_to",
                                val
                            );
                        }
                    }}
                    error={
                        validationErrors?.filter_by_price_to
                            ? validationErrors?.filter_by_price_to
                            : false
                    }
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <Checkbox
                    label="Filter by quantity"
                    checked={
                        shippingRuleState.filter_by_quantity_check || false
                    }
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "filter_by_quantity_check",
                            val
                        )
                    }
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <TextField
                    label="From"
                    value={shippingRuleState?.filter_by_quantity_from}
                    maxLength={8}
                    type="text"
                    disabled={!shippingRuleState?.filter_by_quantity_check}
                    onChange={(val) => {
                        if (nonNegaiveValue(val)) {
                            handleShippingRuleStateChange(
                                "filter_by_quantity_from",
                                nonDecimalValue(val)
                            );
                        }
                    }}
                    error={
                        validationErrors?.filter_by_quantity_from
                            ? validationErrors?.filter_by_quantity_from
                            : false
                    }
                />
                <TextField
                    label="To"
                    value={shippingRuleState?.filter_by_quantity_to}
                    maxLength={8}
                    type="text"
                    disabled={!shippingRuleState?.filter_by_quantity_check}
                    onChange={(val) => {
                        if (nonNegaiveValue(val)) {
                            handleShippingRuleStateChange(
                                "filter_by_quantity_to",
                                nonDecimalValue(val)
                            );
                        }
                    }}
                    error={
                        validationErrors?.filter_by_quantity_to
                            ? validationErrors?.filter_by_quantity_to
                            : false
                    }
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <Checkbox
                    label="Filter by vendor"
                    checked={shippingRuleState.filter_by_vendor_check || false}
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "filter_by_vendor_check",
                            val
                        )
                    }
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <TextField
                    value={shippingRuleState.filter_by_vendor_value}
                    disabled={!shippingRuleState.filter_by_vendor_check}
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "filter_by_vendor_value",
                            val
                        )
                    }
                    error={
                        validationErrors?.filter_by_vendor_value
                            ? validationErrors?.filter_by_vendor_value
                            : false
                    }
                    requiredIndicator
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <Checkbox
                    label="Filter by product tag"
                    checked={
                        shippingRuleState.filter_by_product_tag_check || false
                    }
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "filter_by_product_tag_check",
                            val
                        )
                    }
                    error={
                        validationErrors?.filter_by_product_tag_check
                            ? validationErrors?.filter_by_product_tag_check
                            : false
                    }
                    requiredIndicator
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <TextField
                    value={shippingRuleState.filter_by_product_tag_value}
                    disabled={!shippingRuleState.filter_by_product_tag_check}
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "filter_by_product_tag_value",
                            val
                        )
                    }
                    error={
                        validationErrors?.filter_by_product_tag_value
                            ? validationErrors?.filter_by_product_tag_value
                            : false
                    }
                    requiredIndicator
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <RadioButton
                    label="Apply rule if any of the filters are met"
                    name="match_with_logical_operator"
                    id={1}
                    checked={
                        shippingRuleState?.match_with_logical_operator == 1
                    }
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "match_with_logical_operator",
                            1
                        )
                    }
                />
            </FormLayout.Group>

            <FormLayout.Group>
                <RadioButton
                    label="Apply rule only if all the filters are met"
                    name="match_with_logical_operator"
                    id={2}
                    checked={
                        shippingRuleState?.match_with_logical_operator == 2
                    }
                    onChange={(val) =>
                        handleShippingRuleStateChange(
                            "match_with_logical_operator",
                            2
                        )
                    }
                />
            </FormLayout.Group>
        </FormLayout>
    ) : (
        ""
    );
}

export default FilterComponent;
