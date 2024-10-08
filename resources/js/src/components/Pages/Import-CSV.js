import { memo, useCallback, useRef, useState } from "react";
import {
    Card,
    Checkbox,
    DropZone,
    Form,
    FormLayout,
    List,
    Page,
    PageActions,
    InlineStack,
    Thumbnail,
    Button,
    TextField,
    Modal,
    Text,
    BlockStack,
} from "@shopify/polaris";
import "./pages.css";
import { NoteIcon as NoteMinor } from "@shopify/polaris-icons";

import { useDispatch, useSelector } from "react-redux";
import { toggleModalDisplay } from "../../Actions/Locations";
import { exportProducts, importProducts } from "../../Actions/Csv";
import CsvFields from "../../components/CsvFields";
import { dispatchAlert } from "../../Actions/Locations";
import axios from "../../index";
import STATES from "../../Constants/states";
import ModalComponent from "./../../utils/ModalComponent";
import lodash from "lodash";
import AppBridgeSaveBarComponent from "../../utils/AppBridgeSaveBarComponent";

const initialState = STATES.import_csv;

function ImportCsv() {
    const [heading, setHeading] = useState(false);
    const [files, setFiles] = useState([]);
    const [email, setEmail] = useState("");
    const [fields, setFields] = useState(initialState);
    const [validationErrors, setValidationErrors] = useState({});

    const initialCSVfieldSettingsRef = useRef(initialState);

    // Disable button if current settingsState is equal to initialState
    const showSaveBar = !lodash.isEqual(
        initialCSVfieldSettingsRef.current,
        fields
    );

    const dispatch = useDispatch();
    const { shopOrigin, alertMessageType, modal, csv_data } = useSelector(
        (state) => state.app
    );

    const handleDropZoneDrop = useCallback(
        (_dropFiles, acceptedFiles, _rejectedFiles) => {
            if (acceptedFiles.length > 0) {
                setFiles(acceptedFiles);
            }
        },
        []
    );

    const fileUpload = !files.length && <DropZone.FileUpload />;
    const uploadedFiles = files.length > 0 && (
        <InlineStack vertical>
            {files.map((file, index) => (
                <InlineStack alignment="center" key={index}>
                    <Thumbnail
                        size="large"
                        alt={file.name}
                        source={NoteMinor}
                    />
                    <div>
                        {file.name}{" "}
                        <Text variant="bodySm" as="p">
                            {file.size} bytes
                        </Text>
                    </div>
                </InlineStack>
            ))}
        </InlineStack>
    );

    const sendEmail = useCallback(async () => {
        if (csv_data) {
            const updatedFields = {};

            fields.forEach((field) => {
                updatedFields[field.key] = field.value;
            });

            const reqData = {
                file_name: csv_data.file_name ?? null,
                mappings: updatedFields,
                headers: csv_data.headers,
                store_url: shopOrigin,
                is_first_row_headers: csv_data.first_line_headers,
                email_address: email,
            };

            try {
                dispatch(dispatchAlert(false, null, "loading"));

                const { data } = await axios.post("save_csv_mappings", reqData);

                dispatch(
                    dispatchAlert(
                        true,
                        data.message,
                        data.error ? "error" : "success"
                    )
                );

                if (!data.error) {
                    dispatch({
                        type: "GET_CSV_DATA",
                        payload: null,
                    });

                    dispatch(toggleModalDisplay(false, null));

                    setEmail("");
                    setFields(initialState);
                    setFiles([]);
                    setHeading(false);
                }
            } catch (err) {
                console.error(err);
                dispatch(dispatchAlert(false, null, null));
            }
        } else {
            dispatch(exportProducts(email, shopOrigin));
        }
    }, [csv_data, dispatch, email, fields, shopOrigin]);

    const handleSubmit = useCallback(() => {
        setFields(initialState);
        setValidationErrors({});
        initialCSVfieldSettingsRef.current = initialState;

        const formData = new FormData();
        formData.append("file", files[0], files[0]?.name);
        formData.append("store_url", shopOrigin);
        formData.append("has_headers", heading ? 1 : 0);

        dispatch(importProducts(formData));
    }, [dispatch, files, heading, shopOrigin]);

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
        const errors = {};
        for (const f of fields) {
            if (f.key === "variant_id" && !f.value) {
                errors.variant_id = "Variant ID is required.";
                // showErrors("Variant Id is required.");
                // return;
            } else if (f.key === "source_product_id" && !f.value) {
                errors.source_product_id = "Product ID is required.";
                //showErrors("Product Id is required.");
                //return;
            }
        }

        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            showErrors("Fill out the required fields.");
            return;
        }

        dispatch(toggleModalDisplay(true, "EMAIL_MODAL"));
    }, [dispatch, fields, showErrors]);

    return (
        <Page
            title={`Import CSV - Step ${csv_data ? 2 : 1}`}
            backAction={
                csv_data && !showSaveBar
                    ? {
                          content: "Import CSV",
                          // url: "#",
                          onAction: () => {
                              dispatch({
                                  type: "GET_CSV_DATA",
                                  payload: null,
                              });
                          },
                      }
                    : null
            }
        >
            {/* <ModalWrapper title="Email for CSV file" type="EMAIL_MODAL"> */}
            <AppBridgeSaveBarComponent
                handleSubmit={checkMappingsValidations}
                initialFormState={initialCSVfieldSettingsRef.current}
                setFormState={setFields}
                id="csv-save-bar"
                loading={false}
                open={showSaveBar}
            />
            <ModalComponent
                title="Email for CSV file"
                className="custom-modal-height"
                // large={true}
                type="EMAIL_MODAL"
                onClose={() => dispatch(toggleModalDisplay(false, ""))}
            >
                <Modal.Section>
                    <div style={{ marginTop: "45px", marginBottom: "45px" }}>
                        <InlineStack align="center" blockAlign="center">
                            {/* <InlineStack fill> */}
                            <Form onSubmit={sendEmail}>
                                <InlineStack gap="200">
                                    <Text variant="headingXs" as="h6">
                                        Email Address:
                                    </Text>
                                    <TextField
                                        // label="Email Address"
                                        value={email}
                                        onChange={(val) => setEmail(val)}
                                        type="email"
                                        pattern="^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$"
                                        required
                                        connectedRight={
                                            <Button
                                                variant="primary"
                                                loading={
                                                    modal.open &&
                                                    alertMessageType ===
                                                        "loading"
                                                }
                                                // onClick={sendEmail}
                                                disabled={!email.trim().length}
                                                submit
                                            >
                                                Send Email
                                            </Button>
                                        }
                                    />
                                </InlineStack>
                            </Form>
                            {/* </InlineStack> */}
                        </InlineStack>
                    </div>
                </Modal.Section>
            </ModalComponent>

            {/* </ModalWrapper> */}

            {csv_data ? (
                <Card>
                    <CsvFields
                        fields={fields}
                        setFields={setFields}
                        checkMappingsValidations={checkMappingsValidations}
                        validationErrors={validationErrors}
                        setValidationErrors={setValidationErrors}
                    />
                </Card>
            ) : (
                <>
                    <div className="mb-5">
                        <Card>
                            <Form onSubmit={handleSubmit}>
                                <FormLayout>
                                    <FormLayout.Group>
                                        <BlockStack gap={200}>
                                            <p>
                                                This import utility updates the
                                                product shipping parameters of
                                                products already created in
                                                Shopify. The utility will not
                                                create new products in Shopify
                                                for rows in the CSV file that do
                                                not already exist in Shopify
                                            </p>
                                            <p>
                                                You must use this{" "}
                                                <Button
                                                    variant="plain"
                                                    onClick={() =>
                                                        dispatch(
                                                            toggleModalDisplay(
                                                                true,
                                                                "EMAIL_MODAL"
                                                            )
                                                        )
                                                    }
                                                >
                                                    template
                                                </Button>{" "}
                                                to import your product shipping
                                                parameters. It contains Product
                                                ID and Variant ID columns which
                                                are unique identifiers assigned
                                                to your products and product
                                                variants that are not included
                                                in the normal Shopify product
                                                export file. Do not remove these
                                                columns. Your import will fail
                                                without them.
                                            </p>
                                            <p>
                                                Eniture Technology publishes
                                                apps that provide quotes for
                                                Small Package (parcel) and LTL
                                                freight. The file contains a
                                                column with the heading "Quote
                                                Method". For each row of your
                                                file, input an "S" to quote the
                                                product as Small Package
                                                (parcel) or "L" to quote the
                                                product as LTL Freight.
                                            </p>
                                            <p>
                                                Omit columns from the file that
                                                you do not want updated. For
                                                example, if you don't want
                                                product dimensions updated,
                                                columns for length, width and
                                                height should not be included in
                                                the file. A file intended to
                                                update only the weight of a
                                                product should only have these
                                                columns:
                                            </p>
                                        </BlockStack>
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <List type="bullet">
                                            <List.Item>
                                                Product Id (Always required)
                                            </List.Item>
                                            <List.Item>
                                                Variant Id (Always required)
                                            </List.Item>
                                            <List.Item>
                                                Quote Method (Recommended)
                                            </List.Item>
                                            <List.Item>Weight</List.Item>
                                        </List>
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <Text variant="headingMd" as="h2">
                                            Heading
                                        </Text>
                                        <Checkbox
                                            label={
                                                <Text
                                                    as="span"
                                                    fontWeight="semibold"
                                                    alignment="end"
                                                >
                                                    The first row contains
                                                    column headers
                                                </Text>
                                            }
                                            checked={heading}
                                            onChange={(val) => setHeading(val)}
                                        />
                                    </FormLayout.Group>

                                    <FormLayout.Group>
                                        <DropZone
                                            onDrop={handleDropZoneDrop}
                                            label="CSV"
                                            allowMultiple={false}
                                            accept=".csv"
                                        >
                                            {uploadedFiles}
                                            {fileUpload}
                                        </DropZone>
                                    </FormLayout.Group>

                                    <PageActions
                                        primaryAction={{
                                            type: "submit",
                                            content: "Next",
                                            onAction: handleSubmit,
                                            loading:
                                                !modal.open &&
                                                alertMessageType === "loading",
                                            disabled: !files.length,
                                        }}
                                    />
                                </FormLayout>
                            </Form>
                        </Card>
                    </div>

                    {/*  */}
                </>
            )}
        </Page>
    );
}

export default memo(ImportCsv);
