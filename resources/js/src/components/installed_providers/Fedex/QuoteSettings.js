import { memo, useCallback, useEffect } from "react";
import {
    Layout,
    FormLayout,
    TextField,
    Checkbox,
    RadioButton,
    Card,
    Stack,
} from "@shopify/polaris";
import LiftGate from "./../../../components/LiftGate";
import HoldAtTerminal from "./../../../components/HoldAtTerminal";
import DESCRIPTIONS from "../../../Constants/descriptions";
import { nonNegaiveValue } from "../../../utils/helper";

const fedexSettings = {
    fedex_select_all: false,
    fedex_freight_economy: false,
    economy_label: "",
    fedex_freight_priority: false,
    priority_label: "",
    delivery_estimate_options: 1,
    order_cut_off_time: "",
    all_week_days_select: true,
    week_days: [1, 2, 3, 4, 5],
    fulfillment_offset_days: "",
    hold_at_terminal: false,
    hold_at_terminal_price: "",
    hold_at_terminal_label: "",
    fedex_freight_economy_htm: false,
    fedex_freight_economy_htm_label: false,
    fedex_freight_priority_htm: false,
    fedex_freight_priority_htm_label: false,
    account_discount: 1,
    incentive_discount_percentage: "",
};

function Settings({ state, setQuoteSettingsState, handleChange }) {
    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...fedexSettings,
            ...prevState,
        }));
    }, [setQuoteSettingsState]);

    const selectAllQuoteOptions = useCallback(
        (checked) => {
            handleChange(checked, "fedex_select_all");

            if (checked) {
                handleChange(true, "fedex_freight_economy");
                handleChange(true, "fedex_freight_priority");
            } else {
                handleChange(false, "fedex_freight_economy");
                handleChange(false, "fedex_freight_priority");
            }
        },
        [handleChange]
    );

    const toggleOptions = useCallback(
        (checked, field) => {
            if (checked && state[field] === true) {
                handleChange(checked, "fedex_select_all");
            } else {
                handleChange(false, "fedex_select_all");
            }
        },
        [handleChange, state]
    );

    const weekDaysMarkup = useCallback(
        () =>
            ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(
                (day, i) => (
                    <Checkbox
                        label={day}
                        checked={
                            (state.week_days &&
                                state?.week_days.includes(i + 1)) ||
                            false
                        }
                        onChange={(checked) => {
                            const wd = state?.week_days;
                            const dayIndex = wd.indexOf(i + 1);

                            if (dayIndex < 0 && checked) {
                                wd.push(i + 1);
                            }

                            if (dayIndex >= 0 && !checked) {
                                wd.splice(dayIndex, 1);
                            }

                            setQuoteSettingsState((prevState) => ({
                                ...prevState,
                                week_days: wd.sort(),
                                all_week_days_select:
                                    wd?.length === 5 ? true : false,
                            }));
                        }}
                    />
                )
            ),
        [setQuoteSettingsState, state.week_days]
    );

    const selectAllWeekDays = useCallback(
        (checked) => {
            handleChange(checked, "all_week_days_select");

            setQuoteSettingsState((prevState) => ({
                ...prevState,
                week_days: checked ? [1, 2, 3, 4, 5] : [],
            }));
        },
        [handleChange, setQuoteSettingsState]
    );

    return (
        <>
            <Layout.AnnotatedSection
                title="Quote service options"
                description={
                    <p>
                        <b>Label as - </b>
                        {DESCRIPTIONS.label_as}
                    </p>
                }
            >
                <Card.Section>
                    <FormLayout>
                        <Checkbox
                            label="Select all"
                            checked={state.fedex_select_all}
                            onChange={(checked) =>
                                selectAllQuoteOptions(checked)
                            }
                        />
                    </FormLayout>

                    <FormLayout>
                        <Checkbox
                            label="FedEx freight economy"
                            checked={state.fedex_freight_economy}
                            onChange={(checked) => {
                                handleChange(checked, "fedex_freight_economy");
                                toggleOptions(
                                    checked,
                                    "fedex_freight_priority"
                                );
                            }}
                        />
                        <div style={{ marginTop: "-12px", marginLeft: "2em" }}>
                            <TextField
                                label="Label as"
                                helpText='What the user sees during checkout, e.g. "Freight". If left blank will default
								to "FedEx Freight Economy".'
                                value={state.economy_label}
                                onChange={(val) =>
                                    handleChange(val, "economy_label")
                                }
                            />
                        </div>
                    </FormLayout>

                    <br />

                    <FormLayout>
                        <Checkbox
                            label="FedEx freight priority"
                            checked={state.fedex_freight_priority}
                            onChange={(checked) => {
                                handleChange(checked, "fedex_freight_priority");
                                toggleOptions(checked, "fedex_freight_economy");
                            }}
                        />
                        <div style={{ marginTop: "-12px", marginLeft: "2em" }}>
                            <TextField
                                label="Label as"
                                helpText='What the user sees during checkout, e.g. "Freight". If left blank will default
								to "FedEx Freight Priority".'
                                value={state.priority_label}
                                onChange={(val) =>
                                    handleChange(val, "priority_label")
                                }
                            />
                        </div>
                    </FormLayout>
                </Card.Section>
            </Layout.AnnotatedSection>

            <Layout.AnnotatedSection title="Delivery estimate options">
                <Card.Section>
                    <FormLayout>
                        <RadioButton
                            label="Don't display delivery estimates"
                            name="delivery_estimate_options"
                            id={1}
                            checked={state.delivery_estimate_options === 1}
                            onChange={(checked, val) =>
                                handleChange(val, "delivery_estimate_options")
                            }
                        />
                    </FormLayout>

                    <FormLayout>
                        <RadioButton
                            label="Display estimated number of days"
                            name="delivery_estimate_options"
                            id={2}
                            checked={state.delivery_estimate_options === 2}
                            onChange={(checked, val) =>
                                handleChange(val, "delivery_estimate_options")
                            }
                        />
                    </FormLayout>

                    <FormLayout>
                        <RadioButton
                            label="Display estimated delivery date"
                            name="delivery_estimate_options"
                            id={3}
                            checked={state.delivery_estimate_options === 3}
                            onChange={(checked, val) =>
                                handleChange(val, "delivery_estimate_options")
                            }
                        />
                    </FormLayout>
                </Card.Section>
            </Layout.AnnotatedSection>

            <Layout.AnnotatedSection title="Cut off time & ship date offset">
                <Card.Section>
                    <FormLayout>
                        <TextField
                            label="Order cut off time"
                            type="time"
                            helpText="Enter the cut off time (e.g. 2:00) for orders. Orders placed after this time will
							be quoted as shipping the next business day."
                            value={state.order_cut_off_time}
                            onChange={(val) =>
                                handleChange(val, "order_cut_off_time")
                            }
                        />
                    </FormLayout>
                    <br />
                    <FormLayout>
                        <TextField
                            label="Fulfillment offset days"
                            type="text"
                            helpText="The number of days the ship date needs to be moved to allow for the processing of
							the order."
                            placeholder="Fulfillment Offset days e.g. 2"
                            value={state.fulfillment_offset_days}
                            min={1}
                            max={8}
                            onChange={(val) => {
                                if (nonNegaiveValue(val))
                                    handleChange(
                                        val,
                                        "fulfillment_offset_days"
                                    );
                            }}
                        />

                        <Stack vertical>
                            <Stack.Item>
                                <label className="Polaris-Label__Text">
                                    What days do you ship orders?
                                </label>
                            </Stack.Item>
                            <Stack.Item>
                                <Stack>
                                    <Checkbox
                                        label="Select all"
                                        checked={state.all_week_days_select}
                                        onChange={(checked) =>
                                            selectAllWeekDays(checked)
                                        }
                                    />
                                    {weekDaysMarkup()}
                                </Stack>
                            </Stack.Item>
                        </Stack>
                    </FormLayout>
                </Card.Section>
            </Layout.AnnotatedSection>

            <LiftGate state={state} handleChange={handleChange} />

            <Layout.AnnotatedSection title="Hold at terminal">
                <Card.Section>
                    <FormLayout>
                        <Checkbox
                            label="FedEx freight economy"
                            checked={state.fedex_freight_economy_htm}
                            onChange={(checked) => {
                                handleChange(
                                    checked,
                                    "fedex_freight_economy_htm"
                                );
                            }}
                        />
                        <div
                            style={{
                                marginTop: "-12px",
                                marginLeft: "2em",
                            }}
                        >
                            <TextField
                                label="Label as"
                                helpText='What the user sees during checkout, e.g. "Freight". If left blank will default
								to "FedEx Freight Economy".'
                                value={state.fedex_freight_economy_htm_label}
                                disabled={!state.fedex_freight_economy_htm}
                                onChange={(val) =>
                                    handleChange(
                                        val,
                                        "fedex_freight_economy_htm_label"
                                    )
                                }
                            />
                        </div>

                        {/* <br /> */}

                        <Checkbox
                            label="FedEx freight priority"
                            checked={state.fedex_freight_priority_htm}
                            onChange={(checked) => {
                                handleChange(
                                    checked,
                                    "fedex_freight_priority_htm"
                                );
                            }}
                        />
                        <div
                            style={{
                                marginTop: "-12px",
                                marginLeft: "2em",
                            }}
                        >
                            <TextField
                                label="Label as"
                                helpText='What the user sees during checkout, e.g. "Freight". If left blank will default
								to "FedEx Freight Priority".'
                                value={state.fedex_freight_priority_htm_label}
                                disabled={!state.fedex_freight_priority_htm}
                                onChange={(val) =>
                                    handleChange(
                                        val,
                                        "fedex_freight_priority_htm_label"
                                    )
                                }
                            />
                        </div>
                        <div
                            style={{
                                // marginTop: "-12px",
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
                </Card.Section>
            </Layout.AnnotatedSection>
        </>
    );
}

export default memo(Settings);
