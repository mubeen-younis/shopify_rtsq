import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    FormLayout,
    Loading,
    Page,
    Select,
    Layout,
    SkeletonBodyText,
    SkeletonText,
    SkeletonPage,
    Card,
    BlockStack,
    SkeletonDisplayText,
    TextContainer,
} from "@shopify/polaris";
import {
    getLocations,
    getGoogleResponse,
    saveLocation,
    dispatchAlert,
    updateStoreLocationSetting,
} from "../../Actions/Locations";
import { DisplayLocations } from "../../components/Table";
import LocationForm from "../../components/LocationForm";
import axios from "../../index";
import LocationModals from "../../components/LocationModals";
import STATES from "../../Constants/states";
import instance from "../../index";
import { DisplayShopifyLocations } from "../DisplayShopifyLocations";
import LocationFormShopify from "../LocationFormShopify";
import AppBridgeLoaderComponent from "../../utils/AppBridgeLoaderComponent";

const Locations = () => {
    const [locationDetail, setLocationDetail] = useState(STATES.locations);
    const [errors, setErrors] = useState({});
    const [
        accountSpecificLocationsloading,
        setAccountSpecificLocationsloading,
    ] = useState(true);

    const [getLocationOn, setGetLocationOn] = useState(false);
    const [city, setCity] = useState("");

    const dispatch = useDispatch();
    const {
        shopOrigin,
        warehouses,
        dropships,
        useLocationType,
        shopifyLocations,
        googleLocationResponse,
        alertMessageType,
        showAlertMessage,
        alertMessage,
    } = useSelector((state) => state.app);

    useEffect(() => {
        if (!warehouses || !dropships || !shopifyLocations) {
            dispatch(getLocations(shopOrigin));
        }
        getAccountSpecificFields();
    }, [dispatch, shopOrigin, warehouses, dropships, shopifyLocations]);

    const getAccountSpecificFields = async () => {
        try {
            const { data } = await instance.get(
                "/get_location_specific_fields",
                {
                    params: {
                        store_url: shopOrigin,
                    },
                }
            );
            setAccountSpecificLocationsloading(false);
            if (!data.error) {
                setLocationDetail((prevState) => ({
                    ...prevState,
                    location_specific_data:
                        data?.data?.location_specific_data || [],
                }));
            }
        } catch (err) {
            setAccountSpecificLocationsloading(false);
        }
    };

    const handleChange = useCallback((value, name) => {
        setLocationDetail((prevState) => ({
            ...prevState,
            [name]: value,
        }));

        // Reset the error for the field when the user starts typing
        setErrors((prevState) => ({
            ...prevState,
            [name]: "",
        }));
    }, []);

    const getGoogleLocation = (zip_code) => {
        if (zip_code.length > 4) {
            dispatch(getGoogleResponse(zip_code, shopOrigin));

            setLocationDetail((prevState) => ({
                ...prevState,
                city: "",
                state: "",
                country: "",
            }));
            setGetLocationOn(true);
        }
    };

    useEffect(() => {
        if (
            alertMessageType !== "loading" &&
            googleLocationResponse &&
            getLocationOn
        ) {
            let city = "";

            if (googleLocationResponse?.city?.length > 1) {
                city = googleLocationResponse.city;
                setCity(googleLocationResponse.city[0]);
            } else {
                city = googleLocationResponse.city[0];
                setCity("");
            }

            setLocationDetail({
                ...locationDetail,
                city,
                state: googleLocationResponse.state,
                country: googleLocationResponse.country,
            });
            setGetLocationOn(false);
        }

        if (
            showAlertMessage &&
            alertMessageType === "error" &&
            alertMessage.includes("Zero") &&
            getLocationOn
        ) {
            setLocationDetail({
                ...locationDetail,
                city: "",
                state: "",
                country: "",
            });
            setGetLocationOn(false);
        }
    }, [showAlertMessage, alertMessageType]);

    const editLocation = useCallback(
        async (location_id) => {
            try {
                setLocationDetail(null);
                setErrors({});
                const { data } = await axios.get("/get_location", {
                    params: {
                        location_id,
                        store_url: shopOrigin,
                    },
                });

                if (!data.error) {
                    const {
                        nickname,
                        address,
                        apartment,
                        zip_code,
                        city,
                        state,
                        country,
                        type,
                        additionals,
                        uuid,
                        location_specific_data,
                    } = data?.data?.location;
                    const {
                        instore_pickup,
                        instore_pickup_data,
                        local_delivery,
                        local_delivery_data,
                        suppress_rates,
                    } = JSON.parse(additionals);

                    let is_codes = [],
                        ld_codes = [];

                    if (instore_pickup_data.postalCodes?.length) {
                        if (!instore_pickup_data.postalCodes.includes(",")) {
                            is_codes.push(instore_pickup_data.postalCodes);
                        } else {
                            is_codes = [
                                ...instore_pickup_data.postalCodes.split(","),
                            ];
                        }
                    }

                    if (local_delivery_data.postalCodes?.length) {
                        if (!local_delivery_data.postalCodes.includes(",")) {
                            ld_codes.push(local_delivery_data.postalCodes);
                        } else {
                            ld_codes = [
                                ...local_delivery_data.postalCodes.split(","),
                            ];
                        }
                    }

                    setLocationDetail({
                        nickname: nickname ?? "",
                        address: address ?? "",
                        apartment: apartment ?? "",
                        zip_code: zip_code ?? "",
                        city: city ?? "",
                        state: state ?? "",
                        country: country ?? "",
                        location_type: type,
                        instore_pickup: instore_pickup ?? false,
                        instore_pickup_data: instore_pickup_data
                            ? { ...instore_pickup_data, postalCodes: is_codes }
                            : STATES.locations.instore_pickup_data,
                        local_delivery: local_delivery ?? false,
                        local_delivery_data: local_delivery_data
                            ? { ...local_delivery_data, postalCodes: ld_codes }
                            : STATES.locations.local_delivery_data,
                        location_specific_data: location_specific_data,
                        suppress_rates: suppress_rates ?? false,
                        location_id: uuid,
                        uuid,
                    });
                }
            } catch (err) {
                console.error(err);
            }
        },
        [shopOrigin]
    );

    // Here location ID is shopify location ID
    const editShopifyLocation = useCallback(
        async (location_id) => {
            try {
                setLocationDetail(null);
                setErrors({});
                const { data } = await axios.get("/get_shopify_location", {
                    params: {
                        location_id,
                        store_url: shopOrigin,
                    },
                });

                console.log("data", data);

                if (!data.error) {
                    const {
                        name,
                        address1,
                        address2,
                        zip,
                        city,
                        province_code,
                        country_code,
                        additionals,
                    } = data?.data?.location;

                    const {
                        instore_pickup,
                        instore_pickup_data,
                        local_delivery,
                        local_delivery_data,
                        suppress_rates,
                    } = JSON.parse(additionals);

                    let is_codes = [],
                        ld_codes = [];

                    if (instore_pickup_data?.postalCodes?.length) {
                        if (!instore_pickup_data.postalCodes.includes(",")) {
                            is_codes.push(instore_pickup_data.postalCodes);
                        } else {
                            is_codes = [
                                ...instore_pickup_data.postalCodes.split(","),
                            ];
                        }
                    }

                    if (local_delivery_data?.postalCodes?.length) {
                        if (!local_delivery_data.postalCodes.includes(",")) {
                            ld_codes.push(local_delivery_data.postalCodes);
                        } else {
                            ld_codes = [
                                ...local_delivery_data.postalCodes.split(","),
                            ];
                        }
                    }

                    setLocationDetail({
                        nickname: name ?? "",
                        address: address1 ?? "",
                        apartment: address2 ?? "",
                        zip_code: zip ?? "",
                        city: city ?? "",
                        state: province_code ?? "",
                        country: country_code ?? "",
                        instore_pickup: instore_pickup ?? false,
                        instore_pickup_data: instore_pickup_data
                            ? { ...instore_pickup_data, postalCodes: is_codes }
                            : STATES.locations.instore_pickup_data,
                        local_delivery: local_delivery ?? false,
                        local_delivery_data: local_delivery_data
                            ? { ...local_delivery_data, postalCodes: ld_codes }
                            : STATES.locations.local_delivery_data,
                        suppress_rates: suppress_rates ?? false,
                        location_id,
                    });
                }
            } catch (err) {
                console.error(err);
            }
        },
        [shopOrigin]
    );

    const dispatchErrors = useCallback(
        (sm, msg, mt) => {
            dispatch(dispatchAlert(sm, msg, mt));

            setTimeout(() => {
                dispatch(dispatchAlert(false, msg, mt));
            }, 3000);
        },
        [dispatch]
    );

    const handleSubmit = useCallback(
        (submitShopifyLocation = false) => {
            const {
                zip_code,
                city: ld_city,
                state,
                country,
                instore_pickup,
                local_delivery,
            } = locationDetail;
            const { miles: is_miles, postalCodes } =
                locationDetail.instore_pickup_data;
            const {
                miles: ld_miles,
                local_delivery_fee,
                postalCodes: ld_pc,
            } = locationDetail.local_delivery_data;

            const validationErrors = {};

            //Not Validatig city state zip if it is a shopify location
            if (!submitShopifyLocation) {
                // if (
                //     !zip_code?.length ||
                //     !ld_city?.length ||
                //     !state?.length ||
                //     !country?.length
                // ) {
                //     dispatchErrors(
                //         true,
                //         "Postal Code, city, state and country are required fields.",
                //         "error"
                //     );
                //     return;
                // }
                if (!zip_code?.length) {
                    validationErrors.zip_code =
                        "Postal code is required field.";
                }
                if (!ld_city?.length) {
                    validationErrors.city = "City is required field.";
                }
                if (!state?.length) {
                    validationErrors.state = "State is required field.";
                }
                if (!country?.length) {
                    validationErrors.country = "Country is required field.";
                }

                if (Object.keys(validationErrors).length > 0) {
                    setErrors(validationErrors);
                    return;
                }
            }

            if (instore_pickup && !is_miles?.length && !postalCodes?.length) {
                dispatchErrors(
                    true,
                    "In-store pick up is enabled. You must enter miles or postal codes.",
                    "error"
                );
                return;
            }

            if (instore_pickup && is_miles?.length > 0 && is_miles <= 0) {
                dispatchErrors(
                    true,
                    "In-store pick up miles value must be greater than 0.",
                    "error"
                );
                return;
            }

            if (local_delivery) {
                if (!ld_miles?.length && !ld_pc?.length) {
                    dispatchErrors(
                        true,
                        "Local delivery is enabled. You must enter miles or postal codes.",
                        "error"
                    );
                    return;
                }

                if (ld_miles?.length > 0 && ld_miles <= 0) {
                    dispatchErrors(
                        true,
                        "Local delivery miles value must be greater than 0.",
                        "error"
                    );
                    return;
                }

                if (!local_delivery_fee?.length) {
                    dispatchErrors(
                        true,
                        "Local delivery is enabled. You must enter local delivery fee.",
                        "error"
                    );
                    return;
                }
            }

            let is_codes = "",
                ld_codes = "";

            if (locationDetail.instore_pickup_data.postalCodes?.length === 1) {
                is_codes = locationDetail.instore_pickup_data.postalCodes[0];
            }

            if (locationDetail.instore_pickup_data.postalCodes?.length > 1) {
                is_codes =
                    locationDetail.instore_pickup_data.postalCodes.join(",");
            }

            if (locationDetail.local_delivery_data.postalCodes?.length === 1) {
                ld_codes = locationDetail.local_delivery_data.postalCodes[0];
            }

            if (locationDetail.local_delivery_data.postalCodes?.length > 1) {
                ld_codes =
                    locationDetail.local_delivery_data.postalCodes.join(",");
            }

            const updatedLocationDetails = {
                ...locationDetail,
                instore_pickup_data: {
                    ...locationDetail.instore_pickup_data,
                    postalCodes: is_codes,
                },
                local_delivery_data: {
                    ...locationDetail.local_delivery_data,
                    postalCodes: ld_codes,
                },
            };

            let data =
                city.length > 0
                    ? { ...updatedLocationDetails, city }
                    : updatedLocationDetails;

            // Added this to change the save function for shopify location in backend
            data.submitShopifyLocation = submitShopifyLocation
                ? "shopify_location"
                : "";

            dispatch(saveLocation(shopOrigin, data));
        },
        [locationDetail, city, dispatch, shopOrigin, dispatchErrors]
    );

    const options = [
        { label: "App's Warehouses and Drop ship Locations", value: 1 },
        { label: "Shopify Locations", value: 2 },
    ];

    const updateLocationSetting = (locationSetting = 1) => {
        dispatch(updateStoreLocationSetting(shopOrigin, locationSetting));
    };

    return warehouses && dropships && !accountSpecificLocationsloading ? (
        <Page>
            <Page title="Shipment Origins">
                <FormLayout>
                    <Select
                        label="How will your shipment origins be identified?"
                        options={options}
                        value={useLocationType}
                        onChange={(locationSetting) =>
                            updateLocationSetting(locationSetting)
                        }
                    />
                </FormLayout>
            </Page>

            {/* For App's Warehouses and Drop ship Locations */}
            {useLocationType == 1 && (
                <>
                    <DisplayLocations
                        title="Warehouse Locations"
                        data={warehouses}
                        setLocationType={setLocationDetail}
                        editLocation={editLocation}
                        setValidationErrors={setErrors}
                    />
                    <br />
                    <br />
                    <DisplayLocations
                        title="Drop ship Locations"
                        data={dropships}
                        setLocationType={setLocationDetail}
                        editLocation={editLocation}
                        setValidationErrors={setErrors}
                    />
                </>
            )}

            {/* For Shopify Locations */}
            {useLocationType == 2 && (
                <>
                    <DisplayShopifyLocations
                        title="Shopify Locations"
                        data={shopifyLocations}
                        setLocationType={setLocationDetail}
                        editShopifyLocation={editShopifyLocation}
                        setValidationErrors={setErrors}
                    />
                </>
            )}

            <LocationForm
                locationDetail={locationDetail}
                setLocationDetail={setLocationDetail}
                city={city}
                setCity={setCity}
                getGoogleLocation={getGoogleLocation}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                validationErrors={errors}
            />

            {/* Edit Location form for Shopify locations, instore and local delivery settings */}

            <LocationFormShopify
                locationDetail={locationDetail}
                setLocationDetail={setLocationDetail}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                validationErrors={errors}

            />

            <LocationModals />
        </Page>
    ) : (
        <>
            <SkeletonPage>
                <Layout>
                    <Layout.Section>
                        <Card sectioned>
                            <SkeletonBodyText />
                        </Card>
                    </Layout.Section>
                </Layout>
            </SkeletonPage>

            <SkeletonPage>
                <Layout>
                    <Layout.Section>
                        <BlockStack gap={400}>
                            <Card sectioned>
                                <SkeletonBodyText />
                            </Card>
                        </BlockStack>
                        <AppBridgeLoaderComponent />
                    </Layout.Section>
                </Layout>
            </SkeletonPage>
        </>
    );
};

export default Locations;
