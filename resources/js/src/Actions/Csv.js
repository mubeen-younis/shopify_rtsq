import axios from "../index";
import { dispatchAlert, toggleModalDisplay } from "./Locations";

export const exportProducts =
    (reciever_email, store_url) => async (dispatch) => {
        try {
            dispatch(dispatchAlert(false, "", "loading"));

            const { data } = await axios.post("export_products", {
                reciever_email,
                store_url,
            });

            if (!data.error) {
                dispatch(toggleModalDisplay(false, null));
            }

            dispatch(
                dispatchAlert(
                    true,
                    data.message,
                    data.error ? "error" : "success"
                )
            );
        } catch (err) {
            console.error({ ...err });
            dispatch(dispatchAlert(true, "Something went wrong", "error"));
        }
    };

export const importProducts = (reqData) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, "importing products...", "loading"));

        const { data } = await axios.post("upload_csv_get_headers", reqData);

        if (!data.error) {
            dispatch({
                type: "GET_CSV_DATA",
                payload: data.data,
            });
        }

        dispatch(
            dispatchAlert(
                data.error,
                data.error ? data.message : "",
                data.error ? "error" : "success"
            )
        );
    } catch (err) {
        console.error(err);
        dispatch(
            dispatchAlert(true, "Something went wrong! try again.", "error")
        );
    }
};

export const saveCSVMappings = (reqData) => async (dispatch) => {
    try {
        dispatch(dispatchAlert(false, "importing products...", "loading"));

        const { data } = await axios.post("save_csv_mappings", reqData);

        if (!data.error) {
            dispatch({
                type: "GET_CSV_DATA",
                payload: null,
            });

            dispatch(toggleModalDisplay(false, null));
        }

        dispatch(
            dispatchAlert(true, data.message, data.error ? "error" : "success")
        );
    } catch (err) {
        console.error(err);
        dispatch(dispatchAlert(false, null, null));
    }
};
