import { memo, useCallback, useEffect, useState } from "react";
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
    TextContainer,
    Button,
    TextField,
    Modal,
    Icon,
    Loading,
    Text,
    BlockStack,
} from "@shopify/polaris";
import {
    NoteIcon as NoteMinor,
    ClipboardIcon as ClipboardMinor,
} from "@shopify/polaris-icons";
import ModalWrapper from "./../../utils/ModalComponent";
import { useDispatch, useSelector } from "react-redux";
import { toggleModalDisplay } from "../../Actions/Locations";
import {
    exportProducts,
    getStoreWebTokenDetails,
    importProducts,
} from "../../Actions/Csv";
import CsvFields from "../../components/CsvFields";
import { dispatchAlert } from "../../Actions/Locations";
import axios from "../../index";
import STATES from "../../Constants/states";
import PageSkeleton from "../PageSkeleton";
import ModalComponent from "./../../utils/ModalComponent";

const initialState = STATES.import_csv;

function ImportCsv() {
    const [heading, setHeading] = useState(false);
    const [files, setFiles] = useState([]);
    const [email, setEmail] = useState("");
    const [fields, setFields] = useState(initialState);

    const dispatch = useDispatch();
    const { shopOrigin, alertMessageType, modal, csv_data } = useSelector(
        (state) => state.app
    );

    const [mount, setMount] = useState(false);
    const [createTokenLoading, setCreateTokenLoading] = useState(false);
    const [webTokenDetails, setWebTokenDetails] = useState({
        show: false,
        token: null,
    });
    useEffect(() => {
        if (!mount) {
            getStoreWebTokenDetails();
        }
    }, [mount, dispatch, shopOrigin]);

    const getStoreWebTokenDetails = async () => {
        try {
            const { data } = await axios.get(
                "/get_store_web_token_details?store_url=" + shopOrigin
            );
            setMount(true);

            if (!data.error) {
                setWebTokenDetails((prevState) => ({
                    ...prevState,
                    show: data?.data?.show || false,
                    token: data?.data?.token || null,
                }));
            }
        } catch (err) {
            setMount(true);
        }
    };

    const createStoreWebToken = async () => {
        try {
            setCreateTokenLoading(true);
            const { data } = await axios.post("/create_store_web_token", {
                store_url: shopOrigin,
            });

            setCreateTokenLoading(false);
            if (!data.error) {
                setWebTokenDetails((prevState) => ({
                    ...prevState,
                    show: true,
                    token: data?.data?.token,
                }));
                dispatch(
                    dispatchAlert(
                        true,
                        "API token created successfully.",
                        "success"
                    )
                );
            }
        } catch (err) {
            setCreateTokenLoading(false);
        }
    };

    const copyToClipboard = useCallback(() => {
        navigator.clipboard.writeText(webTokenDetails?.token);

        dispatch(
            dispatchAlert(true, "API token copied to clipboard.", "success")
        );
    }, [webTokenDetails?.token, dispatch]);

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

    const getTokenText = () => {
        let toShow = webTokenDetails?.show
            ? webTokenDetails?.token
            : "***** " + webTokenDetails?.token;
        return (
            <h1>
                <strong>{toShow}</strong>
            </h1>
        );
    };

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

        const formData = new FormData();
        formData.append("file", files[0], files[0]?.name);
        formData.append("store_url", shopOrigin);
        formData.append("has_headers", heading ? 1 : 0);

        dispatch(importProducts(formData));
    }, [dispatch, files, heading, shopOrigin]);

    return !mount ? (
        <PageSkeleton>
            <Loading />
        </PageSkeleton>
    ) : (
        <Page title={`Import CSV - Step ${csv_data ? 2 : 1}`}>
            {/* <ModalWrapper title="Email for CSV file" type="EMAIL_MODAL"> */}

            <ModalComponent
                title="Email for CSV file"
                // large={true}
                type="EMAIL_MODAL"
                onClose={() => dispatch(toggleModalDisplay(false, ""))}
            >
                <Modal.Section>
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
                                                alertMessageType === "loading"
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
                </Modal.Section>
            </ModalComponent>

            {/* </ModalWrapper> */}

            {csv_data ? (
                <Card>
                    <CsvFields fields={fields} setFields={setFields} />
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

            {/* {!csv_data && (
                // <Card title="Update product shipping parameters via the API">
                <div className="mb-5">

                    <Card
                        title="API tokens allow to authenticate with our application on
                    your behalf"
                    >
                        <div className="web-token-block">
                            <Button
                                variant="primary"
                                size="medium"
                                alignment="center"
                                loading={createTokenLoading}
                                onClick={() => createStoreWebToken()}
                            >
                                Create
                            </Button>
                            <div className="create-and-show-token">
                                {webTokenDetails?.show ? (
                                    <>
                                        {getTokenText()}
                                        <span
                                            className="copy-icon"
                                            onClick={() => copyToClipboard()}
                                        >
                                            <Icon
                                                source={ClipboardMinor}
                                                color="success"
                                            />
                                        </span>
                                    </>
                                ) : webTokenDetails?.token ? (
                                    getTokenText()
                                ) : null}
                            </div>
                        </div>
                    </Card>
                    </div>
                // </Card>
            )} */}
        </Page>
    );
}

export default memo(ImportCsv);
