import {
    Select,
    TextField,
    Layout,
    FormLayout,
} from "@shopify/polaris";
import SLUGS from "../Constants/constants";
import DESCRIPTIONS from "../Constants/descriptions";
import ServicesLevel from "./installed_providers/TQL/ServicesLevel";
import "./component.css";

const RatingMethod = ({
    slug,
    quoteSettingsState,
    setQuoteSettingsState,
    ratingText,
    toggleRatingText,
    handleStateChange,
}) => {
    const options = [
        { label: "Cheapest", value: "1" },
        { label: "Cheapest Options", value: "2" },
        { label: "Average Rate", value: "3" },
    ];

    return (

        ![
            SLUGS.FEDEX_SLUG,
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
            <>
                {slug === SLUGS.TQL_SLUG ? (
                    <ServicesLevel
                        state={quoteSettingsState}
                        setQuoteSettingsState={setQuoteSettingsState}
                        handleStateChange={handleStateChange}
                        quoteSettingsState={quoteSettingsState}
                    />
                ) : (

                    <Layout.AnnotatedSection
                        title="General"
                        description={
                            <>
                                {[
                                    SLUGS.GC_SLUG,
                                    SLUGS.FREIGHTQUOTE_SLUG,
                                    SLUGS.REDHAWK_SLUG,
                                    SLUGS.ECHO_SLUG,
                                    SLUGS.PRIORITY_SLUG,
                                    SLUGS.FREIGHTQUOTE_CHR_SLUG,
                                    SLUGS.UNISHIPPERS_LTL_SLUG,
                                    SLUGS.QUICKTRANSFER_SLUG,
                                ].includes(slug) && (
                                    <p>
                                        <b>Rating method</b> - {ratingText}
                                    </p>
                                )}

                                {[2, 3].includes(
                                    +quoteSettingsState.rating_method
                                ) &&
                                    [
                                        SLUGS.GC_SLUG,
                                        SLUGS.PRIORITY_SLUG,
                                        SLUGS.FREIGHTQUOTE_CHR_SLUG,
                                        SLUGS.UNISHIPPERS_LTL_SLUG,
                                        SLUGS.QUICKTRANSFER_SLUG,
                                    ].includes(slug) && (
                                        <p>
                                            <b>Number of options</b> -{" "}
                                            {DESCRIPTIONS.number_of_options}
                                        </p>
                                    )}

                                {(!quoteSettingsState.rating_method ||
                                    [1, 3].includes(
                                        +quoteSettingsState.rating_method
                                    )) && (
                                    <p>
                                        <b>Label as</b> -{" "}
                                        {DESCRIPTIONS.label_as}
                                    </p>
                                )}
                            </>
                        }
                    >
                            <FormLayout>
                                {[
                                    SLUGS.GC_SLUG,
                                    SLUGS.FREIGHTQUOTE_SLUG,
                                    SLUGS.REDHAWK_SLUG,
                                    SLUGS.ECHO_SLUG,
                                    SLUGS.PRIORITY_SLUG,
                                    SLUGS.FREIGHTQUOTE_CHR_SLUG,
                                    SLUGS.UNISHIPPERS_LTL_SLUG,
                                    SLUGS.QUICKTRANSFER_SLUG,
                                ].includes(slug) && (
                                    <>
                                        <Select
                                            label="Rating method"
                                            options={options}
                                            value={
                                                quoteSettingsState.rating_method
                                            }
                                            onChange={(option) => {
                                                setQuoteSettingsState(
                                                    (prevState) => ({
                                                        ...prevState,
                                                        rating_method: option,
                                                    })
                                                );

                                                toggleRatingText(option);
                                            }}
                                        />
                                        <br />
                                        {[2, 3].includes(
                                            +quoteSettingsState.rating_method
                                        ) && (
                                            <Select
                                                label="Number of options"
                                                options={Array.from(
                                                    { length: 10 },
                                                    (_, i) => (i + 1).toString()
                                                )}
                                                value={
                                                    quoteSettingsState.number_of_options
                                                }
                                                onChange={(option) =>
                                                    setQuoteSettingsState({
                                                        ...quoteSettingsState,
                                                        number_of_options:
                                                            option,
                                                    })
                                                }
                                            />
                                        )}
                                    </>
                                )}
                                {quoteSettingsState.rating_method !== "2" && (
                                    <div className="rating_method_div">
                                    <TextField
                                        label="Label as"
                                        value={quoteSettingsState.label_as}
                                        onChange={(e) =>
                                            handleStateChange(e, "label_as")
                                        }
                                        type="text"
                                        maxLength={50}
                                    />
                                    </div>
                                )}
                            </FormLayout>
                    </Layout.AnnotatedSection>
                )}
            </>
        )
    );
};

export default RatingMethod;
