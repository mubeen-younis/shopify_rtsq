import { memo, Fragment, useState, useEffect } from "react";
import LiftGate from "./../../../components//LiftGate";
import DeliveryEstimateOptions from "./../../../components//DeliveryEstimateOptions";
import CutOffTime from "./../../../components//CutOffTime";
import {
    Card,
    FormLayout,
    Layout,
    RadioButton,
    TextField,
} from "@shopify/polaris";
import descriptions from "../../../Constants/descriptions";

const initialSettings = {
    truckload_option: 1,
    truckload_label_as: "",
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
    }, []);

    return (
        loadState && (
            <>
                <Layout.AnnotatedSection></Layout.AnnotatedSection>

                <Layout.AnnotatedSection title="Truckload settings">
                    <Card.Section>
                        <FormLayout>
                            <RadioButton
                                label="Van (Default)"
                                checked={state?.truckload_option === "Van"}
                                onChange={() =>
                                    handleChange("Van", "truckload_option")
                                }
                            />
                            <RadioButton
                                label="Refrigerated"
                                checked={state?.truckload_option === "Reefer"}
                                onChange={() =>
                                    handleChange("Reefer", "truckload_option")
                                }
                            />
                            <RadioButton
                                label="Flatbed"
                                checked={state?.truckload_option === "Flatbed"}
                                onChange={() =>
                                    handleChange("Flatbed", "truckload_option")
                                }
                            />

                            <TextField
                                label="Label As"
                                helpText="Enter a description for how you want the quote presented."
                                value={state?.truckload_label_as}
                                onChange={(val) =>
                                    handleChange(val, "truckload_label_as")
                                }
                            />
                        </FormLayout>
                    </Card.Section>
                </Layout.AnnotatedSection>

                <DeliveryEstimateOptions {...props} />
                <CutOffTime {...props} />
                <LiftGate {...props} />

                <Layout.AnnotatedSection
                    title="Handling fee / markup"
                    description={<p>{descriptions.handling_fee}</p>}
                >
                    <Card.Section>
                        <FormLayout>
                            <TextField
                                label="Handling fee / markup"
                                type="text"
                                maxLength={5}
                                helpText="Amount excluding tax. Enter an amount e.g 3.75, or a percentage, e.g, 5%.
									Leave blank to disable."
                                value={state.handling_fee}
                                onChange={(e) => {
                                    const re = /^-?\d*\.?\d{0,6}$/,
                                        isValid = e.match(re) !== null;

                                    if (isValid || e[e.length - 1] === "%")
                                        handleChange(e, "handling_fee");
                                }}
                            />
                        </FormLayout>
                    </Card.Section>
                </Layout.AnnotatedSection>
            </>
        )
    );
}

export default memo(Settings);
