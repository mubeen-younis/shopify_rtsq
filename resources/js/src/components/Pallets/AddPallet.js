import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Checkbox,
    TextField,
    FormLayout,
    Modal,
    Form,
    Select,
} from "@shopify/polaris";
import { dispatchAlert, toggleModalDisplay } from "../../Actions/Locations";
import ModalWrapper from "../../utils/ModalComponent";
import STATES from "../../Constants/states";
import PageSkeleton from "../../components/PageSkeleton";
import {
    addPallet,
    addProductPallet,
    deletePallet,
} from "../../Actions/PalletsAction";
import { nonNegaiveValue } from "../../utils/helper";
import AppBridgeLoaderComponent from "../../utils/AppBridgeLoaderComponent";

const AddPallet = ({ boxState, setBoxState }) => {
    const { modal, alertMessageType, shopOrigin } = useSelector(
        (state) => state.app
    );
    const { palletInfo, palletsType } = useSelector((state) => state.pallets);
    const dispatch = useDispatch();

    const handleBoxStateChange = useCallback(
        (name, val) => {
            setBoxState((prevState) => ({
                ...prevState,
                [name]: val,
            }));
        },
        [setBoxState]
    );

    const populateBoxValues = useCallback(
        (value) => {
            const option = palletsType.find((type) => type.id === +value);

            if (option) {
                setBoxState((prevState) => ({
                    ...prevState,
                    name: option.box_code === "MDB" ? "" : option.name,
                    length: option.length,
                    width: option.width,
                    height: option.height,
                    max_weight: option.max_weight,
                    box_weight: option.box_weight,
                }));
            } else {
                setBoxState((prevState) => ({
                    ...STATES.boxSizesBoxes,
                    ...prevState,
                    fee: prevState.fee,
                    available: prevState.available,
                }));
            }
        },
        [palletsType, setBoxState]
    );

    const validateFields = useCallback(
        (fields = [], type = "") => {
            for (let f of fields) {
                let str = "",
                    msg = "";

                if (type === "product_pallet" && f === "Weight") {
                    f = "Max weight";
                    str = f.toLowerCase().trim().replaceAll(" ", "_");
                    f = "Weight";
                } else str = f.toLowerCase().trim().replaceAll(" ", "_");

                if (
                    !boxState[str] ||
                    boxState[str] === null ||
                    boxState[str] === ""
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
                    boxState[str] &&
                    typeof +boxState[str] === "number" &&
                    boxState[str] <= 0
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
                parseFloat(boxState["max_height"]) <
                parseFloat(boxState["height"])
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
                parseFloat(boxState["max_weight"]) <
                parseFloat(boxState["box_weight"])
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
        [boxState, dispatch]
    );

    const addPalletByType = useCallback(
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
                    //"fee",
                ];

                if (!validateFields(fields, box_type))
                    dispatch(addPallet(boxState, shopOrigin));
            } else {
                const fields = [
                    "Quantity",
                    "Name",
                    "Length",
                    "Width",
                    "Height",
                    "Weight",
                ];

                if (!validateFields(fields, "product_pallet"))
                    dispatch(
                        addProductPallet(
                            boxState,
                            palletInfo.product_id,
                            shopOrigin
                        )
                    );
            }
        },
        [boxState, dispatch, shopOrigin, validateFields]
    );

    return (
        <>
            {modal.open && modal.type === "PALLET_MODAL" && (
                <ModalWrapper
                    title="Pallet Properties"
                    type="PALLET_MODAL"
                    open={modal.open && modal.type === "PALLET_MODAL"}
                    primaryAction={{
                        content: "Save",
                        onAction: () => addPalletByType("common"),
                        loading:
                            modal.open &&
                            modal.type === "PALLET_MODAL" &&
                            alertMessageType === "loading",
                        disabled: !boxState,
                        id: "pallet_save",
                    }}
                    secondaryActions={[
                        {
                            content: "Cancel",
                            onAction: () =>
                                dispatch(toggleModalDisplay(false, "")),
                        },
                    ]}
                >
                    <Modal.Section>
                        {boxState && modal.type === "PALLET_MODAL" ? (
                            <Form>
                                <FormLayout>
                                    <FormLayout.Group>
                                        <TextField
                                            label="Nickname"
                                            value={boxState.name}
                                            onChange={(val) =>
                                                handleBoxStateChange(
                                                    "name",
                                                    val
                                                )
                                            }
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Length (in)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState?.length.toString() ||
                                                ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "length",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />
                                        <TextField
                                            label="Width (in)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState?.width.toString() || ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "width",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Pallet height (in)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState?.height.toString() ||
                                                ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "height",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />

                                        <TextField
                                            label="Pallet weight (LBS)"
                                            value={
                                                boxState?.box_weight?.toString() ||
                                                ""
                                            }
                                            type="text"
                                            min={1}
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "box_weight",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Max height (in)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState?.max_height?.toString() ||
                                                ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "max_height",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />
                                        <TextField
                                            label="Max weight (LBS)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState?.max_weight?.toString() ||
                                                ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "max_weight",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <Checkbox
                                            label="Available"
                                            checked={
                                                boxState.available || false
                                            }
                                            onChange={(val) =>
                                                handleBoxStateChange(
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
                                <AppBridgeLoaderComponent />
                            </PageSkeleton>
                        )}
                    </Modal.Section>
                </ModalWrapper>
            )}

            {/* Delete Confirmation Modal */}
            {modal.open && modal.type === "PALLET_DELETE" && (
                <ModalWrapper
                    title="Delete Pallet"
                    open={modal.open && modal.type === "PALLET_DELETE"}
                    primaryAction={{
                        content: "Confirm",
                        onAction: () =>
                            dispatch(deletePallet(palletInfo, shopOrigin)),
                        loading:
                            alertMessageType === "loading" &&
                            modal.open &&
                            modal.type === "PALLET_DELETE",
                    }}
                    secondaryActions={[
                        {
                            content: "Cancel",
                            onAction: () =>
                                dispatch(toggleModalDisplay(false, "")),
                        },
                    ]}
                    type="PALLET_DELETE"
                >
                    <Modal.Section>
                        <h3>Are you sure you want to delete the pallet?</h3>
                    </Modal.Section>
                </ModalWrapper>
            )}

            {modal.open && modal.type === "PRODUCT_PALLET_MODAL" && (
                <ModalWrapper
                    title="Handling Unit Properties"
                    type="PRODUCT_PALLET_MODAL"
                    open={modal.open && modal.type === "PRODUCT_PALLET_MODAL"}
                    primaryAction={{
                        content: "Save",
                        onAction: () => addPalletByType("product_pallet"),
                        loading:
                            modal.open &&
                            modal.type === "PRODUCT_PALLET_MODAL" &&
                            alertMessageType === "loading",
                        disabled: !boxState,
                        id: "product_pallet_save",
                    }}
                    secondaryActions={[
                        {
                            content: "Cancel",
                            onAction: () =>
                                dispatch(toggleModalDisplay(false, "")),
                        },
                    ]}
                >
                    <Modal.Section>
                        {boxState && modal.type === "PRODUCT_PALLET_MODAL" ? (
                            <Form>
                                <FormLayout>
                                    <FormLayout.Group>
                                        <TextField
                                            type="number"
                                            min={1}
                                            label="Quantity"
                                            value={
                                                boxState?.quantity?.toString() ||
                                                ""
                                            }
                                            onChange={(val) => {
                                                handleBoxStateChange(
                                                    "quantity",
                                                    val
                                                );
                                            }}
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Nickname"
                                            value={boxState?.name}
                                            onChange={(val) =>
                                                handleBoxStateChange(
                                                    "name",
                                                    val
                                                )
                                            }
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>
                                    <FormLayout.Group>
                                        <div style={{maxHeight: "300px",
    overflowY: "off"}}>
                                        <Select
                                            label="Freight class"
                                            options={[
                                                {
                                                    label: "No Freight Class",
                                                    value: "",
                                                },
                                                { label: "50", value: "50" },
                                                { label: "55", value: "55" },
                                                { label: "60", value: "60" },
                                                { label: "65", value: "65" },
                                                { label: "70", value: "70" },
                                                {
                                                    label: "77.5",
                                                    value: "77.5",
                                                },
                                                { label: "85", value: "85" },
                                                { label: "90", value: "90" },
                                                {
                                                    label: "92.5",
                                                    value: "92.5",
                                                },
                                                { label: "100", value: "100" },
                                                { label: "110", value: "110" },
                                                { label: "125", value: "125" },
                                                { label: "150", value: "150" },
                                                { label: "175", value: "175" },
                                                { label: "200", value: "200" },
                                                { label: "250", value: "250" },
                                                { label: "300", value: "300" },
                                                { label: "400", value: "400" },
                                                { label: "500", value: "500" },
                                                {
                                                    label: "Density Based",
                                                    value: "Density Based",
                                                },
                                            ]}
                                            value={
                                                boxState?.freight_class || ""
                                            }
                                            onChange={(val) =>
                                                handleBoxStateChange(
                                                    "freight_class",
                                                    val
                                                )
                                            }
                                        />
                                        </div>
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Length (in)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState?.length.toString() ||
                                                ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "length",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />
                                        <TextField
                                            label="Width (in)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState?.width.toString() || ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "width",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Height (in)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState?.height.toString() ||
                                                ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "height",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />

                                        <TextField
                                            label="Weight (LBS)"
                                            value={
                                                boxState?.max_weight?.toString() ||
                                                ""
                                            }
                                            type="text"
                                            min={1}
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "max_weight",
                                                        val
                                                    );
                                            }}
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>
                                </FormLayout>
                            </Form>
                        ) : (
                            <PageSkeleton small={true}>
                                <AppBridgeLoaderComponent />
                            </PageSkeleton>
                        )}
                    </Modal.Section>
                </ModalWrapper>
            )}
        </>
    );
};

export default AddPallet;
