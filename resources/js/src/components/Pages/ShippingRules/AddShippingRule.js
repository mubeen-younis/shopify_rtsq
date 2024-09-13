import { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FormLayout, Modal, Loading, Form } from "@shopify/polaris";
import { dispatchAlert, toggleModalDisplay } from "../../../Actions/Locations";
import ModalWrapper from "../../../utils/ModalComponent";
import PageSkeleton from "../../../components/PageSkeleton";
import {
    addShippingRules,
    deleteShippingRules,
} from "../../../Actions/ShippingRulesAction";
import FilterComponent from "./FilterComponent";
import SurchargeDiscount from "./SurchargeDiscount";
import OverrideRates from "./OverrideRates";
import ApplyToChoiceList from "./ChoiceList";
import Available from "./Available";
import RuleNameAndType from "./RuleNameAndType";
import LargeCartSettings from "./LargeCartSetting";
import InstalledProvidersMultiSelect from "./InstalledProvidersMultiSelect";

const AddShippingRule = ({ shippingRuleState, setShippingRuleState }) => {
    const { modal, alertMessageType, shopOrigin } = useSelector(
        (state) => state.app
    );

    const [ruleTypes] = useState([
        {
            label: "Hide Methods",
            value: "hidemethods",
        },
        {
            label: "Surcharge",
            value: "surcharge",
        },
        {
            label: "Discount",
            value: "discount",
        },
        {
            label: "Override Rates",
            value: "overriderates",
        },
        {
            label: "Show Cheapest Rates",
            value: "showcheapest",
        },
        {
            label: "Free Shipping",
            value: "freeshipping",
        },
        {
            label: "Large Cart Settings",
            value: "largecartsettings",
        },
    ]);

    const betweenFilters = [
        {
            index: "filter_by_weight_check",
            from: "filter_by_weight_from",
            to: "filter_by_weight_to",
            less_than_message:
                "Filter by weight from value should be greater than Filter by weight to value.",
            from_required: "Filter by weight from value is required.",
            to_required: "Filter by weight to value is required.",
        },
        {
            index: "filter_by_price_check",
            from: "filter_by_price_from",
            to: "filter_by_price_to",
            less_than_message:
                "Filter by price from value should be greater than Filter by price to value.",
            from_required: "Filter by price from value is required.",
            to_required: "Filter by price to value is required.",
        },
        {
            index: "filter_by_quantity_check",
            from: "filter_by_quantity_from",
            to: "filter_by_quantity_to",
            less_than_message:
                "Filter by quantity from value should be greater than Filter by quantity to value.",
            from_required: "Filter by quantity from value is required.",
            to_required: "Filter by quantity to value is required.",
        },
    ];

    const { shippingRuleInfo } = useSelector((state) => state.shippingRules);
    const dispatch = useDispatch();

    const handleShippingRuleStateChange = useCallback(
        (name, val) => {
            if (name === "rule_type") {
                setShippingRuleState((prevState) => ({
                    ...prevState,
                    apply_to:
                        val === "showcheapest"
                            ? "ltl"
                            : val == "freeshipping"
                            ? "product"
                            : "shipment",
                }));
            }

            setShippingRuleState((prevState) => ({
                ...prevState,
                [name]: val,
            }));
        },
        [setShippingRuleState]
    );

    const validateFields = useCallback(() => {
        if (fieldNull("rule_name")) {
            dispatchAnError("Rule name is required.");
            return false;
        }

        if (
            (shippingRuleState["rule_type"] == "surcharge" ||
                shippingRuleState["rule_type"] == "discount") &&
            fieldNull("discount_or_surcharge_amount")
        ) {
            dispatchAnError("Discount/Surcharge amount is required.");
            return false;
        }

        if (
            shippingRuleState["rule_type"] == "overriderates" &&
            fieldNull("flat_rate")
        ) {
            dispatchAnError("Flat rate amount is required.");
            return false;
        }

        if (
            shippingRuleState["rule_type"] == "largecartsettings" &&
            !validLargeCartSettingsField()
        ) {
            return false;
        }

        let error = false;
        betweenFilters.forEach((filter) => {
            if (shippingRuleState[filter.index]) {
                if (fieldNull(filter.from)) {
                    dispatchAnError(filter.from_required);
                    error = true;
                } else if (fieldNull(filter.to)) {
                    dispatchAnError(filter.to_required);
                    error = true;
                } else if (
                    parseFloat(shippingRuleState[filter.from]) >
                    parseFloat(shippingRuleState[filter.to])
                ) {
                    dispatchAnError(filter.less_than_message);
                    error = true;
                }
            }
        });
        if (error) {
            return false;
        }

        if (
            shippingRuleState["filter_by_vendor_check"] &&
            fieldNull("filter_by_vendor_value")
        ) {
            dispatchAnError("Filter by vendor value is required.");
            return false;
        }

        if (
            shippingRuleState["filter_by_product_tag_check"] &&
            fieldNull("filter_by_product_tag_value")
        ) {
            dispatchAnError("Filter by product tag value is required.");
            return false;
        }

        return true;
    }, [shippingRuleState, dispatch]);

    const validLargeCartSettingsField = () => {
        if (fieldNull("max_items")) {
            dispatchAnError("Max items cannot be empty.");
            return false;
        }

        if (fieldNull("max_weight_per_package")) {
            dispatchAnError("Max weight per package cannot be empty.");
            return false;
        }

        if (shippingRuleState["max_items"] == 0) {
            dispatchAnError("Max items cannot be 0.");
            return false;
        }

        if (
            shippingRuleState["max_weight_per_package"] <= 0 ||
            shippingRuleState["max_weight_per_package"] > 150
        ) {
            dispatchAnError(
                "Max weight per package must be greater than 0 and no more than 150."
            );
            return false;
        }

        return true;
    };

    const dispatchAnError = (message) => {
        dispatch(dispatchAlert(true, message, "error"));
    };

    const fieldNull = (field_name) => {
        return (
            shippingRuleState[field_name] == "" ||
            shippingRuleState[field_name] == null
        );
    };

    const addShippingRule = useCallback(() => {
        if (validateFields()) {
            dispatch(addShippingRules(shippingRuleState, shopOrigin));
        }
    }, [shippingRuleState, dispatch, shopOrigin, validateFields]);

    return (
        <>
            <ModalWrapper
                title="Shipping Rule"
                type="SHIPPING_RULE_MODAL"
                open={modal.open && modal.type === "SHIPPING_RULE_MODAL"}
                primaryAction={{
                    content: "Save",
                    onAction: () => addShippingRule("common"),
                    loading:
                        modal.open &&
                        modal.type === "SHIPPING_RULE_MODAL" &&
                        alertMessageType === "loading",
                    disabled: !shippingRuleState,
                    id: "shipping_rule_save",
                }}
                secondaryActions={[
                    {
                        content: "Cancel",
                        onAction: () => dispatch(toggleModalDisplay(false, "")),
                    },
                ]}
                large="large"
            >
                <Modal.Section>
                    {shippingRuleState &&
                    modal.type === "SHIPPING_RULE_MODAL" ? (
                        <Form>
                            <FormLayout>
                                <RuleNameAndType
                                    handleShippingRuleStateChange={
                                        handleShippingRuleStateChange
                                    }
                                    shippingRuleState={shippingRuleState}
                                    ruleTypes={ruleTypes}
                                />

                                {shippingRuleState.rule_type ==
                                    "hidemethods" && (
                                    <InstalledProvidersMultiSelect
                                        handleShippingRuleStateChange={
                                            handleShippingRuleStateChange
                                        }
                                        shippingRuleState={shippingRuleState}
                                    />
                                )}

                                {shippingRuleState.rule_type !=
                                    "largecartsettings" && (
                                    <ApplyToChoiceList
                                        handleShippingRuleStateChange={
                                            handleShippingRuleStateChange
                                        }
                                        shippingRuleState={shippingRuleState}
                                    />
                                )}
                                {shippingRuleState?.rule_type == "discount" ||
                                    (shippingRuleState?.rule_type ==
                                        "surcharge" && (
                                        <SurchargeDiscount
                                            handleShippingRuleStateChange={
                                                handleShippingRuleStateChange
                                            }
                                            shippingRuleState={
                                                shippingRuleState
                                            }
                                        />
                                    ))}

                                <OverrideRates
                                    handleShippingRuleStateChange={
                                        handleShippingRuleStateChange
                                    }
                                    shippingRuleState={shippingRuleState}
                                />

                                {shippingRuleState.rule_type ==
                                    "largecartsettings" && (
                                    <LargeCartSettings
                                        handleShippingRuleStateChange={
                                            handleShippingRuleStateChange
                                        }
                                        shippingRuleState={shippingRuleState}
                                    />
                                )}

                                <FilterComponent
                                    handleShippingRuleStateChange={
                                        handleShippingRuleStateChange
                                    }
                                    shippingRuleState={shippingRuleState}
                                />

                                <Available
                                    handleShippingRuleStateChange={
                                        handleShippingRuleStateChange
                                    }
                                    shippingRuleState={shippingRuleState}
                                />
                            </FormLayout>
                        </Form>
                    ) : (
                        <PageSkeleton small={true}>
                            <Loading />
                        </PageSkeleton>
                    )}
                </Modal.Section>
            </ModalWrapper>

            {/* Delete Confirmation Modal */}
            <ModalWrapper
                title="Delete Shipping Rule"
                open={modal.open && modal.type === "SHIPPING_RULE_DELETE"}
                primaryAction={{
                    content: "Confirm",
                    onAction: () =>
                        dispatch(
                            deleteShippingRules(shippingRuleInfo, shopOrigin)
                        ),
                    loading:
                        alertMessageType === "loading" &&
                        modal.open &&
                        modal.type === "SHIPPING_RULE_DELETE",
                }}
                secondaryActions={[
                    {
                        content: "Cancel",
                        onAction: () => dispatch(toggleModalDisplay(false, "")),
                    },
                ]}
                type="SHIPPING_RULE_DELETE"
            >
                <Modal.Section>
                    <h3>Are you sure you want to delete the Shipping Rule?</h3>
                </Modal.Section>
            </ModalWrapper>
        </>
    );
};

export default AddShippingRule;
