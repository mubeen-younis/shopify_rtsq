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

                                {/* <Layout.AnnotatedSection
                                    title="In-store pick up"
                                    description="Shopify and your customers will use this information to contact you."
                                >
                                    <FormLayout>
                                        <Checkbox
                                            label="Enable in-store pick up"
                                            checked={
                                                locationDetail.instore_pickup
                                            }
                                            onChange={(val) =>
                                                handleChange(
                                                    val,
                                                    "instore_pickup"
                                                )
                                            }
                                        />
                                        <TextField
                                            label="Offer if address is within (miles)"
                                            type="text"
                                            maxLength={6}
                                            min={1}
                                            value={
                                                locationDetail
                                                    .instore_pickup_data.miles
                                            }
                                            onChange={(val) => {
                                                if (
                                                    val.length < 7 &&
                                                    nonNegaiveValue(val)
                                                ) {
                                                    setLocationDetail({
                                                        ...locationDetail,
                                                        instore_pickup_data: {
                                                            ...locationDetail.instore_pickup_data,
                                                            miles: val,
                                                        },
                                                    });
                                                }
                                            }}
                                        />

                                        <p
                                            style={{
                                                fontSize: "1.4rem",
                                                marginBottom: "-4px",
                                            }}
                                        >
                                            Offer if postal code matches
                                        </p>

                                        <div
                                            style={{
                                                borderRadius: "5px",
                                            }}
                                            className="postal_codes"
                                            onClick={setIsInputFocus}
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    border: "1px solid #ccc",
                                                    margin: "1px",
                                                    padding: "7px 8px",
                                                    borderRadius: "5px",
                                                    backgroundColor: "white",
                                                }}
                                            >
                                                {locationDetail
                                                    ?.instore_pickup_data
                                                    .postalCodes?.length >
                                                    0 && (
                                                    <Stack spacing="tight">
                                                        {locationDetail.instore_pickup_data.postalCodes.map(
                                                            (code) => (
                                                                <Tag
                                                                    key={code}
                                                                    onRemove={removeTag(
                                                                        code,
                                                                        "instore_pickup_data"
                                                                    )}
                                                                >
                                                                    {code}
                                                                </Tag>
                                                            )
                                                        )}
                                                    </Stack>
                                                )}

                                                <Stack>
                                                    <Stack.Item fill>
                                                        <input
                                                            type="text"
                                                            placeholder="Separate options with comma"
                                                            value={isTag}
                                                            ref={isInputRef}
                                                            maxLength={7}
                                                            onChange={(e) => {
                                                                addTag(
                                                                    setIsTag,
                                                                    e
                                                                        .currentTarget
                                                                        .value,
                                                                    "instore_pickup_data"
                                                                );
                                                            }}
                                                            onKeyPress={(e) => {
                                                                if (
                                                                    e.key ===
                                                                    "Enter"
                                                                ) {
                                                                    e.preventDefault();

                                                                    addTag(
                                                                        setIsTag,
                                                                        e
                                                                            .currentTarget
                                                                            .value,
                                                                        "instore_pickup_data",
                                                                        true
                                                                    );
                                                                }
                                                            }}
                                                            onBlur={() => {
                                                                if (
                                                                    isTag.length
                                                                ) {
                                                                    addTag(
                                                                        setIsTag,
                                                                        isTag,
                                                                        "instore_pickup_data",
                                                                        true
                                                                    );
                                                                }
                                                            }}
                                                            style={{
                                                                width: "100%",
                                                                border: "none",
                                                                fontSize:
                                                                    "1.4rem",
                                                                marginTop:
                                                                    locationDetail
                                                                        ?.instore_pickup_data
                                                                        ?.postalCodes
                                                                        ?.length >
                                                                    0
                                                                        ? "5px"
                                                                        : 0,
                                                                outline: "none",
                                                            }}
                                                        />
                                                    </Stack.Item>
                                                </Stack>
                                            </div>
                                        </div>

                                        <TextField
                                            label="Checkout description"
                                            value={
                                                locationDetail
                                                    .instore_pickup_data
                                                    .checkout_description
                                            }
                                            onChange={(val) =>
                                                setLocationDetail({
                                                    ...locationDetail,
                                                    instore_pickup_data: {
                                                        ...locationDetail.instore_pickup_data,
                                                        checkout_description:
                                                            val,
                                                    },
                                                })
                                            }
                                        />
                                    </FormLayout>
                                </Layout.AnnotatedSection> */}

                                {/* <Layout.AnnotatedSection
                                    title="Local Delivery"
                                    description="Shopify and your customers will use this information to contact you."
                                >
                                    <FormLayout>
                                        <Checkbox
                                            label="Enable local delivery"
                                            checked={
                                                locationDetail.local_delivery
                                            }
                                            onChange={(val) =>
                                                handleChange(
                                                    val,
                                                    "local_delivery"
                                                )
                                            }
                                        />
                                        <TextField
                                            label="Offer if address is within (miles):"
                                            type="text"
                                            maxLength={6}
                                            value={
                                                locationDetail
                                                    .local_delivery_data.miles
                                            }
                                            onChange={(val) => {
                                                if (
                                                    val.length < 7 &&
                                                    nonNegaiveValue(val)
                                                ) {
                                                    setLocationDetail({
                                                        ...locationDetail,
                                                        local_delivery_data: {
                                                            ...locationDetail.local_delivery_data,
                                                            miles: val,
                                                        },
                                                    });
                                                }
                                            }}
                                        />

                                        <p
                                            style={{
                                                fontSize: "1.4rem",
                                                marginBottom: "-4px",
                                            }}
                                        >
                                            Offer if postal code matches
                                        </p>

                                        <div
                                            style={{
                                                borderRadius: "6px",
                                            }}
                                            className="postal_codes"
                                            onClick={setLdInputFocus}
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    border: "1px solid #ccc",
                                                    margin: "1px",
                                                    padding: "7px 8px",
                                                    borderRadius: "6px",
                                                    backgroundColor: "white",
                                                }}
                                            >
                                                {locationDetail
                                                    ?.local_delivery_data
                                                    .postalCodes?.length >
                                                    0 && (
                                                    <Stack spacing="tight">
                                                        {locationDetail.local_delivery_data.postalCodes.map(
                                                            (code) => (
                                                                <Tag
                                                                    key={code}
                                                                    onRemove={removeTag(
                                                                        code,
                                                                        "local_delivery_data"
                                                                    )}
                                                                >
                                                                    {code}
                                                                </Tag>
                                                            )
                                                        )}
                                                    </Stack>
                                                )}

                                                <Stack>
                                                    <Stack.Item fill>
                                                        <input
                                                            type="text"
                                                            placeholder="Separate options with comma"
                                                            value={ldTag}
                                                            ref={ldInputRef}
                                                            maxLength={7}
                                                            onChange={(e) => {
                                                                addTag(
                                                                    setldTag,
                                                                    e
                                                                        .currentTarget
                                                                        .value,
                                                                    "local_delivery_data"
                                                                );
                                                            }}
                                                            onKeyPress={(e) => {
                                                                if (
                                                                    e.key ===
                                                                    "Enter"
                                                                ) {
                                                                    e.preventDefault();

                                                                    addTag(
                                                                        setldTag,
                                                                        e
                                                                            .currentTarget
                                                                            .value,
                                                                        "local_delivery_data",
                                                                        true
                                                                    );
                                                                }
                                                            }}
                                                            onBlur={() => {
                                                                if (
                                                                    ldTag.length
                                                                ) {
                                                                    addTag(
                                                                        setldTag,
                                                                        ldTag,
                                                                        "local_delivery_data",
                                                                        true
                                                                    );
                                                                }
                                                            }}
                                                            style={{
                                                                width: "100%",
                                                                border: "none",
                                                                fontSize:
                                                                    "1.4rem",
                                                                marginTop:
                                                                    locationDetail
                                                                        ?.local_delivery_data
                                                                        ?.postalCodes
                                                                        ?.length >
                                                                    0
                                                                        ? "5px"
                                                                        : 0,
                                                                outline: "none",
                                                            }}
                                                        />
                                                    </Stack.Item>
                                                </Stack>
                                            </div>
                                        </div>

                                        <TextField
                                            label="Checkout description"
                                            value={
                                                locationDetail
                                                    .local_delivery_data
                                                    .checkout_description
                                            }
                                            onChange={(val) =>
                                                setLocationDetail({
                                                    ...locationDetail,
                                                    local_delivery_data: {
                                                        ...locationDetail.local_delivery_data,
                                                        checkout_description:
                                                            val,
                                                    },
                                                })
                                            }
                                        />
                                        <TextField
                                            label="Local delivery fee"
                                            type="text"
                                            min={0}
                                            pattern="[0-9+.?(0-9){2}?]+$"
                                            value={
                                                locationDetail
                                                    .local_delivery_data
                                                    .local_delivery_fee
                                            }
                                            onChange={(val) => {
                                                if (
                                                    val.length < 8 &&
                                                    nonNegaiveValue(val)
                                                ) {
                                                    setLocationDetail({
                                                        ...locationDetail,
                                                        local_delivery_data: {
                                                            ...locationDetail.local_delivery_data,
                                                            local_delivery_fee:
                                                                val,
                                                        },
                                                    });
                                                }
                                            }}
                                        />
                                        <Checkbox
                                            label={sp_tool_tip}
                                            checked={
                                                locationDetail.suppress_rates
                                            }
                                            onChange={(val) =>
                                                handleChange(
                                                    val,
                                                    "suppress_rates"
                                                )
                                            }
                                        />
                                    </FormLayout>
                                </Layout.AnnotatedSection> */}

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
