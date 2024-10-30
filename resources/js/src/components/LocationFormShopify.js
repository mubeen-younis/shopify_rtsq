import { useDispatch, useSelector } from "react-redux";
import {
    Button,
    Form,
    FormLayout,
    Layout,
    Modal,
    Spinner,
    TextField,
} from "@shopify/polaris";
import { toggleModalDisplay } from "../Actions/Locations";
import ModalWrapper from "../utils/ModalComponent";

import InstorePickupAndLocalDeliverySettings from "./InstorePickupAndLocalDeliverySettings";
import ModalComponent from "../utils/ModalComponent";
import "./component.css";

const LocationFormShopify = (props) => {
    const dispatch = useDispatch();
    const { alertMessageType } = useSelector((state) => state.app);
    const { locationDetail, setLocationDetail, handleChange, handleSubmit } =
        props;

    return (
        <div>
            {/* <ModalWrapper
                title="Location"
                large={true}
                footer={false}
                type="SHOPIFY_LOCATION_MODAL"
            > */}

            <ModalComponent
                title="Location"
                primaryAction={{
                    content: "Save",
                    onAction: () => handleSubmit(true),
                    loading: alertMessageType === "loading",
                    primary: true,
                    submit: true,
                }}
                secondaryActions={[
                    {
                        content: "Cancel",
                        onAction: () => dispatch(toggleModalDisplay(false, "")),
                    },
                ]}
                large={true}
                footer={false}
                type="SHOPIFY_LOCATION_MODAL"
            >
                <Modal.Section>
                    {locationDetail !== null ? (
                        <Form
                            preventDefault={true}
                            onSubmit={() => handleSubmit(true)}
                            noValidate={false}
                            implicitSubmit={false}
                        >
                            <Layout>
                                <Layout.AnnotatedSection title="Shopify Location">
                                    <FormLayout>
                                        <TextField
                                            label="Nickname"
                                            value={locationDetail?.nickname}
                                            readOnly={true}
                                        />

                                        <TextField
                                            label="Address"
                                            value={locationDetail?.address}
                                            readOnly={true}
                                        />

                                        <TextField
                                            label="Apartment"
                                            value={locationDetail?.apartment}
                                            readOnly={true}
                                        />

                                        <TextField
                                            label="Postal code"
                                            id="zip_code"
                                            value={locationDetail?.zip_code}
                                            readOnly={true}
                                            requiredIndicator
                                        />

                                        <TextField
                                            label="City"
                                            value={locationDetail?.city}
                                            readOnly={true}
                                            requiredIndicator
                                        />

                                        <TextField
                                            label="State"
                                            value={locationDetail?.state}
                                            readOnly={true}
                                            requiredIndicator
                                        />
                                        <TextField
                                            label="Country"
                                            maxLength={2}
                                            value={locationDetail.country}
                                            readOnly={true}
                                            requiredIndicator
                                        />
                                    </FormLayout>
                                </Layout.AnnotatedSection>

                                <InstorePickupAndLocalDeliverySettings
                                    locationDetail={locationDetail}
                                    handleChange={handleChange}
                                    setLocationDetail={setLocationDetail}
                                />

                                {/* <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "flex-end",
                                        marginTop: "10px",
                                        width: "100%",
                                    }}
                                >
                                    <div style={{ marginRight: "10px" }}>
                                        <Button
                                            primary
                                            onClick={() =>
                                                dispatch(
                                                    toggleModalDisplay(
                                                        false,
                                                        ""
                                                    )
                                                )
                                            }
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                    <div>
                                        <Button
                                            submit
                                            primary
                                            loading={
                                                alertMessageType === "loading"
                                            }
                                        >
                                            Save
                                        </Button>
                                    </div>
                                </div> */}
                            </Layout>
                        </Form>
                    ) : (
                        <div className="location_form_div" style={{ textAlign: "center" }}>
                            <Spinner />
                        </div>
                    )}
                </Modal.Section>
            </ModalComponent>
        </div>
    );
};

export default LocationFormShopify;
