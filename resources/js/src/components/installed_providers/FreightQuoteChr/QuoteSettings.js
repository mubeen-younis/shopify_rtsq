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
            </>
        )
    );
}

export default memo(Settings);
