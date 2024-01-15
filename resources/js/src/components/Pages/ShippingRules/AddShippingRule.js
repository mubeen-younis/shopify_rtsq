import { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    TextField,
    FormLayout,
    Modal,
    Loading,
    Form,
    Select,
    ChoiceList,
} from "@shopify/polaris";
// import { dispatchAlert, toggleModalDisplay } from "../../Actions/Locations";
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
                    apply_to: val === "showcheapest" ? "ltl" : "shipment",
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

    const dispatchAnError = (message) => {
        dispatch(dispatchAlert(true, message, "error"));
    };

    const fieldNull = (field_name) => {
        return (
            shippingRuleState[field_name] == "" ||
            shippingRuleState[field_name] == null
        );
    };

    const addShippingRule = useCallback(
        (box_type) => {
            if (validateFields()) {
                dispatch(addShippingRules(shippingRuleState, shopOrigin));
            }
        },
        [shippingRuleState, dispatch, shopOrigin, validateFields]
    );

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
                                <FormLayout.Group>
                                    <TextField
                                        label="Rule Name"
                                        value={shippingRuleState.rule_name}
                                        maxLength={50}
                                        onChange={(val) =>
                                            handleShippingRuleStateChange(
                                                "rule_name",
                                                val
                                            )
                                        }
                                        requiredIndicator
                                    />
                                </FormLayout.Group>

                                <FormLayout.Group>
                                    <Select
                                        label="Type"
                                        options={ruleTypes}
                                        onChange={(val) => {
                                            handleShippingRuleStateChange(
                                                "rule_type",
                                                val
                                            );
                                        }}
                                        value={shippingRuleState.rule_type}
                                    />
                                </FormLayout.Group>

                                <ApplyToChoiceList
                                    handleShippingRuleStateChange={
                                        handleShippingRuleStateChange
                                    }
                                    shippingRuleState={shippingRuleState}
                                />

                                <SurchargeDiscount
                                    handleShippingRuleStateChange={
                                        handleShippingRuleStateChange
                                    }
                                    shippingRuleState={shippingRuleState}
                                />

                                <OverrideRates
                                    handleShippingRuleStateChange={
                                        handleShippingRuleStateChange
                                    }
                                    shippingRuleState={shippingRuleState}
                                />

                                <FilterComponent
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
