import { memo, useCallback, useEffect } from "react";
import {
    Layout,
    FormLayout,
    TextField,
    Checkbox,
    RadioButton,
    LegacyCard,
    LegacyStack,
} from "@shopify/polaris";
import LiftGate from "./../../../components/LiftGate";
import { nonNegaiveValue } from "../../../utils/helper";
import DividerLine from "../../DividerLine";
import InsideDelivery from "../../InsideDelivery";
import DeliveryEstimateOptions from "../../DeliveryEstimateOptions";
import CutOffTime from "../../CutOffTime";

const polarisSettings = {
    delivery_estimate_options: 1,
    order_cut_off_time: "",
    all_week_days_select: true,
    week_days: [1, 2, 3, 4, 5],
    inside_delivery_as_option: false,
};

function Settings({ state, setQuoteSettingsState, handleChange, id }) {
    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...polarisSettings,
            ...prevState,
        }));
    }, [setQuoteSettingsState]);

    return (
        <>
            <DeliveryEstimateOptions
                state={state}
                handleChange={handleChange}
            />
            <CutOffTime
                state={state}
                handleChange={handleChange}
                setQuoteSettingsState={setQuoteSettingsState}
            />

            <LiftGate state={state} handleChange={handleChange} />
            <InsideDelivery state={state} handleChange={handleChange} />
            <DividerLine />
        </>
    );
}

export default memo(Settings);
