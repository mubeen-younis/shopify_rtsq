import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Checkbox,
    TextField,
    FormLayout,
    Select,
    Modal,
    Form,
    Spinner,
} from "@shopify/polaris";
import { dispatchAlert, toggleModalDisplay } from "../../Actions/Locations";
import {
    addBoxSize,
    deleteBoxSize,
    addProductBoxSize,
} from "../../Actions/BoxSizing";
import ModalWrapper from "../../utils/ModalComponent";
import STATES from "../../Constants/states";
import PageSkeleton from "../PageSkeleton";
import { nonNegaiveValue } from "../../utils/helper";
import { INTEGER_LENGTH_REGEX } from "../../Constants/constants";
import AppBridgeLoaderComponent from "../../utils/AppBridgeLoaderComponent";

const AddBox = ({ boxState, setBoxState, errors, setErrors }) => {
    const { modal, alertMessageType, shopOrigin } = useSelector(
        (state) => state.app
    );
    const { boxSizeInfo, boxesType } = useSelector((state) => state.boxSizes);
    const dispatch = useDispatch();

    const handleBoxStateChange = useCallback(
        (name, val) => {
            // Update the box state
            setBoxState((prevState) => ({
                ...prevState,
                [name]: val,
            }));

            setErrors((prevState) => ({
                ...prevState,
                [name]: "",
            }));
        },
        [setBoxState, setErrors]
    );

    const populateBoxValues = useCallback(
        (value) => {
            const option = boxesType.find((type) => type.id === +value);
            setErrors({});
            if (option) {
                setBoxState((prevState) => ({
                    ...prevState,
                    name: option.box_code === "MDB" ? "" : option.name,
                    length: option.length,
                    width: option.width,
                    height: option.height,
                    max_weight: option.max_weight,
                    box_weight: option.box_weight?.toString(),
                }));
            } else {
                setBoxState((prevState) => ({
                    ...STATES.boxSizesBoxes,
                    ...prevState,
                    fee: prevState?.fee,
                    available: prevState?.available,
                }));
            }
        },
        [boxesType, setBoxState]
    );

    const validateFields = useCallback(
        (fields = [], type = "") => {
            const dimensionFields = [
                "Length",
                "Width",
                "Height",
                "Max weight",
                "Box weight",
                "Weight",
            ];

            console.log("boxState", boxState);
            const validationErrors = {};

            for (let f of fields) {
                let str = f.toLowerCase().trim().replaceAll(" ", "_");

                // Special handling for weight fields
                if (type === "product_box" && f === "Weight") {
                    str = "max_weight";
                    f = "Weight";
                }

                if (
                    !boxState[str] ||
                    boxState[str] === null ||
                    boxState[str] === ""
                ) {
                    if (f === "Name") f = "Nickname";

                    validationErrors[str] = `${f} is required.`;
                    continue;
                } else if (
                    boxState[str] &&
                    typeof +boxState[str] === "number" &&
                    boxState[str] <= 0
                ) {
                    validationErrors[str] = `${f} must be greater than 0.`;
                    continue;
                }

                // Validate dimension fields
                if (
                    dimensionFields.includes(f) &&
                    !INTEGER_LENGTH_REGEX.test(boxState[str])
                ) {
                    validationErrors[str] = getErrorMsg(f);
                    continue;
                }
            }

            if (
                boxState.fee &&
                boxState.fee !== "" &&
                !INTEGER_LENGTH_REGEX.test(boxState.fee)
            ) {
                validationErrors.fee = getErrorMsg("Box fee");
            }

            if (Object.keys(validationErrors).length > 0) {
                setErrors(validationErrors);
                return false;
            }

            setErrors({});
            return true;
        },
        [boxState, dispatch]
    );

    const getErrorMsg = (fieldName) => {
        return `The format of ${fieldName} value should be 10000000 or 10000000.00. Only 8 digits are allowed before decimal and 2 digits after decimal.`;
    };

    const addBox = useCallback(
        (box_type) => {
            const fields =
                box_type === "common"
                    ? [
                          "Name",
                          "Length",
                          "Width",
                          "Height",
                          "Max weight",
                          "Box weight",
                      ]
                    : [
                          "Quantity",
                          "Name",
                          "Length",
                          "Width",
                          "Height",
                          "Weight",
                      ];

            const isValid = validateFields(fields, box_type);

            if (!isValid) {
                return;
            }

            if (box_type === "common") {
                dispatch(addBoxSize(boxState, shopOrigin));
            } else {
                dispatch(
                    addProductBoxSize(
                        boxState,
                        boxSizeInfo.product_id,
                        shopOrigin
                    )
                );
            }
        },
        [boxSizeInfo.product_id, boxState, dispatch, shopOrigin, validateFields]
    );

    // const addBox = useCallback(
    //     (box_type) => {
    //         if (box_type === "common") {
    //             const fields = [
    //                 "Name",
    //                 "Length",
    //                 "Width",
    //                 "Height",
    //                 "Max weight",
    //                 "Box weight",
    //             ];

    //             if (!validateFields(fields, box_type))
    //                 dispatch(addBoxSize(boxState, shopOrigin));
    //         } else {
    //             const fields = [
    //                 "Quantity",
    //                 "Name",
    //                 "Length",
    //                 "Width",
    //                 "Height",
    //                 "Weight",
    //             ];

    //             if (!validateFields(fields, box_type))
    //                 dispatch(
    //                     addProductBoxSize(
    //                         boxState,
    //                         boxSizeInfo.product_id,
    //                         shopOrigin
    //                     )
    //                 );
    //         }
    //     },
    //     [boxSizeInfo.product_id, boxState, dispatch, shopOrigin, validateFields]
    // );

    return (
        <>
            {modal.open && modal.type === "BOX_MODAL" && (
                <ModalWrapper
                    title="Box Size"
                    type="BOX_MODAL"
                    open={modal.open && modal.type === "BOX_MODAL"}
                    primaryAction={{
                        content: "Save",
                        onAction: () => addBox("common"),
                        loading:
                            modal.open &&
                            modal.type === "BOX_MODAL" &&
                            alertMessageType === "loading",
                        disabled: !boxState,
                        id: "box_save",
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
                        {boxState && modal.type === "BOX_MODAL" ? (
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
                                            error={errors?.name}
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <Select
                                            label="Box type"
                                            value={
                                                boxState?.box_type_id?.toString() ||
                                                ""
                                            }
                                            options={[
                                                boxesType.filter(
                                                    (type) =>
                                                        type.box_code === "MDB"
                                                ),
                                                boxesType.filter(
                                                    (type) =>
                                                        type.box_code !== "MDB"
                                                ),
                                            ]
                                                .flat()
                                                .map((opt) => ({
                                                    label: opt.name,
                                                    value: opt.id.toString(),
                                                }))}
                                            onChange={(val) => {
                                                handleBoxStateChange(
                                                    "box_type_id",
                                                    val
                                                );
                                                populateBoxValues(val);
                                            }}
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Length (in)"
                                            type="text"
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
                                            error={errors?.length}
                                            requiredIndicator
                                        />
                                        <TextField
                                            label="Width (in)"
                                            type="text"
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
                                            error={errors?.width}
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Height (in)"
                                            type="text"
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
                                            error={errors?.height}
                                            requiredIndicator
                                        />
                                        <TextField
                                            label="Max weight (LBS)"
                                            type="text"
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
                                            error={errors?.max_weight}
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Box weight (LBS)"
                                            value={
                                                boxState?.box_weight?.toString() ||
                                                ""
                                            }
                                            type="text"
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "box_weight",
                                                        val
                                                    );
                                            }}
                                            error={errors?.box_weight}
                                            requiredIndicator
                                        />
                                        <TextField
                                            label="Box fee (e.g 1.75)"
                                            type="text"
                                            value={
                                                boxState?.fee?.toString() || ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "fee",
                                                        val
                                                    );
                                            }}
                                            error={errors?.fee}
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
                            <div style={{ textAlign: "center" }}>
                                <Spinner />
                            </div>
                        )}
                    </Modal.Section>
                </ModalWrapper>
            )}

            {/* Delete Confirmation Modal */}
            {modal.open && modal.type === "BOX_DELETE" && (
                <ModalWrapper
                    title="Delete Box"
                    open={modal.open && modal.type === "BOX_DELETE"}
                    primaryAction={{
                        content: "Confirm",
                        onAction: () =>
                            dispatch(deleteBoxSize(boxSizeInfo, shopOrigin)),
                        loading:
                            alertMessageType === "loading" &&
                            modal.open &&
                            modal.type === "BOX_DELETE",
                    }}
                    secondaryActions={[
                        {
                            content: "Cancel",
                            onAction: () =>
                                dispatch(toggleModalDisplay(false, "")),
                        },
                    ]}
                    type="BOX_DELETE"
                >
                    <Modal.Section>
                        <h3>Are you sure you want to delete the box?</h3>
                    </Modal.Section>
                </ModalWrapper>
            )}

            {modal.open && modal.type === "PRODUCT_BOX_MODAL" && (
                <ModalWrapper
                    title="Product Box Size"
                    type="PRODUCT_BOX_MODAL"
                    open={modal.open && modal.type === "PRODUCT_BOX_MODAL"}
                    primaryAction={{
                        content: "Save",
                        onAction: () => addBox("product_box"),
                        loading:
                            modal.open &&
                            modal.type === "PRODUCT_BOX_MODAL" &&
                            alertMessageType === "loading",
                        disabled: !boxState,
                        id: "product_box_save",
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
                        {boxState && modal.type === "PRODUCT_BOX_MODAL" ? (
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
                                            error={
                                                errors?.quantity
                                                    ? errors?.quantity
                                                    : false
                                            }
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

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
                                            error={
                                                errors?.name
                                                    ? errors?.name
                                                    : false
                                            }
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Length (inches)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState.length.toString() || ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "length",
                                                        val
                                                    );
                                            }}
                                            error={
                                                errors?.length
                                                    ? errors?.length
                                                    : false
                                            }
                                            requiredIndicator
                                        />
                                        <TextField
                                            label="Width (inches)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState.width.toString() || ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "width",
                                                        val
                                                    );
                                            }}
                                            error={
                                                errors?.width
                                                    ? errors?.width
                                                    : false
                                            }
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Height (inches)"
                                            type="text"
                                            min={1}
                                            value={
                                                boxState.height.toString() || ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "height",
                                                        val
                                                    );
                                            }}
                                            error={
                                                errors?.height
                                                    ? errors?.height
                                                    : false
                                            }
                                            requiredIndicator
                                        />
                                        <TextField
                                            label="Weight (pounds)"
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
                                            error={
                                                errors?.max_weight
                                                    ? errors?.max_weight
                                                    : false
                                            }
                                            requiredIndicator
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <TextField
                                            label="Box fee (e.g 1.75)"
                                            type="text"
                                            min={0}
                                            value={
                                                boxState?.fee?.toString() || ""
                                            }
                                            onChange={(val) => {
                                                if (nonNegaiveValue(val))
                                                    handleBoxStateChange(
                                                        "fee",
                                                        val
                                                    );
                                            }}
                                            error={
                                                errors?.fee
                                                    ? errors?.fee
                                                    : false
                                            }
                                        />
                                    </FormLayout.Group>
                                </FormLayout>
                            </Form>
                        ) : (
                            <div style={{ textAlign: "center" }}>
                                <Spinner />
                            </div>
                        )}
                    </Modal.Section>
                </ModalWrapper>
            )}
        </>
    );
};

export default AddBox;
