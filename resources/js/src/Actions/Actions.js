import axios from "axios";
import instance from "../index";
import { appBridgeRedirect } from "../utils/appBridge";
import { dispatchAlert } from "./Locations";

export const redirectApp = (params) => async (dispatch) => {
    if (params?.code) {
        try {
            const res = await axios.post("/install_app", { ...params });

            dispatch({ type: "SET_STORE_CREDENTIALS", payload: params });

            // if (!res.data.error) {
            //     console.error(res.data.error);
            // }
            console.log("in redirectApp", res);

            appBridgeRedirect(params, "APP", "/");
        } catch (err) {
            console.error(err);
            appBridgeRedirect(params, "APP", "/");
        }
    }
};

export const getPlans = (store_url) => async (dispatch) => {
    try {
        const res = await instance.get(`/get_plans?store_url=${store_url}`);

        dispatch({
            type: "GET_PLANS",
            payload: res.data,
        });
    } catch (error) {
        dispatch({
            type: "GET_PLANS",
            payload: [],
        });
    }
};

export const getCarrierServiceStatus = (store_url) => async (dispatch) => {
    try {
        const res = await instance.get(
            `/is_carrier_service_registered?store_url=${store_url}`
        );
        dispatch({
            type: "REGISTER_CARRIER_SERVICE",
            payload: { status: res.data?.error, loader: false },
        });
    } catch (error) {
        dispatch({
            type: "REGISTER_CARRIER_SERVICE",
            payload: { status: true, loader: false },
        });
    }
};

export const registerCarrierService = (store_url) => async (dispatch) => {
    try {
        const res = await instance.post(`/register_carrier_service`, {
            store_url: store_url,
        });
        if (!res.data.error) {
            dispatch({
                type: "REGISTER_CARRIER_SERVICE",
                payload: { status: true, loader: false },
            });
        } else {
            dispatch({
                type: "REGISTER_CARRIER_SERVICE",
                payload: { status: false, loader: false },
            });
        }
        dispatch(
            dispatchAlert(
                res.data?.error,
                res.data?.message,
                res.data?.error ? "error" : "success"
            )
        );
    } catch (error) {
        dispatch({
            type: "REGISTER_CARRIER_SERVICE",
            payload: { status: false, loader: false },
        });
        dispatch(
            dispatchAlert(true, "Something went wrong! try again.", "error")
        );
    }
};

export const getCSVDownloadStatus = (store_url) => async (dispatch) => {
    try {
        const res = await instance.get(
            `/is_csv_download_link_exist?store_url=${store_url}`
        );
        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: res.data?.error, loader: false },
        });
    } catch (error) {
        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: false, loader: false },
        });
    }
};

export const downloadLatestCSV = (store_url, host) => async (dispatch) => {
    try {
        const res = await instance.post(`/download_csv`, {
            store_url: store_url,
        });

        if (res.data?.data?.download_url) {
            appBridgeRedirect(
                { shop: store_url, host },
                "REMOTE",
                res.data?.data?.download_url,
                true
            );
        } else {
            dispatch(
                dispatchAlert(
                    res.data?.error,
                    res.data?.message,
                    res.data?.error ? "error" : "success"
                )
            );
        }
        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: true, loader: false },
        });
    } catch (error) {
        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: true, loader: false },
        });
        dispatch(
            dispatchAlert(true, "Something went wrong! try again.", "error")
        );
    }
};

export const closeCSVDownloadAlert = (store_url) => async (dispatch) => {
    try {
        const res = await instance.post(`/close_csv_download_alert`, {
            store_url: store_url,
        });

        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: false, loader: false },
        });
    } catch (error) {
        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: false, loader: false },
        });
    }
};

