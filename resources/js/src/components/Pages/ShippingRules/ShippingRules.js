import { useCallback, useEffect, useState } from "react";
import {
    Card,
    Checkbox,
    Stack,
    TextField,
    FormLayout,
    Button,
    TextStyle,
    DataTable,
    Loading,
    Page,
} from "@shopify/polaris";
import { dispatchAlert, toggleModalDisplay } from "../../../Actions/Locations";
import { useDispatch, useSelector } from "react-redux";
import STATES from "../../../Constants/states";
import { toggleShipping RuleAvailability } from "../../../Actions/Shipping RulesAction";
import PageSkeleton from "../../PageSkeleton";
import axios from "../../../index";
import { getShipping Rules, saveShipping RuleSettings } from "../../../Actions/Shipping RulesAction";
import AddShipping Rule from "./AddShipping Rule";
import AddShippingRule from "./AddShippingRule";

const rowTypes = [
    "text",
    "numeric",
    "numeric",
    "numeric",
    "numeric",
    "numeric",
    "numeric",
    "text",
    "text",
];

const headings = [
    "Nickname",
    "Length (in)",
    "Width (in)",
    "Max Height (in)",
    "Shipping Rule Height (in)",
    "Max Weight (LBS)",
    "Shipping Rule Weight (LBS)",
    "Available",
    "Action",
];

