import { memo, useCallback, useEffect, useState } from "react";
import {
    Layout,
    FormLayout,
    TextField,
    Checkbox,
    LegacyCard,
    Select,
} from "@shopify/polaris";
import LiftGate from "./../../../components/LiftGate";
import { useSelector } from "react-redux";
import axios from "../../../index";
import DeliveryEstimateOptions from "../../DeliveryEstimateOptions";
import CutOffTime from "../../CutOffTime";

const randlSettings = {
    randl_select_all: false,
    randl_standard_service: false,
    randl_guaranteed_am: false,
    randl_guaranteed_pm: false,
    randl_hourly_window: false,
    delivery_estimate_options: 1,
    order_cut_off_time: "",
    all_week_days_select: true,
    week_days: [1, 2, 3, 4, 5],
    selected_pallet: "",
    max_weight_per_pallet: "",
    inside_delivery_as_option: false,
    hold_at_terminal: false,
    hold_at_terminal_price: "",

    randl_standard_service_htm: false,
    randl_standard_service_htm_label: "",

    randl_guaranteed_am_htm: false,
    randl_guaranteed_am_htm_label: "",

    randl_guaranteed_pm_htm: false,
    randl_guaranteed_pm_htm_label: "",

    randl_hourly_window_htm: false,
    randl_hourly_window_htm_label: "",
};

const style = {
    marginTop: "-12px",
    marginLeft: "2em",
};

