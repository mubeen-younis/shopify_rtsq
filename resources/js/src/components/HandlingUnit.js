import { Fragment } from "react";

import {
    Layout,
    Card,
    FormLayout,
    TextField,
    RadioButton,
} from "@shopify/polaris";
import DESCRIPTIONS from "../Constants/descriptions";
import SLUGS from "../Constants/constants";

const HandlingUnit = ({ quoteSettingsState, handleStateChange, slug }) => {
    return (
        ![
            SLUGS.FEDEX_SMALL,
            SLUGS.USPS_SLUG,
            SLUGS.TRINET_SLUG,
            SLUGS.UPSSMALL_SLUG,
            SLUGS.USPSSMALL_SLUG,
            SLUGS.CANADAPOSTSMALL_SLUG,
            SLUGS.TRINET_GQL_SLUG,
            SLUGS.UPSShipEngine_SLUG,
            SLUGS.FEDEX_CHR_SLUG,
            SLUGS.WWEXGROUPSMALL_SLUG,
        ].includes(slug) && (
            <Fragment>
                <Layout.AnnotatedSection title="Handling unit settings">
                    <Card.Section>
                        <FormLayout>
                            <TextField
                                label="Weight of handling unit"
                                type="text"
                                maxLength={5}
                                pattern="[0-9+.?(0-9){2}?]+$"
                                helpText="Enter in pounds the weight of your pallet, skid, crate or other type of
									handling units, Leave blank to disable. "
                                value={
                                    quoteSettingsState.weight_of_handling_unit
                                }
                                onChange={(e) => {
                                    if (!isNaN(e))
                                        handleStateChange(
                                            e,
                                            "weight_of_handling_unit"
                                        );
                                }}
                            />
                        </FormLayout>

                        <br />

                        <FormLayout>
                            <TextField
                                label="Maximum weight per handling unit"
                                type="text"
                                maxLength={5}
                                pattern="[0-9+.?(0-9){2}?]+$"
                                helpText="Enter in pounds the maximum weight that can be placed on the handling unit.
									Leave blank to disable."
                                value={
                                    quoteSettingsState.max_weight_per_handling_unit
                                }
                                onChange={(e) => {
                                    if (!isNaN(e))
                                        handleStateChange(
                                            e,
                                            "max_weight_per_handling_unit"
                                        );
                                }}
                            />
                        </FormLayout>
                    </Card.Section>
                </Layout.AnnotatedSection>

                <Layout.AnnotatedSection
                    title="Handling fee / markup"
                    description={<p>{DESCRIPTIONS.handling_fee}</p>}
                >
                    <Card.Section>
                        <FormLayout>
                            <TextField
                                label="Handling fee / markup"
                                type="text"
                                maxLength={5}
                                helpText="Amount excluding tax. Enter an amount e.g 3.75, or a percentage, e.g, 5%.
									Leave blank to disable."
                                value={quoteSettingsState.handling_fee}
                                onChange={(e) => {
                                    let re = /^-?\d*\.?\d{0,6}$/;
                                    var isValid = e.match(re) !== null;
                                    if (isValid || e[e.length - 1] === "%")
                                        handleStateChange(e, "handling_fee");
                                }}
                            />
                        </FormLayout>
                    </Card.Section>
                </Layout.AnnotatedSection>

                {/* Need to add carriers which will support weight threshold */}
                {[
                    SLUGS.RANDL_SLUG,
                    SLUGS.POLARIS_SLUG,
                    SLUGS.ABFFreight_SLUG,
                    SLUGS.SAIA_SLUG,
                    SLUGS.FEDEX_SLUG,
                    SLUGS.GC_SLUG,
                    SLUGS.CDN_SLUG,
                    SLUGS.ESTES_SLUG,
                    SLUGS.DAYLIGHT_SLUG,
                    SLUGS.TQL_SLUG,
                    SLUGS.FREIGHTQUOTE_SLUG,
                    SLUGS.REDHAWK_SLUG,
                    SLUGS.ECHO_SLUG,
                    SLUGS.PRIORITY_SLUG,
                    SLUGS.FREIGHTQUOTE_CHR_SLUG,
                    SLUGS.XPO_SLUG,
                    SLUGS.CENTRAL_TRANSPORT_SLUG,
                    SLUGS.ODFL_SLUG,
                    SLUGS.UNISHIPPERS_LTL_SLUG,
                    SLUGS.ROADRUNNER_SLUG,
                    SLUGS.QUICKTRANSFER_SLUG,
                ].includes(slug) && (
                    <Layout.AnnotatedSection title="Weight threshold (lbs)">
                        <Card.Section>
                            <FormLayout>
                                <TextField
                                    label="Weight threshold (lbs)"
                                    type="text"
                                    maxLength={5}
                                    helpText="When the total weight of the products in the shopping cart meet or exceed this value,
                                 LTL freight quotes will be included in the shipping options. Default weight threshold is 150 lbs."
                                    value={
                                        quoteSettingsState?.weight_threshold_limit
                                    }
                                    onChange={(e) => {
                                        if (!isNaN(e))
                                            handleStateChange(
                                                e,
                                                "weight_threshold_limit"
                                            );
                                    }}
                                />
                                <RadioButton
                                    label="Continue to display parcel rates when the weight threshold is met."
                                    checked={
                                        quoteSettingsState?.suppress_parcel ==
                                            1 ||
                                        quoteSettingsState?.suppress_parcel ===
                                            undefined
                                    }
                                    onChange={() => {
                                        handleStateChange(1, "suppress_parcel");
                                    }}
                                />
                                <RadioButton
                                    label="Suppress parcel rates when the weight threshold is met."
                                    checked={
                                        quoteSettingsState?.suppress_parcel == 2
                                    }
                                    onChange={() => {
                                        handleStateChange(2, "suppress_parcel");
                                    }}
                                />
                            </FormLayout>
                        </Card.Section>
                    </Layout.AnnotatedSection>
                )}
            </Fragment>
        )
    );
};

export default HandlingUnit;