export const chargePlan = (plan_id, shop, host) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, null, "loading"));

        const { data } = await instance.post("/charge_plan", {
            plan_id,
            shop,
        });

        if (!data.error) {
            dispatch(dispatchAlert(false, "", null));
            if (window.top === window.self) {
                window.location.assign(data.confirmation_url);
            } else {
                appBridgeRedirect(
                    { shop, host },
                    "REMOTE",
                    data.confirmation_url
                );
            }
        }

        dispatch(
            dispatchAlert(
                data.error,
                data.message,
                data.error ? "error" : "success"
            )
        );
    } catch (err) {
        dispatch(
            dispatchAlert(true, "Something went wrong! try again.", "error")
        );
    }
};

export const completeCharge = async (params, host) => {
    try {
        const res = await axios.post("/update_billing_status", params);
        if (!res.data.error && res.data.url) {
            window.location.assign(res.data.url);
            //appBridgeRedirect({ shop: params.shop, host }, "APP", "/");
        }
    } catch (err) {
        console.error(err);
    }
};

export const checkAppStatus = (params) => async (dispatch) => {
    try {
        if (params.session) {
            const { data } = await axios.post(
                "validate_incoming_request",
                params
            );

            if (!data.error) {
                dispatch(setAppStatus(true, "App is already installed."));
            }
        } else {
            const permissionUrl = `https://${params.shop}/admin/oauth/authorize?client_id=${process.env.MIX_REACT_APP_SHOPIFY_API_KEY}&scope=${process.env.MIX_REACT_APP_SHOPIFY_SCOPES}&redirect_uri=${process.env.MIX_REACT_APP_SHOPIFY_REDIRECT_URI}`;

            if (window.top === window.self) {
                window.location.assign(permissionUrl);
            } else {
                appBridgeRedirect(params, "REMOTE", permissionUrl);
            }
        }
    } catch (err) {
        console.error("App installation error", err);
        dispatch(setAppStatus(false, "Something went wrong!"));
    }
};

export const setAppStatus = (status, message) => {
    return {
        type: "SET_APP_STATUS",
        payload: {
            status,
            message,
        },
    };
};

export const connectFdo = (store_url, host, company_id) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, null, "loading"));

        const { data } = await instance.post("/connect_fdo", {
            store_url,
            company_id,
        });

        if (!data.error) {
            appBridgeRedirect(
                {
                    shop: store_url,
                    host,
                },
                "REMOTE",
                data.data.external_url
            );
        }

        dispatch(
            dispatchAlert(
                data.error,
                data?.message,
                data?.error ? "error" : "success"
            )
        );
    } catch (err) {
        console.error(err);
    }
};

export const setSyncProductsStatus = (store_url) => async (dispatch) => {
    try {
        const { data } = await instance.get(
            `is_eniture_app_installed?store_url=${store_url}`
        );

        if (!data.error) {
            dispatch({
                type: "SET_SYNC_PRODUCTS_STATUS",
                payload: true,
            });
        }
    } catch (err) {
        dispatch({
            type: "SET_SYNC_PRODUCTS_STATUS",
            payload: false,
        });
    }
};

export const syncProducts = (store_url, reciever_email) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, null, "loading"));

        const { data } = await instance.post("sync_products", {
            store_url,
            reciever_email,
        });
        if (!data.error) {
            dispatch({
                type: "SET_STORE_OWNER_INFO",
                payload: {
                    email: reciever_email,
                    status: data.data.status,
                },
            });
        }

        dispatch(
            dispatchAlert(true, data.message, data.error ? "error" : "success")
        );
    } catch (err) {
        dispatch(
            dispatchAlert(true, "Something went wrong! try again.", "error")
        );
    }
};

export const getStoreOwnerInfo = (store_url) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, null, "loading"));

        const { data } = await instance.get(
            `sync_status?store_url=${store_url}`
        );
        if (!data.error) {
            dispatch({
                type: "SET_STORE_OWNER_INFO",
                payload: data.data,
            });
        }

        dispatch(
            dispatchAlert(
                data.error,
                data.message,
                data.error ? "error" : "success"
            )
        );
    } catch (err) {
        dispatch(
            dispatchAlert(true, "Something went wrong! try again.", "error")
        );
    }
};