function Settings({ state, setQuoteSettingsState, handleChange, id }) {
    const { shopOrigin } = useSelector((state) => state.app);
    const [palletOptions, setPalletOptions] = useState([
        { label: "No Pallet Selected", value: "" },
    ]);
    const getStorePallets = async () => {
        try {
            const { data } = await axios.get(
                `/get_pallets_randl?store_url=${shopOrigin}&uuid=${id}`
            );
            if (data?.data && data.data?.length && !data?.error) {
                setPalletOptions((current) => [...current, ...data.data]);
            }
        } catch (err) {}
    };

    useEffect(() => {
        getStorePallets();
        setQuoteSettingsState((prevState) => ({
            ...randlSettings,
            ...prevState,
        }));
    }, [setQuoteSettingsState]);

    const selectAllQuoteOptions = useCallback(
        (checked) => {
            handleChange(checked, "randl_select_all");

            if (checked) {
                handleChange(true, "randl_standard_service");
                handleChange(true, "randl_guaranteed_am");
                handleChange(true, "randl_guaranteed_pm");
                handleChange(true, "randl_hourly_window");
            } else {
                handleChange(false, "randl_standard_service");
                handleChange(false, "randl_guaranteed_am");
                handleChange(false, "randl_guaranteed_pm");
                handleChange(false, "randl_hourly_window");
            }
        },
        [handleChange]
    );

    const toggleOptions = useCallback(
        (checked, field) => {
            if (checked && state[field] === true) {
                handleChange(checked, "randl_select_all");
            } else {
                handleChange(false, "randl_select_all");
            }
        },
        [handleChange, state]
    );

    return (
        <>
            <Layout.AnnotatedSection
                title="Quote service options"
                description={<p></p>}
            >
                <LegacyCard.Section>
                    <FormLayout>
                        <Checkbox
                            label="Select all"
                            checked={state.randl_select_all}
                            onChange={(checked) =>
                                selectAllQuoteOptions(checked)
                            }
                        />
                    </FormLayout>

                    <FormLayout>
                        <Checkbox
                            label="Standard Service"
                            checked={state.randl_standard_service}
                            onChange={(checked) => {
                                handleChange(checked, "randl_standard_service");
                                toggleOptions(
                                    checked,
                                    "randl_standard_service"
                                );
                            }}
                        />
                    </FormLayout>

                    <FormLayout>
                        <Checkbox
                            label="Guaranteed PM"
                            checked={state.randl_guaranteed_pm}
                            onChange={(checked) => {
                                handleChange(checked, "randl_guaranteed_pm");
                                toggleOptions(checked, "randl_guaranteed_pm");
                            }}
                        />
                    </FormLayout>
                    <FormLayout>
                        <Checkbox
                            label="Guaranteed AM"
                            checked={state.randl_guaranteed_am}
                            onChange={(checked) => {
                                handleChange(checked, "randl_guaranteed_am");
                                toggleOptions(checked, "randl_guaranteed_am");
                            }}
                        />
                    </FormLayout>
                    <FormLayout>
                        <Checkbox
                            label="Guaranteed Hourly Window"
                            checked={state.randl_hourly_window}
                            onChange={(checked) => {
                                handleChange(checked, "randl_hourly_window");
                                toggleOptions(checked, "randl_hourly_window");
                            }}
                        />
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>

            <DeliveryEstimateOptions
                state={state}
                handleChange={handleChange}
            />

            <CutOffTime
                state={state}
                handleChange={handleChange}
                setQuoteSettingsState={setQuoteSettingsState}
            />

            <Layout.AnnotatedSection title="Pallet rates">
                <LegacyCard.Section>
                    <FormLayout>
                        <Select
                            label="I have pallet rates for the following pallet size"
                            helpText="Please verify your API credentials,if pallets are not listed."
                            options={palletOptions}
                            onChange={(val) =>
                                handleChange(val, "selected_pallet")
                            }
                            value={state.selected_pallet}
                        />
                    </FormLayout>
                    <br />
                    <FormLayout>
                        <TextField
                            label="Maximum weight per pallet"
                            type="text"
                            maxLength={5}
                            pattern="[0-9+.?(0-9){2}?]+$"
                            helpText="Enter in pounds the maximum weight that can be placed on the Pallet.."
                            value={state.max_weight_per_pallet}
                            onChange={(val) => {
                                if (!isNaN(val)) {
                                    handleChange(val, "max_weight_per_pallet");
                                }
                            }}
                        />
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>

            <LiftGate state={state} handleChange={handleChange} />
            <Layout.AnnotatedSection
                title="Inside delivery settings"
                description={
                    <>
                        <p>
                            <b>Offer inside delivey as an option</b> - When
                            checked, an additional option will be presented to
                            the shopper that will include the inside delivery
                            fee. The shopper will be able to choose between
                            options that exclude or include inside delivery.
                        </p>
                    </>
                }
            >
                <LegacyCard.Section>
                    <FormLayout>
                        <Checkbox
                            label="Offer inside delivery as an option"
                            checked={state.inside_delivery_as_option}
                            onChange={(checked) => {
                                handleChange(
                                    checked,
                                    "inside_delivery_as_option"
                                );
                            }}
                        />
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>
            <Layout.AnnotatedSection title="Hold at terminal">
                <LegacyCard.Section>
                    <FormLayout>
                        <Checkbox
                            label="Standard Service"
                            checked={state.randl_standard_service_htm}
                            onChange={(checked) => {
                                handleChange(
                                    checked,
                                    "randl_standard_service_htm"
                                );
                            }}
                        />
                        <div style={style}>
                            <TextField
                                label="Label as"
                                helpText='What the user sees during checkout, e.g. "Freight". If left blank will default
								to service name.'
                                value={state.randl_standard_service_htm_label}
                                disabled={!state.randl_standard_service_htm}
                                onChange={(val) =>
                                    handleChange(
                                        val,
                                        "randl_standard_service_htm_label"
                                    )
                                }
                            />
                        </div>

                        <Checkbox
                            label="Guaranteed PM"
                            checked={state.randl_guaranteed_pm_htm}
                            onChange={(checked) => {
                                handleChange(
                                    checked,
                                    "randl_guaranteed_pm_htm"
                                );
                            }}
                        />
                        <div style={style}>
                            <TextField
                                label="Label as"
                                helpText='What the user sees during checkout, e.g. "Freight". If left blank will default
								to service name.'
                                value={state.randl_guaranteed_pm_htm_label}
                                disabled={!state.randl_guaranteed_pm_htm}
                                onChange={(val) =>
                                    handleChange(
                                        val,
                                        "randl_guaranteed_pm_htm_label"
                                    )
                                }
                            />
                        </div>

                        <Checkbox
                            label="Guaranteed AM"
                            checked={state.randl_guaranteed_am_htm}
                            onChange={(checked) => {
                                handleChange(
                                    checked,
                                    "randl_guaranteed_am_htm"
                                );
                            }}
                        />
                        <div style={style}>
                            <TextField
                                label="Label as"
                                helpText='What the user sees during checkout, e.g. "Freight". If left blank will default
								to service name.'
                                value={state.randl_guaranteed_am_htm_label}
                                disabled={!state.randl_guaranteed_am_htm}
                                onChange={(val) =>
                                    handleChange(
                                        val,
                                        "randl_guaranteed_am_htm_label"
                                    )
                                }
                            />
                        </div>

                        <Checkbox
                            label="Guaranteed Hourly Window"
                            checked={state.randl_hourly_window_htm}
                            onChange={(checked) => {
                                handleChange(
                                    checked,
                                    "randl_hourly_window_htm"
                                );
                            }}
                        />
                        <div style={style}>
                            <TextField
                                label="Label as"
                                helpText='What the user sees during checkout, e.g. "Freight". If left blank will default
								to service name.'
                                value={state.randl_hourly_window_htm_label}
                                disabled={!state.randl_hourly_window_htm}
                                onChange={(val) =>
                                    handleChange(
                                        val,
                                        "randl_hourly_window_htm_label"
                                    )
                                }
                            />
                        </div>
                        <div
                            style={{
                                marginLeft: "2em",
                            }}
                        >
                            <TextField
                                label="Markup for hold at terminal option"
                                helpText="Adjust the price of the Hold At Terminal option. Enter an amount, e.g. 3.75, or a
						percentage, e.g. 5%. Leave blank to use the price returned by the carrier. "
                                maxLength={7}
                                pattern="[0-9+.?(0-9){4}?]+%?$"
                                value={state.hold_at_terminal_price}
                                onChange={(e) => {
                                    if (!isNaN(e) || e[e.length - 1] === "%")
                                        handleChange(
                                            e,
                                            "hold_at_terminal_price"
                                        );
                                }}
                            />
                        </div>
                    </FormLayout>
                </LegacyCard.Section>
            </Layout.AnnotatedSection>
        </>
    );
}

export default memo(Settings);
