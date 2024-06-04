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

const LocationFormShopify = (props) => {
    const dispatch = useDispatch();
    const { alertMessageType } = useSelector((state) => state.app);
    const { locationDetail, setLocationDetail, handleChange, handleSubmit } =
        props;

    return (
        <div>
            <ModalWrapper
                title="Location"
                large={true}
                footer={false}
                type="SHOPIFY_LOCATION_MODAL"
            >
                <Modal.Section>
                    {locationDetail !== null ? (
                        <Form
                            preventDefault={true}
                            onSubmit={handleSubmit}
                            noValidate={false}
                            implicitSubmit={false}
                        >
                            <Layout>
                                <Layout.AnnotatedSection title="Shopify Location">
                                    <FormLayout>
                                        <TextField
                                            label="Nickname"
                                            value={locationDetail?.nickname}
                                            disabled={true}
                                        />

                                        <TextField
                                            label="Address"
                                            value={locationDetail?.address}
                                            disabled={true}
                                        />

                                        <TextField
                                            label="Apartment"
                                            value={locationDetail?.apartment}
                                            disabled={true}
                                        />

                                        <TextField
                                            label="Postal code"
                                            id="zip_code"
                                            value={locationDetail?.zip_code}
                                            disabled={true}
                                        />

                                        <TextField
                                            label="City"
                                            value={locationDetail?.city}
                                            disabled={true}
                                        />

                                        <TextField
                                            label="State"
                                            value={locationDetail?.state}
                                            disabled={true}
                                        />
                                        <TextField
                                            label="Country"
                                            maxLength={2}
                                            value={locationDetail.country}
                                            onChange={(val) =>
                                                handleChange(val, "country")
                                            }
                                        />
                                    </FormLayout>
                                </Layout.AnnotatedSection>

                                <InstorePickupAndLocalDeliverySettings
                                    locationDetail={locationDetail}
                                    handleChange={handleChange}
                                    setLocationDetail={setLocationDetail}
                                />

                                <div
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
                                            Save Settings
                                        </Button>
                                    </div>
                                </div>
                            </Layout>
                        </Form>
                    ) : (
                        <div style={{ textAlign: "center" }}>
                            <Spinner />
                        </div>
                    )}
                </Modal.Section>
            </ModalWrapper>
        </div>
    );
};

export default LocationFormShopify;
