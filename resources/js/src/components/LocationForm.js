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
import ModalComponent from "../utils/ModalComponent";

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
        validationErrors,
    } = props;
    console.log("alertMessageType", alertMessageType);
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
        <ModalComponent
            title="Location"
            primaryAction={{
                content: "Save",
                onAction: () => handleSubmit(false),
                loading: alertMessageType === "loading",
            }}
            secondaryActions={[
                {
                    content: "Cancel",
                    onAction: () => dispatch(toggleModalDisplay(false, "")),
                },
            ]}
            large={true}
            type="LOCATION_MODAL"
            onClose={() => dispatch(toggleModalDisplay(false, ""))}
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
                                        value={locationDetail.nickname || ""}
                                        onChange={(value) =>
                                            handleChange(value, "nickname")
                                        }
                                        maxLength={50}
                                        showCharacterCount
                                        autoFocus
                                    />

                                    <TextField
                                        label="Address"
                                        value={locationDetail.address || ""}
                                        onChange={(value) =>
                                            handleChange(value, "address")
                                        }
                                        maxLength={50}
                                        showCharacterCount
                                    />

                                    <TextField
                                        label="Apartment"
                                        value={locationDetail.apartment || ""}
                                        onChange={(value) =>
                                            handleChange(value, "apartment")
                                        }
                                        maxLength={50}
                                        showCharacterCount
                                    />

                                    <TextField
                                        label="Postal code"
                                        id="zip_code"
                                        value={locationDetail.zip_code || ""}
                                        onChange={(value) => {
                                            handleChange(value, "zip_code");
                                            getGoogleLocation(value);
                                        }}
                                        maxLength={10}
                                        showCharacterCount
                                        error={
                                            validationErrors?.zip_code
                                                ? validationErrors?.zip_code
                                                : false
                                        }
                                        requiredIndicator
                                    />

                                    {Array.isArray(locationDetail?.city) ? (
                                        <Select
                                            options={locationDetail.city}
                                            value={
                                                city ?? locationDetail.city[0]
                                            }
                                            onChange={(option) =>
                                                setCity(option)
                                            }
                                            label="City"
                                            error={
                                                validationErrors?.city
                                                    ? validationErrors?.city
                                                    : false
                                            }
                                            requiredIndicator
                                        />
                                    ) : (
                                        <TextField
                                            label="City"
                                            value={locationDetail.city || ""}
                                            onChange={(val) => {
                                                handleChange(val, "city");
                                                setCity("");
                                            }}
                                            maxLength={30}
                                            showCharacterCount
                                            error={
                                                validationErrors?.city
                                                    ? validationErrors?.city
                                                    : false
                                            }
                                            requiredIndicator
                                        />
                                    )}

                                    <TextField
                                        label="State"
                                        maxLength={2}
                                        showCharacterCount
                                        value={locationDetail.state || ""}
                                        onChange={(val) =>
                                            handleChange(val, "state")
                                        }
                                        error={
                                            validationErrors?.state
                                                ? validationErrors?.state
                                                : false
                                        }
                                        requiredIndicator
                                    />
                                    <TextField
                                        label="Country"
                                        maxLength={2}
                                        showCharacterCount
                                        value={locationDetail.country || ""}
                                        onChange={(val) =>
                                            handleChange(val, "country")
                                        }
                                        error={
                                            validationErrors?.country
                                                ? validationErrors?.country
                                                : false
                                        }
                                        requiredIndicator
                                    />

                                    {/* Here are the location-specific fields of the carriers */}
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
                                                            label={field.label}
                                                            maxLength={50}
                                                            showCharacterCount
                                                            value={
                                                                field?.account_number ||
                                                                ""
                                                            }
                                                            key={index}
                                                            onChange={(val) =>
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
                        </Layout>
                    </Form>
                ) : (
                    <div style={{ textAlign: "center" }}>
                        <Spinner />
                    </div>
                )}
            </Modal.Section>
        </ModalComponent>
    );
};

export default LocationForm;
