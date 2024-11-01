import React from "react";
import { useCallback, useEffect, useState } from "react";
import {
    Card,
    Checkbox,
    InlineStack,
    TextField,
    FormLayout,
    BlockStack,
    Button,
    DataTable,
    Page,
    RadioButton,
    Text,
    SkeletonPage,
    Layout,
    SkeletonBodyText,
    SkeletonDisplayText,
} from "@shopify/polaris";
import "../Pages/pages.css";
import { dispatchAlert, toggleModalDisplay } from "./../../Actions/Locations";
import { useDispatch, useSelector } from "react-redux";
import AddBox from "./AddBox";
import STATES from "./../../Constants/states";
import {
    getBoxSizes,
    saveBoxSizesSettings,
    toggleBoxSizeAvailability,
} from "./../../Actions/BoxSizing";

import axios from "../../index";
import ReviewComponent from "../ReviewComponent";

const rowTypes = [
    "text",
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
    "Height (in)",
    "Max Weight (LBS)",
    "Box Weight (LBS)",
    "Available",
    "Action",
];

const BoxSizing = () => {
    const [state, setState] = useState(STATES.boxSizesSettings);
    const [validationErrors, setValidationErrors] = useState({});
    const [boxState, setBoxState] = useState(STATES.boxSizesBoxes);
    const [loaderId, setLoaderId] = useState(null);
    const [capAmoReadOnly, setCapAmoReadOnly] = useState(false);

    const { modal, alertMessageType, shopOrigin, host } = useSelector(
        (state) => state.app
    );
    const { boxSizeBoxes, boxSizeSettings, productBoxes } = useSelector(
        (state) => state.boxSizes
    );
    const dispatch = useDispatch();

    useEffect(() => {
        if (!boxSizeBoxes || !boxSizeSettings) {
            dispatch(getBoxSizes(shopOrigin));
        }

        if (boxSizeSettings) {
            setState((prevState) => ({
                ...prevState,
                ...boxSizeSettings,
                capped_amount:
                    boxSizeSettings.capped_amount === 0
                        ? "60"
                        : boxSizeSettings.capped_amount,
            }));

            setCapAmoReadOnly(+boxSizeSettings.capped_amount === 0);

            dispatch({
                type: "TOGGLE_BOX_SIZE_STATUS",
                payload: boxSizeSettings?.status === 1 ? true : false,
            });
        }
    }, [boxSizeBoxes, boxSizeSettings, dispatch, shopOrigin]);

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
                state.capped_amount < boxSizeSettings?.capped_amount ||
                state.capped_amount <= 0
            ) {
                dispatch(
                    dispatchAlert(
                        true,
                        `The amount entered cannot be less than $${boxSizeSettings?.capped_amount}.`,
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
    }, [boxSizeSettings?.capped_amount, dispatch, state.capped_amount]);

    const boxSizeSubmit = useCallback(() => {
        if (validateCappedAmount()) {
            dispatch({
                type: "TOGGLE_BOX_SIZE_STATUS",
                payload: state.status === 1 ? true : false,
            });
            dispatch(saveBoxSizesSettings(state, shopOrigin, host));
        }
    }, [dispatch, host, shopOrigin, state, validateCappedAmount]);

    const editBoxSize = useCallback(
        async (box_uuid) => {
            setBoxState(null);
            setValidationErrors({});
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
                        ...STATES.boxSizesBoxes,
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
                setBoxState(STATES.boxSizesBoxes);
            }
        },
        [dispatch, shopOrigin]
    );

    const listActions = useCallback(
        (type = "", box_uuid, product_id = null) => (
            <>
                <Button
                    variant="plain"
                    onClick={() => {
                        dispatch({
                            type: "SET_BOX_SIZE_ID",
                            payload: { id: box_uuid, type, product_id },
                        });
                        editBoxSize(box_uuid);

                        if (type === "productBoxes")
                            dispatch(
                                toggleModalDisplay(true, "PRODUCT_BOX_MODAL")
                            );
                        else dispatch(toggleModalDisplay(true, "BOX_MODAL"));
                    }}
                >
                    Edit
                </Button>
                <span> | </span>
                <Button
                    variant="plain"
                    tone="critical"
                    onClick={() => {
                        dispatch(toggleModalDisplay(true, "BOX_DELETE"));
                        dispatch({
                            type: "SET_BOX_SIZE_ID",
                            payload: { id: box_uuid, type },
                        });
                    }}
                >
                    Delete
                </Button>
            </>
        ),
        [dispatch, editBoxSize]
    );

    const formatRowsData = useCallback(
        (type, product_id = null) => {
            if (type === "boxes") {
                return boxSizeBoxes.map(
                    ({
                        name,
                        uuid,
                        length,
                        width,
                        height,
                        max_weight,
                        box_weight,
                        available,
                    }) => [
                        name,
                        length,
                        width,
                        height,
                        max_weight,
                        box_weight,
                        <Button
                            variant="plain"
                            onClick={() => {
                                setLoaderId(uuid);
                                dispatch(
                                    toggleBoxSizeAvailability(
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
                        listActions("boxSizeBoxes", uuid),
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
            boxSizeBoxes,
            dispatch,
            listActions,
            loaderId,
            modal.open,
            shopOrigin,
        ]
    );

    return boxSizeSettings && boxSizeBoxes ? (
        <Page title="Box Sizes" primaryAction={<ReviewComponent />}>
            <BlockStack gap={400}>
                <Card>
                    <FormLayout>
                        <Checkbox
                            label="Enable"
                            checked={state.status === 1 ? true : false}
                            onChange={(val) => {
                                handleStateChange("status", !val ? 0 : 1);
                            }}
                        />

                        <InlineStack gap={100}>
                            <InlineStack>Current usage:</InlineStack>
                            <InlineStack gap={200}>
                                $
                                {Number(
                                    boxSizeSettings?.capped_amount_balance_used
                                )?.toFixed(2)}{" "}
                                / $
                                {Number(
                                    boxSizeSettings?.capped_amount
                                )?.toFixed(2)}
                            </InlineStack>
                            <InlineStack>
                                (
                                {Number(
                                    boxSizeSettings?.percentage_of_usage
                                )?.toFixed(2)}
                                %)
                            </InlineStack>
                        </InlineStack>

                        {/* Start Here */}
                        <InlineStack gap={400}>
                            <BlockStack
                                align="start"
                                blockAlign="start"
                                gap={200}
                            >
                                <InlineStack>
                                    <Text fontWeight="medium">
                                        Capped amount:
                                    </Text>
                                </InlineStack>

                                <BlockStack gap={200} alignment="center">
                                    {/* <InlineStack>$</InlineStack> */}
                                    <InlineStack blockAlign="end">
                                        <TextField
                                            type="number"
                                            prefix="$"
                                            label=""
                                            value={
                                                (boxSizeSettings &&
                                                +boxSizeSettings.capped_amount ===
                                                    0
                                                    ? "60"
                                                    : state?.capped_amount?.toString()) ||
                                                ""
                                            }
                                            onChange={(val) => {
                                                if (val.length < 8)
                                                    handleStateChange(
                                                        "capped_amount",
                                                        val
                                                    );
                                            }}
                                            readOnly={capAmoReadOnly}
                                        />
                                    </InlineStack>
                                    <InlineStack>
                                        <Text
                                            as="span"
                                            color="subdued"
                                            tone="disabled"
                                        >
                                            Cost:{" "}
                                            {boxSizeSettings?.usage_charge_desc}
                                        </Text>
                                    </InlineStack>
                                </BlockStack>
                            </BlockStack>

                            <div className="">
                                <BlockStack
                                    blockAlign="start"
                                    align="start"
                                    gap={200}
                                >
                                    <InlineStack>
                                        <Text fontWeight="medium">
                                            {" "}
                                            Notification email address:{" "}
                                        </Text>
                                    </InlineStack>

                                    <InlineStack>
                                        <TextField
                                            type="email"
                                            label=""
                                            value={
                                                state.notification_email_address ||
                                                ""
                                            }
                                            onChange={(val) =>
                                                handleStateChange(
                                                    "notification_email_address",
                                                    val
                                                )
                                            }
                                        />
                                    </InlineStack>
                                    <InlineStack>
                                        <Text
                                            as="span"
                                            color="subdued"
                                            tone="disabled"
                                        >
                                            To notify when{" "}
                                            {
                                                boxSizeSettings?.notify_on_cap_amount_perc_usage
                                            }
                                            % of the capped amount has been
                                            used.
                                        </Text>
                                    </InlineStack>
                                </BlockStack>
                            </div>
                        </InlineStack>

                        {/* End Here */}

                        <div>
                            <InlineStack
                                distribution="leading"
                                alignment="baseline"
                            >
                                <InlineStack>Optimization mode</InlineStack>
                            </InlineStack>
                        </div>

                        <InlineStack
                            distribution="leading"
                            alignment="baseline"
                        >
                            <BlockStack>
                                <RadioButton
                                    label="Maximize space utilization"
                                    helpText="Prioritizes the choice of box(es) to minimize the amount of unused space."
                                    checked={
                                        state?.opt_mode === "bins_utilization"
                                    }
                                    id="bins_utilization"
                                    name="opt_mode"
                                    onChange={() =>
                                        handleStateChange(
                                            "opt_mode",
                                            "bins_utilization"
                                        )
                                    }
                                />
                                <RadioButton
                                    label="Minimize the number of packages"
                                    helpText="Use the fewest number of boxes for the packaging solution."
                                    id="bins_number"
                                    name="opt_mode"
                                    checked={state?.opt_mode === "bins_number"}
                                    onChange={() =>
                                        handleStateChange(
                                            "opt_mode",
                                            "bins_number"
                                        )
                                    }
                                />
                            </BlockStack>
                        </InlineStack>

                        <div>
                            <InlineStack
                                distribution="leading"
                                alignment="baseline"
                            >
                                <InlineStack>
                                    Packaging method when standard box sizes is
                                    disabled
                                </InlineStack>
                            </InlineStack>

                            <InlineStack
                                distribution="leading"
                                alignment="baseline"
                            >
                                <InlineStack>
                                    <RadioButton
                                        label="Quote each item as shipping as its own package"
                                        checked={
                                            state?.sbs_disabled_mode ===
                                            "ship_alone"
                                        }
                                        id="ship_alone"
                                        name="sbs_disabled_mode"
                                        onChange={() =>
                                            handleStateChange(
                                                "sbs_disabled_mode",
                                                "ship_alone"
                                            )
                                        }
                                    />
                                </InlineStack>
                            </InlineStack>
                            <InlineStack
                                distribution="leading"
                                alignment="baseline"
                            >
                                <InlineStack>
                                    <RadioButton
                                        label="Quote shipping as all items are in one package"
                                        id="ship_as_one"
                                        name="sbs_disabled_mode"
                                        checked={
                                            state?.sbs_disabled_mode ===
                                            "ship_as_one"
                                        }
                                        onChange={() =>
                                            handleStateChange(
                                                "sbs_disabled_mode",
                                                "ship_as_one"
                                            )
                                        }
                                    />
                                </InlineStack>
                            </InlineStack>

                            <InlineStack
                                distribution="leading"
                                alignment="baseline"
                            >
                                <InlineStack>
                                    <RadioButton
                                        label="Combine the weight of all items without dimensions and quote them as one package while quoting each item with dimensions as shipping as its own package"
                                        id="ship_combine_and_alone"
                                        name="sbs_disabled_mode"
                                        checked={
                                            state?.sbs_disabled_mode ===
                                            "ship_combine_and_alone"
                                        }
                                        onChange={() =>
                                            handleStateChange(
                                                "sbs_disabled_mode",
                                                "ship_combine_and_alone"
                                            )
                                        }
                                    />
                                </InlineStack>
                            </InlineStack>
                        </div>

                        <InlineStack distribution="trailing" align="end">
                            <Button
                                variant="primary"
                                // tone="success"
                                loading={
                                    !modal.open &&
                                    alertMessageType === "loading" &&
                                    loaderId === "save"
                                }
                                onClick={() => {
                                    setLoaderId("save");
                                    boxSizeSubmit();
                                }}
                            >
                                Save
                            </Button>
                        </InlineStack>
                    </FormLayout>
                </Card>

                <Card>
                    <FormLayout>
                        <InlineStack align="end">
                            <Button
                                variant="primary"
                                // tone="success"
                                onClick={() => {
                                    setValidationErrors({});
                                    setBoxState(STATES.boxSizesBoxes);
                                    dispatch(
                                        toggleModalDisplay(true, "BOX_MODAL")
                                    );
                                }}
                            >
                                Add box
                            </Button>
                        </InlineStack>

                        <DataTable
                            columnContentTypes={rowTypes}
                            headings={headings}
                            rows={formatRowsData("boxes")}
                            footerContent={
                                boxSizeBoxes && boxSizeBoxes.length > 0
                                    ? ""
                                    : "No box defined!"
                            }
                        />
                    </FormLayout>
                </Card>

                <AddBox
                    boxState={boxState}
                    setBoxState={setBoxState}
                    errors={validationErrors}
                    setErrors={setValidationErrors}
                />
                <div className="mb-5">
                    <Card>
                        <FormLayout>
                            <Text
                                variant="headingLg"
                                as="p"
                                fontWeight="semibold"
                            >
                                Items that ship as multiple packages
                            </Text>
                            <Text variant="bodySm" as="p">
                                In order for an item to appear below, it must
                                have the
                                <i>This item ships as multiple packages</i>{" "}
                                setting enabled on its Product {">"} More
                                Actions {">"} Real Time Shipping Quotes {">"}{" "}
                                Boxing properties
                            </Text>

                            {productBoxes.length === 0 ? (
                                <Text
                                    variant="headingMd"
                                    as="h6"
                                    alignment="center"
                                >
                                    No product marked as multi-package
                                </Text>
                            ) : (
                                productBoxes.map((pb) => (
                                    <React.Fragment key={pb.product_id}>
                                        <InlineStack alignment="center">
                                            <strong>Title: </strong>
                                            <p>{pb.name ?? ""}</p>
                                        </InlineStack>
                                        <InlineStack alignment="center">
                                            <strong>SKU: </strong>
                                            <p>{pb.sku ?? ""}</p>
                                        </InlineStack>
                                        <InlineStack distribution="trailing">
                                            <Button
                                                size="micro"
                                                variant="primary"
                                                onClick={() => {
                                                    setValidationErrors({});
                                                    setBoxState(
                                                        STATES.boxSizesBoxes
                                                    );
                                                    dispatch(
                                                        toggleModalDisplay(
                                                            true,
                                                            "PRODUCT_BOX_MODAL"
                                                        )
                                                    );
                                                    dispatch({
                                                        type: "SET_BOX_SIZE_ID",
                                                        payload: {
                                                            product_id:
                                                                pb.product_id,
                                                            type: "",
                                                        },
                                                    });
                                                }}
                                            >
                                                Add Box
                                            </Button>
                                        </InlineStack>

                                        {pb?.boxes?.length > 0 && (
                                            <DataTable
                                                columnContentTypes={[
                                                    "numeric",
                                                    ...rowTypes.slice(0, 4),
                                                    "numeric",
                                                    "text",
                                                ]}
                                                headings={[
                                                    "Quantity",
                                                    ...headings.slice(0, 4),
                                                    "Weight (LBS)",
                                                    "Action",
                                                ]}
                                                rows={formatRowsData(
                                                    pb.boxes,
                                                    pb.product_id
                                                )}
                                            />
                                        )}
                                        <br />
                                    </React.Fragment>
                                ))
                            )}
                        </FormLayout>
                    </Card>
                </div>
            </BlockStack>
        </Page>
    ) : (
        <SkeletonPage>
            <Layout>
                <Layout.Section>
                    <Card>
                        <BlockStack gap={300}>
                            <SkeletonBodyText lines={3} />

                            <BlockStack gap={300}>
                                <SkeletonDisplayText />

                                <SkeletonBodyText lines={10} />

                                <div className="ms-5">
                                    <SkeletonDisplayText />
                                </div>

                                <SkeletonBodyText lines={4} />
                            </BlockStack>
                        </BlockStack>
                    </Card>
                </Layout.Section>
            </Layout>
        </SkeletonPage>
    );
};

export default BoxSizing;
