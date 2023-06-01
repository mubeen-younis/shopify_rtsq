import Service from "./Service";

const ups = "UPS ",
    prefix = "shopify_shipeng_ups_",
    services = [
        {
            label: ups + "Worldwide Express®",
            index: prefix + "worldwide_express",
            markup: prefix + "worldwide_express_mark",
        },
        {
            label: ups + "Worldwide Expedited®",
            index: prefix + "worldwide_expedited",
            markup: prefix + "worldwide_expedited_mark",
        },
        {
            label: ups + "Worldwide Saver®",
            index: prefix + "worldwide_saver",
            markup: prefix + "worldwide_saver_mark",
        },
        {
            label: ups + "Standard®",
            index: prefix + "standard_international",
            markup: prefix + "standard_international_mark",
        },
        {
            label: ups + "Ground® (International)",
            index: prefix + "ground_international",
            markup: prefix + "ground_international_mark",
        },
        {
            label: ups + "Worldwide Express Plus®",
            index: prefix + "worldwide_express_plus",
            markup: prefix + "worldwide_express_plus_mark",
        },
    ];

const InternationalServices = ({state, setQuoteSettingsState}) => (
    <Service
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        selectAll="international_select_all"
        service_type="International"
        services={services}
        selectAllText="Select all"
        showTitle={true}
    />
);

export default InternationalServices;
