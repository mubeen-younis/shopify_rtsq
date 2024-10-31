import { memo, useState, useEffect, useCallback } from "react";
import LiftGate from "./../../../components//LiftGate";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import {
    Checkbox,
    FormLayout,
    Layout,
    RadioButton,
    TextField,
    Card,
} from "@shopify/polaris";

import { useSelector } from "react-redux";
import AppointmentDelivery from "../../AppointmentDelivery";

const initialSettings = {
    truckload_option: "Van",
    truckload_label_as: "",
    truckload_weight_threshold: "",
    quote_ltl_above_threshold: false,
    truckload_cubic_volume_threshold: "",
    quote_ltl_above_cubic_volume_threshold: false,
};

const truckloadCarriers = ["VAN", "REFG", "FLATBED"];

function Settings(props) {
    const [loadState, setLoadState] = useState(false);
    const { state, setQuoteSettingsState, handleChange } = props;
    const { carriers, installedCarriers } = useSelector((state) => state.app);

    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...initialSettings,
            ...prevState,
        }));

        setLoadState(true);
    }, []);

    useEffect(() => {}, [carriers, installedCarriers]);

    const checkTruckLoadCarrier = useCallback(
        (carrierValue = "") => {
            let carrierEnabled = false;

            if (installedCarriers && installedCarriers?.length > 0) {
                for (const ic of installedCarriers)
                    if (ic.value === carrierValue) carrierEnabled = true;
            }

            return carrierEnabled;
        },
        [installedCarriers]
    );

    return (
        loadState && (
            <>
                <Layout.AnnotatedSection></Layout.AnnotatedSection>

                {installedCarriers &&
                    installedCarriers?.length > 0 &&
                    installedCarriers?.filter((ic) =>
                        truckloadCarriers.includes(ic.value)
                    )?.length > 0 && (
                        <Layout.AnnotatedSection title="Truckload settings">
                            <Card>
                                <FormLayout>
                                    {checkTruckLoadCarrier(
                                        truckloadCarriers[0]
                                    ) && (
                                        <RadioButton
                                            label="Van (Default)"
                                            checked={
                                                state?.truckload_option ===
                                                truckloadCarriers[0]
                                            }
                                            onChange={() =>
                                                handleChange(
                                                    truckloadCarriers[0],
                                                    "truckload_option"
                                                )
                                            }
                                        />
                                    )}

                                    {checkTruckLoadCarrier(
                                        truckloadCarriers[1]
                                    ) && (
                                        <RadioButton
                                            label="Refrigerated"
                                            checked={
                                                state?.truckload_option ===
                                                truckloadCarriers[1]
                                            }
                                            onChange={() =>
                                                handleChange(
                                                    truckloadCarriers[1],
                                                    "truckload_option"
                                                )
                                            }
                                        />
                                    )}

                                    {checkTruckLoadCarrier(
                                        truckloadCarriers[2]
                                    ) && (
                                        <RadioButton
                                            label="Flatbed"
                                            checked={
                                                state?.truckload_option ===
                                                truckloadCarriers[2]
                                            }
                                            onChange={() =>
                                                handleChange(
                                                    truckloadCarriers[2],
                                                    "truckload_option"
                                                )
                                            }
                                        />
                                    )}

                                    <TextField
                                        label="Label As"
                                        helpText="Enter a description for how you want the quote presented."
                                        value={state?.truckload_label_as}
                                        onChange={(val) =>
                                            handleChange(
                                                val,
                                                "truckload_label_as"
                                            )
                                        }
                                    />

                                    <TextField
                                        label="Truckload weight threshold (pounds)"
                                        helpText="When the weight of the cart is greater than this value then Truckload rate should be returned."
                                        maxLength={7}
                                        pattern="[0-9+.?(0-9){2}?]+$"
                                        value={state.truckload_weight_threshold}
                                        onChange={(val) => {
                                            if (!isNaN(val))
                                                handleChange(
                                                    val,
                                                    "truckload_weight_threshold"
                                                );
                                        }}
                                    />

                                    <Checkbox
                                        label="Quote LTL freight above the truckload weight threshold"
                                        checked={
                                            state.quote_ltl_above_threshold
                                        }
                                        onChange={(val) =>
                                            handleChange(
                                                val,
                                                "quote_ltl_above_threshold"
                                            )
                                        }
                                    />

                                    <TextField
                                        label="Truckload cubic volume threshold (inches)"
                                        helpText="When the cubic volume of the cart is greater than this value then Truckload rate should be returned."
                                        maxLength={7}
                                        pattern="[0-9+.?(0-9){2}?]+$"
                                        value={
                                            state?.truckload_cubic_volume_threshold
                                        }
                                        onChange={(val) => {
                                            if (!isNaN(val))
                                                handleChange(
                                                    val,
                                                    "truckload_cubic_volume_threshold"
                                                );
                                        }}
                                    />

                                    <Checkbox
                                        label="Quote LTL freight above the cubic volume threshold"
                                        checked={
                                            state?.quote_ltl_above_cubic_volume_threshold
                                        }
                                        onChange={(val) =>
                                            handleChange(
                                                val,
                                                "quote_ltl_above_cubic_volume_threshold"
                                            )
                                        }
                                    />
                                </FormLayout>
                            </Card>
                        </Layout.AnnotatedSection>
                    )}

                <DeliveryEstimateOptions {...props} />
                <CutOffTime {...props} />
                <LiftGate {...props} />
                <AppointmentDelivery {...props} />
            </>
        )
    );
}

export default memo(Settings);
