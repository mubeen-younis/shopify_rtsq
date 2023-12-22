import axios from "../index";
// import { boxSizes } from 'Dummy Data/data'
import { dispatchAlert, toggleModalDisplay } from "./Locations";
import { appBridgeRedirect } from "../utils/appBridge";

export const getBoxSizes = (store_url) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, null, "loading"));

        const { data } = await axios.get("get_store_boxes_and_sbs_details", {
            params: {
                store_url,
            },
        });

        if (!data.error) {
            dispatch({
                type: "GET_BOX_SIZES",
                payload: data.data,
            });
        }

        dispatch(
            dispatchAlert(
                data.error,
                data.messsage,
                data.error ? "error" : "success"
            )
        );
    } catch (err) {
        dispatch(dispatchAlert(false, "", null));

        dispatch({
            type: "GET_BOX_SIZES",
            payload: {},
        });
    }
};

export const saveBoxSizesSettings =
    (settings, store_url, host) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));

            let sbs_details = {
                status: settings.status,
                capped_amount: settings.capped_amount,
                notification_email_address: settings.notification_email_address,
                store_url,
                opt_mode: settings?.opt_mode,
                sbs_disabled_mode: settings?.sbs_disabled_mode,
            };

            const { data } = await axios.post(
                "add_or_update_sbs_settings",
                sbs_details
            );

            if (!data.error) {
                dispatch({
                    type: "SAVE_BOX_SIZES_SETTINGS",
                    payload: settings,
                });

                const url = data?.data?.update_capped_amount_url;

                if (url) {
                    setTimeout(() => {
                        if (window.top === window.self) {
                            window.location.assign(url);
                        } else {
                            appBridgeRedirect(
                                { shop: store_url, host },
                                "REMOTE",
                                url
                            );
                        }
                    }, 1000);
                } else {
                    dispatch(dispatchAlert(true, data.message, "success"));
                }
            } else {
                dispatch(dispatchAlert(data.error, data.message, "error"));
            }
        } catch (err) {
            dispatch(dispatchAlert(false, null, null));
        }
    };

export const addBoxSize = (box_size, store_url) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, null, "loading"));

        delete box_size["quantity"];
        delete box_size["product_id"];

        if (box_size["uuid"]) {
            box_size["box_uuid"] = box_size["uuid"];
            delete box_size["uuid"];
        }

        const { data } = await axios.post("add_or_update_box", {
            ...box_size,
            store_url,
        });

        if (!data.error) {
            if (data?.data?.save === 1) {
                dispatch({
                    type: "ADD_BOX_SIZE",
                    payload: {
                        ...box_size,
                        uuid: data?.data?.installed_provider_uuid,
                    },
                });
            } else {
                dispatch({
                    type: "UPDATE_BOX_SIZE",
                    payload: {
                        box_size: {
                            ...box_size,
                            uuid: data?.data?.installed_provider_uuid,
                        },
                        id: data?.data?.installed_provider_uuid,
                        type: "boxSizeBoxes",
                    },
                });
            }

            dispatch(toggleModalDisplay(false, ""));
        }

        dispatch(
            dispatchAlert(true, data.message, data.error ? "error" : "success")
        );
    } catch (err) {
        console.error(err);
        dispatch(dispatchAlert(false, null, null));
    }
};

export const deleteBoxSize =
    ({ id, type }, store_url) =>
    async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));

            const { data } = await axios.post("delete_box", {
                box_uuid: id,
                store_url,
            });

            if (!data.error) {
                dispatch({
                    type: "REMOVE_BOX_SIZE",
                    payload: { id, type },
                });
                dispatch(toggleModalDisplay(false, ""));
            }

            dispatch(
                dispatchAlert(
                    true,
                    data.message,
                    data.error ? "error" : "success"
                )
            );
        } catch (err) {
            console.error(err);
            dispatch(dispatchAlert(false, "", null));
        }
    };

export const updateBoxSize = (box_size, store_url) => async (dispatch) => {
    try {
    } catch (err) {
        console.error(err);
    }
};

export const toggleBoxSizeAvailability =
    (box_uuid, available, store_url) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));

            const { data } = await axios.post("update_box_status", {
                box_uuid,
                available,
                store_url,
            });

            if (!data.error) {
                dispatch({
                    type: "TOGGLE_BOX_SIZE_AVAILABILITY",
                    payload: {
                        id: box_uuid,
                        available,
                    },
                });
            }

            dispatch(
                dispatchAlert(
                    true,
                    data.message,
                    data.error ? "error" : "success"
                )
            );
        } catch (err) {
            dispatch(dispatchAlert(false, null, "error"));
        }
    };

export const addProductBoxSize =
    (box_size, product_id, store_url) => async (dispatch) => {
        try {
            delete box_size["box_type_id"];
            delete box_size["box_weight"];
            delete box_size["available"];

            dispatch(dispatchAlert(false, null, "loading"));

            if (box_size["uuid"]) {
                box_size["box_uuid"] = box_size["uuid"];
                delete box_size["uuid"];
            }

            const { data } = await axios.post("add_or_update_box", {
                ...box_size,
                product_id,
                store_url,
            });

            if (!data.error) {
                if (data?.data?.save === 1) {
                    dispatch({
                        type: "ADD_PRODUCT_BOX_SIZE",
                        payload: {
                            box_size: {
                                ...box_size,
                                uuid: data?.data?.installed_provider_uuid,
                            },
                            product_id,
                        },
                    });
                } else {
                    dispatch({
                        type: "UPDATE_BOX_SIZE",
                        payload: {
                            box_size: {
                                ...box_size,
                                uuid: data?.data?.installed_provider_uuid,
                            },
                            product_id,
                            id: data?.data?.installed_provider_uuid,
                            type: "productBoxes",
                        },
                    });
                }
                dispatch(toggleModalDisplay(false, ""));
            }

            dispatch(
                dispatchAlert(
                    true,
                    data.message,
                    data.error ? "error" : "success"
                )
            );
        } catch (err) {
            console.error(err);
            dispatch(dispatchAlert(false, null, null));
        }
    };