const ShippingRules = () => {
    const [state, setState] = useState(STATES.boxSizesSettings);
    const [boxState, setBoxState] = useState(STATES.shippingrules);
    const [loaderId, setLoaderId] = useState(null);
    const [capAmoReadOnly, setCapAmoReadOnly] = useState(false);

    const { modal, alertMessageType, shopOrigin, host } = useSelector(
        (state) => state.app
    );
    const { shippingrules, shippingrulesSettings } = useSelector(
        (state) => state.shippingrules
    );
    const dispatch = useDispatch();

    useEffect(() => {
        if (!shippingrules || !shippingrulesSettings) {
            dispatch(getShipping Rules(shopOrigin));
        }

        if (shippingrulesSettings) {
            setState((prevState) => ({
                ...prevState,
                ...shippingrulesSettings,
                capped_amount:
                    shippingrulesSettings.capped_amount === 0
                        ? "60"
                        : shippingrulesSettings.capped_amount,
            }));

            setCapAmoReadOnly(+shippingrulesSettings.capped_amount === 0);

            dispatch({
                type: "TOGGLE_BOX_SIZE_STATUS",
                payload: shippingrulesSettings?.status === 1 ? true : false,
            });
        }
    }, [shippingrules, shippingrulesSettings, dispatch, shopOrigin]);

    const handleStateChange = useCallback((name, val) => {
        setState((prevState) => ({
            ...prevState,
            [name]: val,
        }));
    }, []);

    const validateCappedAmount = useCallback(() => {
        if (!state.capped_amount || state.capped_amount === null) {
            dispatch(
                dispatchAlert(true, "Capped amount can not be null.", "error")
            );
            return false;
        }

        if (state.capped_amount.length) {
            if (
                state.capped_amount < shippingrulesSettings?.capped_amount ||
                state.capped_amount <= 0
            ) {
                dispatch(
                    dispatchAlert(
                        true,
                        `The amount entered cannot be less than $${shippingrulesSettings?.capped_amount}.`,
                        "error"
                    )
                );
                return false;
            }

            const format = /[`!@#$%^&*()_+\-=[\]{};':"\\|,<>/?~a-zA-Z]/;
            if (format.test(state.capped_amount.toString())) {
                dispatch(
                    dispatchAlert(true, "Invalid capped amount.", "error")
                );
                return false;
            }

            if (
                state.capped_amount.includes(".") &&
                state.capped_amount.split(".")[1].length > 2
            ) {
                dispatch(
                    dispatchAlert(
                        true,
                        "Only two decimal places are allowed.",
                        "error"
                    )
                );
                return false;
            }
        }

        return true;
    }, [shippingrulesSettings?.capped_amount, dispatch, state.capped_amount]);

    const boxSizeSubmit = useCallback(() => {
        if (validateCappedAmount()) {
            dispatch({
                type: "TOGGLE_BOX_SIZE_STATUS",
                payload: state.status === 1 ? true : false,
            });
            // dispatch(saveShipping RuleSettings(state, shopOrigin, host));
        }
    }, [dispatch, host, shopOrigin, state, validateCappedAmount]);

    const editBoxSize = useCallback(
        async (box_uuid) => {
            setBoxState(null);

            try {
                dispatch(dispatchAlert(false, null, "loading"));

                const { data } = await axios.get("get_box_detail", {
                    params: {
                        box_uuid,
                        store_url: shopOrigin,
                    },
                });

                if (!data.error) {
                    setBoxState({
                        ...STATES.shippingrules,
                        ...data.data.box_detail,
                    });
                }

                dispatch(
                    dispatchAlert(
                        data.error,
                        data.message,
                        data.error ? "error" : "success"
                    )
                );
            } catch (err) {
                console.error(err);
                dispatch(dispatchAlert(false, "", null));
                setBoxState(STATES.shippingrules);
            }
        },
        [dispatch, shopOrigin]
    );

    const listActions = useCallback(
        (type = "", box_uuid, product_id = null) => (
            <div className="action-inline">
                <Button
                    plain
                    onClick={() => {
                        dispatch({
                            type: "SET_BOX_SIZE_ID",
                            payload: { id: box_uuid, type, product_id },
                        });
                        editBoxSize(box_uuid);

                        dispatch(
                            toggleModalDisplay(true, "SHIPPING_RULE_MODAL")
                        );
                    }}
                >
                    Edit{" "}
                </Button>
                <span className="add-space-bw"> | </span>
                <Button
                    plain
                    destructive
                    onClick={() => {
                        dispatch(toggleModalDisplay(true, "PALLET_DELETE"));
                        dispatch({
                            type: "SET_BOX_SIZE_ID",
                            payload: { id: box_uuid, type },
                        });
                    }}
                >
                    Delete
                </Button>
            </div>
        ),
        [dispatch, editBoxSize]
    );

    const formatRowsData = useCallback(
        (type, product_id = null) => {
            if (type === "boxes") {
                return shippingrules.map(
                    ({
                        name,
                        uuid,
                        length,
                        width,
                        max_height,
                        height,
                        max_weight,
                        box_weight,
                        available,
                    }) => [
                        name,
                        length,
                        width,
                        max_height,
                        height,
                        max_weight,
                        box_weight,
                        <Button
                            plain
                            onClick={() => {
                                setLoaderId(uuid);
                                dispatch(
                                    toggleShipping RuleAvailability(
                                        uuid,
                                        available ? false : true,
                                        shopOrigin
                                    )
                                );
                            }}
                            loading={
                                !modal.open &&
                                alertMessageType === "loading" &&
                                loaderId === uuid
                            }
                        >
                            {available ? "Yes" : "No"}
                        </Button>,
                        listActions("shippingrules", uuid),
                    ]
                );
            } else {
                return type.map(
                    ({
                        quantity,
                        name,
                        uuid,
                        length,
                        width,
                        height,
                        max_weight,
                    }) => [
                        quantity,
                        name,
                        length,
                        width,
                        height,
                        max_weight,
                        listActions("productBoxes", uuid, product_id),
                    ]
                );
            }
        },
        [
            alertMessageType,
            shippingrules,
            dispatch,
            listActions,
            loaderId,
            modal.open,
            shopOrigin,
        ]
    );

    return shippingrulesSettings && shippingrules ? (
        <Page>
            <Card>
                <Card.Section>
                    <FormLayout>
                        <Stack distribution="trailing">
                            <Button
                                primary
                                onClick={() => {
                                    setBoxState(STATES.boxSizesBoxes);
                                    dispatch(
                                        toggleModalDisplay(
                                            true,
                                            "SHIPPING_RULE_MODAL"
                                        )
                                    );
                                }}
                            >
                                Add Shipping Rule
                            </Button>
                        </Stack>

                        <AddShippingRule
                            boxState={boxState}
                            setBoxState={setBoxState}
                        />

                        {shippingrules && shippingrules.length > 0 && (
                            <DataTable
                                columnContentTypes={rowTypes}
                                headings={headings}
                                rows={formatRowsData("boxes")}
                            />
                        )}
                    </FormLayout>
                </Card.Section>
            </Card>
        </Page>
    ) : (
        <PageSkeleton>
            <Loading />
        </PageSkeleton>
    );
};

export default ShippingRules;
