import { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Checkbox,
    TextField,
    FormLayout,
    Modal,
    Loading,
    Form,
    Select,
    RadioButton,
    Stack,
    ChoiceList,
} from "@shopify/polaris";
// import { dispatchAlert, toggleModalDisplay } from "../../Actions/Locations";
import { dispatchAlert, toggleModalDisplay } from "../../../Actions/Locations";
import ModalWrapper from "../../../utils/ModalComponent";
import STATES from "../../../Constants/states";
import PageSkeleton from "../../../components/PageSkeleton";
import { nonNegaiveValue } from "../../../utils/helper";
import {
    addShippingRules,
    deleteShippingRules,
} from "../../../Actions/ShippingRulesAction";
import FilterComponent from "./FilterComponent";

const AddShippingRule = ({ shippingRuleState, setShippingRuleState }) => {
    const { modal, alertMessageType, shopOrigin } = useSelector(
        (state) => state.app
    );

    const [ruleTypes, setRuleTypes] = useState([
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
            label: "override Rates",
            value: "overriderates",
        },
    ]);
    const { boxSizeInfo, boxesType } = useSelector((state) => state.boxSizes);
    const dispatch = useDispatch();

    const handleShippingRuleStateChange = useCallback(
        (name, val) => {
            setShippingRuleState((prevState) => ({
                ...prevState,
                [name]: val,
            }));
        },
        [setShippingRuleState]
    );

    const populateBoxValues = useCallback(
        (value) => {
            const option = boxesType.find((type) => type.id === +value);

            if (option) {
                setShippingRuleState((prevState) => ({
                    ...prevState,
                    name: option.box_code === "MDB" ? "" : option.name,
                    length: option.length,
                    width: option.width,
                    height: option.height,
                    max_weight: option.max_weight,
                    box_weight: option.box_weight,
                }));
            } else {
                setShippingRuleState((prevState) => ({
                    ...STATES.boxSizesBoxes,
                    ...prevState,
                    fee: prevState.fee,
                    available: prevState.available,
                }));
            }
        },
        [boxesType, setShippingRuleState]
    );

    const validateFields = useCallback(
        (fields = [], type = "") => {
            for (let f of fields) {
                let str = "",
                    msg = "";

                if (type === "product_box" && f === "Weight") {
                    f = "Max weight";
                    str = f.toLowerCase().trim().replaceAll(" ", "_");
                    f = "Weight";
                } else str = f.toLowerCase().trim().replaceAll(" ", "_");

                if (
                    !shippingRuleState[str] ||
                    shippingRuleState[str] === null ||
                    shippingRuleState[str] === ""
                ) {
                    if (f !== "fee") {
                        if (f === "Name") f = "Nickname";
                        if (f === "Box weight") f = "Pallet weight";

                        msg = f + " is required.";
                        dispatch(dispatchAlert(true, msg, "error"));

                        setTimeout(() => {
                            dispatch(dispatchAlert(false, msg, "error"));
                        }, 2000);
                        return true;
                    }
                } else if (
                    shippingRuleState[str] &&
                    typeof +shippingRuleState[str] === "number" &&
                    shippingRuleState[str] <= 0
                ) {
                    msg = f + " must be greater than 0.";
                    dispatch(dispatchAlert(true, msg, "error"));

                    setTimeout(() => {
                        dispatch(dispatchAlert(false, msg, "error"));
                    }, 2000);
                    return true;
                }
            }

            if (
                parseFloat(shippingRuleState["max_height"]) <
                parseFloat(shippingRuleState["height"])
            ) {
                dispatch(
                    dispatchAlert(
                        true,
                        "Max height must be greater than pallet height.",
                        "error"
                    )
                );

                setTimeout(() => {
                    dispatch(
                        dispatchAlert(
                            false,
                            "Max height must be greater than pallet height.",
                            "error"
                        )
                    );
                }, 2000);
                return true;
            }

            if (
                parseFloat(shippingRuleState["max_weight"]) <
                parseFloat(shippingRuleState["box_weight"])
            ) {
                dispatch(
                    dispatchAlert(
                        true,
                        "Max weight must be greater than pallet weight.",
                        "error"
                    )
                );

                setTimeout(() => {
                    dispatch(
                        dispatchAlert(
                            false,
                            "Max weight must be greater than pallet weight.",
                            "error"
                        )
                    );
                }, 2000);
                return true;
            }

            return false;
        },
        [shippingRuleState, dispatch]
    );

    const addShippingRule = useCallback(
        (box_type) => {
            if (box_type === "common") {
                const fields = [
                    "Name",
                    "Length",
                    "Width",
                    "Height",
                    "Max height",
                    "Max weight",
                    "Box weight",
                    "fee",
                ];

                if (!validateFields(fields, box_type))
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
                                                val
                                            );
                                        }}
                                    />
                                </FormLayout.Group>

                                <FormLayout.Group>
                                    <TextField
                                        label="Filter Name"
                                        value={shippingRuleState.filter_name}
                                        onChange={(val) =>
                                            handleShippingRuleStateChange(
                                                "filter_name",
                                                val
                                            )
                                        }
                                        requiredIndicator
                                    />
                                </FormLayout.Group>

                                <FilterComponent
                                    handleShippingRuleStateChange={
                                        handleShippingRuleStateChange
                                    }
                                    shippingRuleState={shippingRuleState}
                                />

                                <FormLayout.Group>
                                    <Checkbox
                                        label="Available"
                                        checked={
                                            shippingRuleState.available || false
                                        }
                                        onChange={(val) =>
                                            handleShippingRuleStateChange(
                                                "available",
                                                val
                                            )
                                        }
                                    />
                                </FormLayout.Group>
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
                title="Delete Pallet"
                open={modal.open && modal.type === "SHIPPING_RULE_DELETE"}
                primaryAction={{
                    content: "Confirm",
                    onAction: () =>
                        dispatch(deleteShippingRules(boxSizeInfo, shopOrigin)),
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
