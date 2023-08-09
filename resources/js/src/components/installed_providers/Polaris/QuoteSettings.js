import { memo, useCallback, useEffect, useState } from "react";
import {
    Layout,
    FormLayout,
    TextField,
    Checkbox,
    RadioButton,
    Card,
    Stack,
    Select,
} from "@shopify/polaris";
import LiftGate from "./../../../components/LiftGate";
import HoldAtTerminal from "./../../../components/HoldAtTerminal";
import { nonNegaiveValue } from "../../../utils/helper";
import { useSelector } from "react-redux";
import axios from "../../../index";


    return (
        <>
            <Layout.AnnotatedSection
                title="Quote service options"
                description={<p></p>}
            >
                <Card.Section>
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
                            disabled={state.delivery_estimate_options === 1}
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
                            disabled={state.delivery_estimate_options === 1}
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
                                        disabled={
                                            state.delivery_estimate_options ===
                                            1
                                        }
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

            <Layout.AnnotatedSection title="Pallet rates">
                <Card.Section>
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
                </Card.Section>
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
                <Card.Section>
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
                </Card.Section>
            </Layout.AnnotatedSection>
            <HoldAtTerminal state={state} handleChange={handleChange} />
        </>
    );
}

export default memo(Settings);
