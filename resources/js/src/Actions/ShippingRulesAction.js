import axios from "../index";
// import { boxSizes } from 'Dummy Data/data'
import { dispatchAlert, toggleModalDisplay } from "./Locations";
import { appBridgeRedirect } from "../utils/appBridge";

export const getShippingRules = (store_url) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, null, "loading"));

        const { data } = await axios.get("get_store_shipping_rules", {
            params: {
                store_url,
            },
        });

        if (!data.error) {
            dispatch({
                type: "GET_SHIPPING_RULES",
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
            type: "GET_SHIPPING_RULES",
            payload: {},
        });
    }
};

export const addShippingRules =
    (shipping_rule, store_url) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));

            if (shipping_rule["uuid"]) {
                shipping_rule["shipping_rule_uuid"] = shipping_rule["uuid"];
                delete shipping_rule["uuid"];
            }

            const { data } = await axios.post("add_or_update_shipping_rule", {
                ...shipping_rule,
                store_url,
            });
            console.log("data?.data?", data?.data);
            if (!data.error) {
                if (data?.data?.save === 1) {
                    dispatch({
                        type: "ADD_SHIPPING_RULE",
                        payload: {
                            ...shipping_rule,
                            uuid: data?.data?.shipping_rule_uuid,
                        },
                    });
                } else {
                    dispatch({
                        type: "UPDATE_SHIPPING_RULE",
                        payload: {
                            shipping_rule: {
                                ...shipping_rule,
                                uuid: data?.data?.shipping_rule_uuid,
                            },
                            id: data?.data?.shipping_rule_uuid,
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

export const deleteShippingRules =
    ({ id }, store_url) =>
    async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));

            const { data } = await axios.post("delete_shipping_rule", {
                shippingRule_uuid: id,
                store_url,
            });

            if (!data.error) {
                dispatch({
                    type: "REMOVE_SHIPPING_RULE",
                    payload: { id },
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

export const toggleShippingRulesAvailability =
    (shippingRule_uuid, available, store_url) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, null, "loading"));

            const { data } = await axios.post("update_shipping_rule_status", {
                shippingRule_uuid,
                available,
                store_url,
            });

            if (!data.error) {
                dispatch({
                    type: "TOGGLE_SHIPPING_RULE_AVAILABILITY",
                    payload: {
                        id: shippingRule_uuid,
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
