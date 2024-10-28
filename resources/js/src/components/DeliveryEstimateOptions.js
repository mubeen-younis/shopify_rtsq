import { FormLayout, Layout, RadioButton } from "@shopify/polaris";
import React from "react";
import "./component.css"

const DeliveryEstimateOptions = ({ state, handleChange }) => {
    return (
        <Layout.AnnotatedSection title="Delivery estimate options">
                <FormLayout>
                    <div className="deo_div">
                    <RadioButton
                        label="Don't display delivery estimates"
                        name="delivery_estimate_options"
                        id={1}
                        checked={state?.delivery_estimate_options === 1}
                        onChange={(checked, val) => {
                            handleChange(val, "delivery_estimate_options");
                            handleChange("", "order_cut_off_time");
                            handleChange("", "fulfillment_offset_days");
                        }}
                    />
                    </div>
                </FormLayout>

                <FormLayout>

                    <RadioButton
                        label="Display estimated number of days"
                        name="delivery_estimate_options"
                        id={2}
                        checked={state?.delivery_estimate_options === 2}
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
                        checked={state?.delivery_estimate_options === 3}
                        onChange={(checked, val) =>
                            handleChange(val, "delivery_estimate_options")
                        }
                    />
                </FormLayout>
        </Layout.AnnotatedSection>
    );
};

export default DeliveryEstimateOptions;
