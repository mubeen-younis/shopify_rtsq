import { dispatchAlert, toggleModalDisplay } from "./Locations";
import axios from "../index";

/**
 * Fetch Providers List
 */
export const getProviders = () => async (dispatch) => {
    try {
        const res = await axios.get("/get_providers");

        dispatch({
            type: "GET_PROVIDERS",
            payload: res.data,
        });
    } catch (err) {
        dispatch({
            type: "GET_PROVIDERS",
            payload: [],
        });
    }
};

/**
 * Fetch Installed Providers List
 */
export const getInstalledProviders = (store_url) => async (dispatch) => {
    try {
        const res = await axios.get(
            `/get_store_providers?store_url=${store_url}`
        );

        dispatch({
            type: "GET_INSTALLED_PROVIDERS",
            payload: res.data,
        });
    } catch (err) {}
};

/**
 * Fetch Provider Connection Settings
 * @param {Number} installed_provider_id
 */
export const getProviderConnectionSettings = (uuid) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, null, "loading"));
        dispatch({
            type: "GET_PROVIDER_CONNECTION_SETTINGS",
            payload: null,
        });

        const res = await axios.get(
            `/get_provider_conn_sett?installed_provider_id=${uuid}`
        );

        dispatch(dispatchAlert(false, null, ""));

        dispatch({
            type: "GET_PROVIDER_CONNECTION_SETTINGS",
            payload: res.data?.data?.length === 0 ? {} : res.data,
        });
    } catch (err) {
        dispatch({
            type: "GET_PROVIDER_CONNECTION_SETTINGS",
            payload: {},
        });
    }
};

export const saveProviderConnectionSettings =
    (settings, route) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));

            const res = await axios.post(`/save_conn_sett/${route}`, settings);

            if (!res.data?.error) {
                if (res.data?.data?.save === 0) {
                    dispatch({
                        type: "UPDATE_PROVIDER_CONNECTION_SETTINGS",
                        payload: res.data?.data?.installed_provider,
                    });
                } else if (res.data?.data?.save === 1) {
                    dispatch({
                        type: "ADD_NEW_PROVIDER",
                        payload: res.data?.data?.installed_provider,
                    });
                }

                if (!settings.testType || settings.testType === null) {
                    dispatch(toggleModalDisplay(false, ""));
                }
            }

            const msg = res.data?.message + "";
            dispatch({
                type: "ALERT_MESSAGE",
                payload: {
                    alertMessage:
                        msg === "invalid credentials"
                            ? "Invalid credentials"
                            : msg.charAt(0).toUpperCase() + msg.slice(1),
                    showAlertMessage: true,
                    alertMessageType: res.data?.error ? "error" : "success",
                    saveType: res.data?.data?.type === 1 ? "test" : null,
                },
            });
        } catch (err) {
            dispatch(dispatchAlert(false, null, null));
        }
    };

export const updateInstalledProviderStatus =
    (id, status, store_url) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));

            const res = await axios.post(`/update_ins_prov_status`, {
                installed_provider_id: id,
                status,
                store_url,
            });

            if (!res.data.error) {
                dispatch({
                    type: "UPDATE_PROVIDER_STATUS",
                    payload: id,
                });
            }

            dispatch(
                dispatchAlert(
                    true,
                    res.data?.error
                        ? res.data?.message
                        : `${res.data?.message}`,
                    res.data?.error ? "error" : "success"
                )
            );
        } catch (err) {
            dispatch({
                type: "UPDATE_PROVIDER_STATUS",
                payload: null,
            });
            dispatch(dispatchAlert(false, "", null));
        }
    };

export const getProviderQuoteSettings =
    (q_uuid, route, store_url) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));
            dispatch({
                type: "GET_PROVIDER_QUOTE_SETTINGS",
                payload: null,
            });

            const { data } = await axios.get(`/get_quote_sett/${route}`, {
                params: {
                    installed_provider_id: q_uuid ?? "",
                    store_url,
                },
            });

            dispatch(dispatchAlert(false, null, ""));
            dispatch({
                type: "GET_PROVIDER_QUOTE_SETTINGS",
                payload:
                    data?.data?.length === 0 ? {} : data?.data?.quote_settings,
            });

            dispatch({
                type: "ALERT_MESSAGE",
                payload: {
                    alertMessage: data?.message,
                    showAlertMessage: data?.message?.length > 0 ? false : false,
                    alertMessageType:
                        data?.message?.length > 0 ? "error" : "success",
                },
            });
        } catch (err) {
            dispatch({
                type: "GET_PROVIDER_QUOTE_SETTINGS",
                payload: null,
            });
        }
    };

export const saveProviderQuoteSettings =
    (settings, route) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, "save quote settings", "loading"));

            const res = await axios.post(`/save_quote_sett/${route}`, settings);

            if (!res.data?.error) {
                dispatch({
                    type: "SET_PROVIDER_QUOTE_SETTINGS",
                    payload: settings,
                });
            }

            dispatch(dispatchAlert(true, res.data?.message, res.data?.error));
        } catch (err) {
            dispatch({
                type: "SET_PROVIDER_QUOTE_SETTINGS",
                payload: {},
            });
            dispatch(dispatchAlert(false, null, null));
        }
    };
