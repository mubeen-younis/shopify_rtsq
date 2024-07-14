import { memo, useEffect, useState } from "react";
import {
    LegacyCard,
    FormLayout,
    Layout,
    Select,
    LegacyStack,
    TextField,
} from "@shopify/polaris";
import DomesticServices from "./Services/DomesticServices";
import InternationalServices from "./Services/InternationalServices";
import { percentageValue } from "../../../utils/helper";

export const markups = {
    FCM_mark: "",
    PME_mark: "",
    PM_mark: "",
    PMFR_mark: "",
    RG_mark: "",
    PMIE_INT_mark: "",
    PMI_INT_mark: "",
    PMIFRB_INT_mark: "",
    FCPIS_INT_mark: "",
};

const initialSettings = {
    services: {
        domestic: {},
        international: {},
    },
    markups,
    pricing_level: "retail",
    handling_fee: "",
};

function Settings(props) {
    const [loadState, setLoadState] = useState(false);
    const { state, setQuoteSettingsState, handleChange } = props;

    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...initialSettings,
            ...prevState,
        }));

        setLoadState(true);
    }, [setQuoteSettingsState]);

    return (
        loadState && (
            <>
                <Layout.AnnotatedSection title="Rate tier">
                    <LegacyCard.Section>
                        <FormLayout>
                            <Select
                                options={[
                                    { label: "Select rate tier", value: "" },
                                    {
                                        label: "Retail (at Post Office)",
                                        value: "retail",
                                    },
                                    {
                                        label: "Commercial Basic",
                                        value: "commercialBase",
                                    },
                                    {
                                        label: "Commercial Plus",
                                        value: "commercialPlus",
                                    },
                                ]}
                                label=""
                                value={state.pricing_level}
                                onChange={(val) =>
                                    handleChange(val, "pricing_level")
                                }
                            />
                        </FormLayout>
                    </LegacyCard.Section>
                </Layout.AnnotatedSection>
                <LegacyCard.Section>
                    <FormLayout>
                        <LegacyStack vertical>
                            <h3>
                                <b>USPS Services</b>
                            </h3>
                            <p>
                                The services selected will display in the cart
                                if they are available for the origin and
                                destination addresses, and if the USPS Small
                                Package Quotes API has been enabled for the
                                corresponding shipping zone.
                            </p>
                        </LegacyStack>

                        <LegacyStack distribution="equalSpacing">
                            <DomesticServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                            />
                            <InternationalServices
                                state={state}
                                setQuoteSettingsState={setQuoteSettingsState}
                            />
                        </LegacyStack>

                        <h4>
                            <i>
                                * Flat Rate services require the Standard Box
                                Sizes feature.{" "}
                            </i>
                        </h4>
                    </FormLayout>
                </LegacyCard.Section>

                <Layout.AnnotatedSection title="Other settings">
                    <LegacyCard.Section>
                        <FormLayout>
                            <TextField
                                label="Handling fee / markup"
                                helpText="Amount excluding tax. Enter an amount, e.g 3.75, or a percentage, e.g, 5%. Leave
							blank to disable."
                                type="text"
                                maxLength={5}
                                value={state.handling_fee}
                                onChange={(val) => {
                                    if (percentageValue(val))
                                        handleChange(val, "handling_fee");
                                }}
                            />
                        </FormLayout>
                    </LegacyCard.Section>
                </Layout.AnnotatedSection>
            </>
        )
    );
}
export default memo(Settings);
