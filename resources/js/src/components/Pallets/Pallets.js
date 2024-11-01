import { useCallback, useEffect, useState } from "react";
import {
    BlockStack,
    Card,
    Checkbox,
    InlineStack,
    TextField,
    FormLayout,
    Button,
    DataTable,
    Page,
    Text,
    SkeletonPage,
    Layout,
    SkeletonBodyText,
    SkeletonDisplayText,
} from "@shopify/polaris";
import { dispatchAlert, toggleModalDisplay } from "../../Actions/Locations";
import { useDispatch, useSelector } from "react-redux";
import STATES from "../../Constants/states";
import { togglePalletAvailability } from "../../Actions/PalletsAction";
import axios from "../../index";
import { getPallets, savePalletSettings } from "../../Actions/PalletsAction";
import AddPallet from "./AddPallet";
import ReviewComponent from "../ReviewComponent";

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
    "Pallet Height (in)",
    "Max Weight (LBS)",
    "Pallet Weight (LBS)",
    "Available",
    "Action",
];

const Pallets = () => {
    const [state, setState] = useState(STATES.boxSizesSettings);
    const [validationErrors, setValidationErrors] = useState({});
    const [boxState, setBoxState] = useState(STATES.pallets);
    const [loaderId, setLoaderId] = useState(null);
    const [capAmoReadOnly, setCapAmoReadOnly] = useState(false);

    const { modal, alertMessageType, shopOrigin, host } = useSelector(
        (state) => state.app
    );
    const { pallets, palletSettings, productPallets } = useSelector(
        (state) => state.pallets
    );
    const dispatch = useDispatch();

    useEffect(() => {
        if (!pallets || !palletSettings) {
            dispatch(getPallets(shopOrigin));
        }

        if (palletSettings) {
            setState((prevState) => ({
                ...prevState,
                ...palletSettings,
                capped_amount:
                    palletSettings.capped_amount === 0
                        ? "60"
                        : palletSettings.capped_amount,
            }));

            setCapAmoReadOnly(+palletSettings.capped_amount === 0);

            dispatch({
                type: "TOGGLE_BOX_SIZE_STATUS",
                payload: palletSettings?.status === 1 ? true : false,
            });
        }
    }, [pallets, palletSettings, dispatch, shopOrigin]);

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
                state.capped_amount < palletSettings?.capped_amount ||
                state.capped_amount <= 0
            ) {
                dispatch(
                    dispatchAlert(
                        true,
                        `The amount entered cannot be less than $${palletSettings?.capped_amount}.`,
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
    }, [palletSettings?.capped_amount, dispatch, state.capped_amount]);

    const boxSizeSubmit = useCallback(() => {
        if (validateCappedAmount()) {
            dispatch({
                type: "TOGGLE_BOX_SIZE_STATUS",
                payload: state.status === 1 ? true : false,
            });
            dispatch(savePalletSettings(state, shopOrigin, host));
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
                    setBoxState({ ...STATES.pallets, ...data.data.box_detail });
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
                setBoxState(STATES.pallets);
            }
        },
        [dispatch, shopOrigin]
    );

    const listActions = useCallback(
        (type = "", box_uuid, product_id = null) => (
            <div className="action-inline">
                <Button
                    variant="plain"
                    onClick={() => {
                        dispatch({
                            type: "SET_PALLET_ID",
                            payload: { id: box_uuid, type, product_id },
                        });
                        editBoxSize(box_uuid);

                        if (type === "productPallets")
                            dispatch(
                                toggleModalDisplay(true, "PRODUCT_PALLET_MODAL")
                            );
                        else dispatch(toggleModalDisplay(true, "PALLET_MODAL"));
                    }}
                >
                    Edit{" "}
                </Button>
                <span className="add-space-bw"> | </span>
                <Button
                    variant="plain"
                    tone="critical"
                    onClick={() => {
                        dispatch(toggleModalDisplay(true, "PALLET_DELETE"));
                        dispatch({
                            type: "SET_PALLET_ID",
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
                return pallets.map(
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
                            variant="plain"
                            onClick={() => {
                                setLoaderId(uuid);
                                dispatch(
                                    togglePalletAvailability(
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
                        listActions("pallets", uuid),
                    ]
                );
            } else {
                return type.map(
                    ({
                        quantity,
                        name,
                        freight_class,
                        uuid,
                        length,
                        width,
                        height,
                        max_weight,
                    }) => [
                        quantity,
                        name,
                        freight_class || "No Freight Class",
                        length,
                        width,
                        height,
                        max_weight,
                        listActions("productPallets", uuid, product_id),
                    ]
                );
            }
        },
        [
            alertMessageType,
            pallets,
            dispatch,
            listActions,
            loaderId,
            modal.open,
            shopOrigin,
        ]
    );

    return palletSettings && pallets ? (
        <Page title="Pallets" primaryAction={<ReviewComponent />}>
            <BlockStack gap={500}>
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
                            <InlineStack>
                                $
                                {Number(
                                    palletSettings?.capped_amount_balance_used
                                )?.toFixed(2)}{" "}
                                USD / $
                                {Number(palletSettings?.capped_amount)?.toFixed(
                                    2
                                )}{" "}
                                USD
                            </InlineStack>
                            <InlineStack>
                                (
                                {Number(
                                    palletSettings?.percentage_of_usage
                                )?.toFixed(2)}
                                %)
                            </InlineStack>
                        </InlineStack>

                        <InlineStack gap={400}>
                            <BlockStack gap={100} blockAlign="center">
                                <InlineStack>
                                    <Text fontWeight="medium">
                                        Capped amount:
                                    </Text>
                                </InlineStack>
                                <InlineStack>
                                    <BlockStack alignment="center" gap={100}>
                                        {/* <InlineStack>$</InlineStack> */}
                                        <InlineStack>
                                            <TextField
                                                type="text"
                                                label=""
                                                prefix="$"
                                                value={
                                                    (palletSettings &&
                                                    +palletSettings.capped_amount ===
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
                                                tone="disabled"
                                                color="subdued"
                                            >
                                                Cost:{" "}
                                                {
                                                    palletSettings?.usage_charge_desc
                                                }
                                            </Text>
                                        </InlineStack>
                                    </BlockStack>
                                </InlineStack>
                            </BlockStack>
                            <BlockStack gap={100} blockAlign="center">
                                <InlineStack>
                                    <Text fontWeight="medium">
                                        Notification email address:
                                    </Text>
                                </InlineStack>
                                <BlockStack blockAlign="center" gap={100}>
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
                                            tone="disabled"
                                            color="subdued"
                                        >
                                            To notify when{" "}
                                            {
                                                palletSettings?.notify_on_cap_amount_perc_usage
                                            }
                                            % of the capped amount has been
                                            used.
                                        </Text>
                                    </InlineStack>
                                </BlockStack>
                            </BlockStack>
                            {/* </div> */}
                        </InlineStack>

                        <InlineStack align="end" blockAlign="center">
                            <Button
                                variant="primary"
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
                                onClick={() => {
                                    setValidationErrors({});
                                    setBoxState(STATES.pallets);
                                    dispatch(
                                        toggleModalDisplay(true, "PALLET_MODAL")
                                    );
                                }}
                            >
                                Add pallet
                            </Button>
                        </InlineStack>

                        <AddPallet
                            boxState={boxState}
                            setBoxState={setBoxState}
                            errors={validationErrors}
                            setErrors={setValidationErrors}
                        />

                        <DataTable
                            columnContentTypes={rowTypes}
                            headings={headings}
                            rows={formatRowsData("boxes")}
                            footerContent={
                                pallets && pallets.length > 0
                                    ? ""
                                    : "No pallet defined!"
                            }
                        />
                    </FormLayout>
                </Card>

                {/* Section for pallet packaging multi poducts */}
                <Card>
                    <FormLayout>
                        <Text variant="headingLg" as="p" fontWeight="semibold">
                            Items that ship as multiple handling units
                        </Text>
                        <Text variant="bodySm" as="p">
                            In order for an item to appear below, it must have
                            the{" "}
                            <i>This item ships as multiple handling units</i>{" "}
                            setting enabled on its Product {">"} More Actions{" "}
                            {">"} Real Time Shipping Quotes
                            {">"} Pallet properties
                        </Text>

                        {productPallets.length > 0 ? (
                            productPallets.map((pp) => (
                                <>
                                    <InlineStack alignment="center" gap="200">
                                        <strong>Title: </strong>
                                        <p> {pp.name ?? ""}</p>
                                    </InlineStack>
                                    <InlineStack alignment="center" gap="200">
                                        <strong>SKU: </strong>
                                        <p> {pp.sku ?? ""}</p>
                                    </InlineStack>
                                    <InlineStack distribution="trailing">
                                        <Button
                                            size="micro"
                                            primary
                                            onClick={() => {
                                                setValidationErrors({});
                                                setBoxState(STATES.pallets);
                                                dispatch(
                                                    toggleModalDisplay(
                                                        true,
                                                        "PRODUCT_PALLET_MODAL"
                                                    )
                                                );
                                                dispatch({
                                                    type: "SET_PALLET_ID",
                                                    payload: {
                                                        product_id:
                                                            pp.product_id,
                                                        type: "",
                                                    },
                                                });
                                            }}
                                        >
                                            Add a handling unit
                                        </Button>
                                    </InlineStack>

                                    {pp?.boxes?.length > 0 && (
                                        <DataTable
                                            columnContentTypes={[
                                                "numeric",
                                                "text",
                                                "text",
                                                "numeric",
                                                "numeric",
                                                "numeric",
                                                "numeric",
                                                "text",
                                            ]}
                                            headings={[
                                                "Quantity",
                                                "Nickname",
                                                "Freight class",
                                                "Length (in)",
                                                "Width (in)",
                                                "Height (in)",
                                                "Weight (LBS)",
                                                "Action",
                                            ]}
                                            rows={formatRowsData(
                                                pp.boxes,
                                                pp.product_id
                                            )}
                                        />
                                    )}
                                    <br />
                                </>
                            ))
                        ) : (
                            <Text
                                alignment="center"
                                variant="headingMd"
                                as="h6"
                                color="subdued"
                            >
                                No product marked as multi-package.
                            </Text>
                        )}
                    </FormLayout>
                </Card>
            </BlockStack>
        </Page>
    ) : (
        <>
            <SkeletonPage>
                <Layout>
                    <Layout.Section>
                        <BlockStack gap={400}>
                            <Card>
                                <BlockStack gap={300}>
                                    <SkeletonBodyText lines={3} />

                                    <BlockStack gap={300}>
                                        <SkeletonDisplayText />

                                        <SkeletonBodyText lines={3} />
                                    </BlockStack>
                                </BlockStack>
                            </Card>

                            <Card>
                                <BlockStack gap={300}>
                                    <SkeletonBodyText lines={8} />
                                </BlockStack>
                            </Card>
                        </BlockStack>
                    </Layout.Section>
                </Layout>
            </SkeletonPage>
        </>

        // <PageSkeleton>
        //     <AppBridgeLoaderComponent />
        // </PageSkeleton>
    );
};

export default Pallets;
