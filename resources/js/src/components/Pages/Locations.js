import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Loading, Page } from "@shopify/polaris";
import PageSkeleton from "../../components/PageSkeleton";
import {
    getLocations,
    getGoogleResponse,
    saveLocation,
    dispatchAlert,
} from "../../Actions/Locations";
import { DisplayLocations } from "../../components/Table";
import LocationForm from "../../components/LocationForm";
import axios from "../../index";
import LocationModals from "../../components/LocationModals";
import STATES from "../../Constants/states";
import instance from "../../index";
import { DisplayShopifyLocations } from "../DisplayShopifyLocations";

const Locations = () => {
    const [locationDetail, setLocationDetail] = useState(STATES.locations);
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

    const editLocation = useCallback(
        async (location_id) => {
            try {
                setLocationDetail(null);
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
    const editShopifyLocation = useCallback(
        async (location_id) => {
            try {
                setLocationDetail(null);
                const { data } = await axios.get("/get_shopify_location", {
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
        (e) => {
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

            if (
                !zip_code?.length ||
                !ld_city?.length ||
                !state?.length ||
                !country?.length
            ) {
                dispatchErrors(
                    true,
                    "Zip, city, state and country are required fields.",
                    "error"
                );
                return;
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

            const data =
                city.length > 0
                    ? { ...updatedLocationDetails, city }
                    : updatedLocationDetails;
            dispatch(saveLocation(shopOrigin, data));
        },
        [locationDetail, city, dispatch, shopOrigin, dispatchErrors]
    );

    return warehouses && dropships && !accountSpecificLocationsloading ? (
        <Page>
            {useLocationType == 1 && (
                <>
                    <DisplayLocations
                        title="Warehouse Locations"
                        data={warehouses}
                        setLocationType={setLocationDetail}
                        editLocation={editLocation}
                    />
                    <br />
                    <br />
                    <DisplayLocations
                        title="Drop ship Locations"
                        data={dropships}
                        setLocationType={setLocationDetail}
                        editShopifyLocation={editShopifyLocation}
                    />
                </>
            )}

            {useLocationType == 2 && (
                <>
                    <DisplayShopifyLocations
                        title="Shopify Locations"
                        data={shopifyLocations}
                        setLocationType={setLocationDetail}
                        editLocation={editLocation}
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
            />

            <LocationModals />
        </Page>
    ) : (
        <PageSkeleton>
            <Loading />
        </PageSkeleton>
    );
};

export default Locations;
