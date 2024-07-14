import { useEffect } from "react";
import {
    LegacyCard,
    FormLayout,
    Layout,
    LegacyStack,
    TextField,
} from "@shopify/polaris";
import GroundTransit from "./../../../components//GroundTransit";
import HazardousMaterial from "./../../../components//HazardousMaterial";
import Fedex from "./Services/Fedex";
import Purolator from "./Services/Purolator";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import { percentageValue } from "../../../utils/helper";

const initialSettings = {
        services: {
            fedex: {},
            purolator: {},
        },
        number_of_transit_days: "",
        ground_transit_time_restriction: 1,
        only_quote_ground_hazardous: false,
        ground_hazardous_material_fee: "",
        air_hazardous_material_fee: "",
        handling_fee: "",
    },
    services_description =
        // eslint-disable-next-line
        "The services selected will display in the cart if they are available for the origin destination addresses, \
         and if the Fedex Small Package Quotes API has been enabled for the corresponding shipping zone.";

const QuoteSettings = (props) => {
    const { state, setQuoteSettingsState, handleChange } = props;

    useEffect(() => {
        setQuoteSettingsState((prevState) => ({
            ...initialSettings,
            ...prevState,
        }));
    }, [setQuoteSettingsState]);

    return (
        <>
            <LegacyCard.Section>
                <FormLayout>
                    <LegacyStack vertical>
                        <h3>
                            <b>Carrier Services</b>
                        </h3>
                        <p>{services_description}</p>
                    </LegacyStack>

                    {/* Carrier Services */}
                    <LegacyStack distribution="fillEvenly" spacing="extraLoose">
                        <Fedex
                            state={state}
                            setQuoteSettingsState={setQuoteSettingsState}
                        />

                        <Purolator
                            state={state}
                            setQuoteSettingsState={setQuoteSettingsState}
                        />
                    </LegacyStack>
                </FormLayout>
            </LegacyCard.Section>

            <DeliveryEstimateOptions {...props} />
            <CutOffTime {...props} />
            <GroundTransit state={state} handleChange={handleChange} />
            <HazardousMaterial state={state} handleChange={handleChange} />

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
    );
};

export default QuoteSettings;
