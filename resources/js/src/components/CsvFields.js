import {
    Select,
    FormLayout,
    Button,
    BlockStack,
    InlineStack,
} from "@shopify/polaris";
import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./component.css";

const CsvFields = ({
    fields,
    setFields,
    checkMappingsValidations,
    validationErrors,
    setValidationErrors,
}) => {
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

            // Reset the error for the field when the user starts typing
            setValidationErrors((prevState) => ({
                ...prevState,
                [fields[index]?.key]: "",
            }));
        },
        [setFields]
    );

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
                        <p className="csv_fields_p">
                            {field.name}{" "}
                            {field.required && (
                                <span className="csv_fields_span">*</span>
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
                            error={
                                validationErrors[field?.key]
                                    ? validationErrors[field?.key]
                                    : false
                            }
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
