import axios from "../index";

export const getGoogleResponse = (zip_code, store_url) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(true, "Searching...", "loading"));

        dispatch({
            type: "GET_GOOGLE_LOCATION_RESPONSE",
            payload: null,
        });

        const { data } = await axios.get(`/get_loc_from_zip`, {
            params: { store_url, zip_code },
        });

        if (!data.error) {
            dispatch({
                type: "GET_GOOGLE_LOCATION_RESPONSE",
                payload: data.data,
            });
            dispatch(dispatchAlert(false, "Search completed", "success"));
        } else {
            dispatch(
                dispatchAlert(
                    true,
                    data?.message || "Zero results from API",
                    "error"
                )
            );
        }
    } catch (err) {
        console.error("Error occurred:", err);
        dispatch(dispatchAlert(true, "Something went wrong", "error"));
    }
};

export const getLocations = (store_url) => async (dispatch) => {
    try {
        const { data } = await axios.get("/get_locations", {
            params: {
                store_url,
            },
        });

        if (!data?.error) {
            dispatch({
                type: "GET_LOCATIONS",
                payload: data?.data,
            });
        }
    } catch (err) {
        console.error(err);
        dispatch({
            type: "",
            payload: null,
        });
    }
};

export const updateStoreLocationSetting =
    (store_url, useLocationType) => async (dispatch) => {
        try {
            const { data } = await axios.post("/add_or_update_loc_setting", {
                store_url,
                useLocationType,
            });

            if (!data?.error) {
                dispatch({
                    type: "UPDATE_STORE_LOCATION_SETTING",
                    payload: data?.data,
                });
            }
            dispatch(dispatchAlert(true, data?.message, data?.error));
        } catch (err) {
            console.error(err);
            dispatch({
                type: "UPDATE_STORE_LOCATION_SETTING",
                payload: null,
            });
            dispatch(dispatchAlert(true, data?.message, data?.error));
        }
    };

export const saveLocation =
    (store_url, location_detail) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, "Saving...", "loading"));

            const { data } = await axios.post("/save_location", {
                store_url,
                ...location_detail,
            });

            if (
                !data?.error &&
                location_detail?.submitShopifyLocation != "shopify_location"
            ) {
                dispatch({
                    type: "SAVE_LOCATION",
                    payload: {
                        ...location_detail,
                        nickname:
                            data?.data?.nickname || location_detail?.nickname,
                        id: data?.data?.location_id,
                        uuid: data?.data?.location_id,
                    },
                });
            }

            if (!data?.error) {
                dispatch(toggleModalDisplay(false, ""));
            }

            dispatch(dispatchAlert(true, data.message, data.error));
        } catch (err) {
            console.error(err);
        }
    };

export const confirmDropshipDelete =
    (dropship_id, store_url) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));

            const { data } = await axios.post("dropship_confirmation", {
                dropship_id,
                store_url,
            });

            if (data.error) {
                dispatch(dispatchAlert(false, data.message, null));
                dispatch(
                    toggleModalDisplay("open", "DROPSHIP_DELETE", dropship_id)
                );
            } else {
                dispatch(dispatchAlert(false, null, null));
                dispatch(
                    toggleModalDisplay(true, "CONFIRM_DELETE", dropship_id)
                );
            }
        } catch (err) {
            console.error(err);
        }
    };

export const deleteLocation = (id, store_url) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, null, "loading"));

        const { data } = await axios.post(`/delete_location`, {
            location_id: id,
            store_url,
        });

        if (!data.error) {
            dispatch({
                type: "DELETE_LOCATION",
                payload: id,
            });

            dispatch(toggleModalDisplay(false, ""));
        }

        dispatch(dispatchAlert(true, data.message, data.error));
    } catch (err) {
        console.error(err);
    }
};

export const toggleModalDisplay = (flag, type, id = null) => {
    return {
        type: "TOGGLE_MODAL",
        payload: {
            open: flag,
            type,
            id,
        },
    };
};

export const dispatchAlert = (showAlert, message, alertType) => {
    console.log("alertType", alertType);
    return {
        type: "ALERT_MESSAGE",
        payload: {
            showAlertMessage: showAlert,
            alertMessage: message,
            alertMessageType:
                alertType === "loading"
                    ? "loading"
                    : alertType === "error"
                    ? "error"
                    : "success",
        },
    };
};
