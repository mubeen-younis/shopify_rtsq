import { useDispatch, useSelector } from "react-redux";
import {
    Button,
    Form,
    FormLayout,
    Layout,
    Modal,
    Select,
    Spinner,
    TextField,
} from "@shopify/polaris";
import { toggleModalDisplay } from "../Actions/Locations";
import ModalWrapper from "../utils/ModalComponent";
import InstorePickupAndLocalDeliverySettings from "./InstorePickupAndLocalDeliverySettings";

const LocationForm = (props) => {
    const dispatch = useDispatch();
    const { alertMessageType } = useSelector((state) => state.app);
    const {
        locationDetail,
        setLocationDetail,
        city,
        setCity,
        handleChange,
        handleSubmit,
        getGoogleLocation,
    } = props;

    const handleLocationSpecificChange = (value, index) => {
        let locationSpecificData = locationDetail?.location_specific_data?.map(
            (item, itemIndex) => {
                if (itemIndex == index) {
                    item.account_number = value;
                }
                return item;
            }
        );
        setLocationDetail({
            ...locationDetail,
            location_specific_data: locationSpecificData,
        });
    };

    return (
        <div>
            <ModalWrapper
                title="Location"
                large={true}
                footer={false}
                type="LOCATION_MODAL"
            >
                <Modal.Section>
                    {locationDetail !== null ? (
                        <Form
                            preventDefault={true}
                            onSubmit={() => handleSubmit(false)}
                            noValidate={false}
                            implicitSubmit={false}
                        >
                            <Layout>
                                <Layout.AnnotatedSection
                                    title={
                                        locationDetail.location_type === 1
                                            ? "Warehouse"
                                            : "Dropship"
                                    }
                                    description="Shopify and your customers will use this information to contact you."
                                >
                                    <FormLayout>
                                        <TextField
                                            label="Nickname"
                                            value={locationDetail.nickname}
                                            onChange={(value) =>
                                                handleChange(value, "nickname")
                                            }
                                            maxLength={50}
                                            autoFocus
                                        />

                                        <TextField
                                            label="Address"
                                            value={locationDetail.address}
                                            onChange={(value) =>
                                                handleChange(value, "address")
                                            }
                                            maxLength={50}
                                        />

                                        <TextField
                                            label="Apartment"
                                            value={locationDetail.apartment}
                                            onChange={(value) =>
                                                handleChange(value, "apartment")
                                            }
                                            maxLength={90}
                                        />

                                        <TextField
                                            label="Postal code"
                                            id="zip_code"
                                            value={locationDetail.zip_code}
                                            onChange={(value) => {
                                                handleChange(value, "zip_code");
                                                getGoogleLocation(value);
                                            }}
                                            maxLength={50}
                                        />

                                        {Array.isArray(locationDetail?.city) ? (
                                            <Select
                                                options={locationDetail.city}
                                                value={
                                                    city ??
                                                    locationDetail.city[0]
                                                }
                                                onChange={(option) =>
                                                    setCity(option)
                                                }
                                                label="City"
                                            />
                                        ) : (
                                            <TextField
                                                label="City"
                                                value={locationDetail.city}
                                                onChange={(val) => {
                                                    handleChange(val, "city");
                                                    setCity("");
                                                }}
                                                maxLength={50}
                                            />
                                        )}

                                        <TextField
                                            label="State"
                                            maxLength={2}
                                            value={locationDetail.state}
                                            onChange={(val) =>
                                                handleChange(val, "state")
                                            }
                                        />
                                        <TextField
                                            label="Country"
                                            maxLength={2}
                                            value={locationDetail.country}
                                            onChange={(val) =>
                                                handleChange(val, "country")
                                            }
                                        />

                                        {/* Here are the location specific fields of the carriers */}
                                        {locationDetail?.location_specific_data?.map(
                                            (field, index) => {
                                                if (field.show_field) {
                                                    if (
                                                        (field.match_zip &&
                                                            field.zip !==
                                                                locationDetail.zip_code) ||
                                                        !field.match_zip
                                                    )
                                                        return (
                                                            <TextField
                                                                label={
                                                                    field.label
                                                                }
                                                                maxLength={50}
                                                                value={
                                                                    field?.account_number
                                                                }
                                                                key={index}
                                                                onChange={(
                                                                    val
                                                                ) =>
                                                                    handleLocationSpecificChange(
                                                                        val,
                                                                        index
                                                                    )
                                                                }
                                                            />
                                                        );
                                                }
                                            }
                                        )}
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

export default LocationForm;
