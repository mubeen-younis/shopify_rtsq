import {
    Select,
    FormLayout,
    Button,
    BlockStack,
    InlineStack,
} from "@shopify/polaris";
import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toggleModalDisplay, dispatchAlert } from "../Actions/Locations";

const CsvFields = ({ fields, setFields }) => {
    const { csv_data } = useSelector((state) => state.app);
    const dispatch = useDispatch();

    const handleChange = useCallback(
        (index, field, val) => {
            setFields((prevFields) => {
                const updatedFields = [
                    ...prevFields.slice(0, index),
                    {
                        ...prevFields[index],
                        [field]: val,
                    },
                    ...prevFields.slice(index + 1),
                ];

                return updatedFields;
            });
        },
        [setFields]
    );

    const showErrors = useCallback(
        (msg) => {
            dispatch(dispatchAlert(true, msg, "error"));

            setTimeout(() => {
                dispatch(dispatchAlert(false, msg, "error"));
            }, 2000);
        },
        [dispatch]
    );

    const checkMappingsValidations = useCallback(() => {
        for (const f of fields) {
            if (f.key === "variant_id" && !f.value) {
                showErrors("Variant Id is required.");
                return;
            } else if (f.key === "source_product_id" && !f.value) {
                showErrors("Product Id is required.");
                return;
            }
        }

        dispatch(toggleModalDisplay(true, "EMAIL_MODAL"));
    }, [dispatch, fields, showErrors]);

    return (
        <>
                        <BlockStack gap={400}>

            <FormLayout.Group>
                <BlockStack>
                    <p>
                        Use the dropdown fields to identify which columns in
                        your CSV file correspond to the fields on the left.
                    </p>
                </BlockStack>
            </FormLayout.Group>


            {fields.map((field, index) => (

                <FormLayout.Group>
                    <p style={{ fontSize: "1.1em", marginRight: "-2em" }}>
                        {field.name}{" "}
                        {field.required && (
                            <span style={{ color: "red" }}>*</span>
                        )}{" "}
                    </p>

                    <Select
                        key={index}
                        options={[
                            { label: "Select field", value: "" },
                            ...csv_data.headers.map((header, i) => ({
                                label: header,
                                value: i.toString(),
                            })),
                        ]}
                        onChange={(option) => {
                            handleChange(index, "value", option);
                        }}
                        value={fields[index].value}
                    />
                </FormLayout.Group>
            ))}

            <FormLayout.Group>
                <InlineStack align="end" gap="400">
                    <InlineStack>
                        <Button
                            onClick={() => {
                                dispatch({
                                    type: "GET_CSV_DATA",
                                    payload: null,
                                });
                            }}
                        >
                            Back
                        </Button>
                    </InlineStack>

                    <InlineStack>
                        <Button primary onClick={checkMappingsValidations}>
                            Next
                        </Button>
                    </InlineStack>
                </InlineStack>
            </FormLayout.Group>
            </BlockStack>

        </>
    );
};

export default CsvFields;
