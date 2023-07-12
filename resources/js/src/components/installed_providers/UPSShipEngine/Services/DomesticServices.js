import Service from "./Service";

const ups = "UPS ",
    prefix = "shopify_shipeng_ups_",
    services = [
        {
            label: ups + "Ground®",
            index: prefix + "ground",
            markup: prefix + "ground_mark",
        },
        {
            label: ups + "2nd Day Air®",
            index: prefix + "2nd_day_air",
            markup: prefix + "2nd_day_air_mark",
        },
        {
            label: ups + "Next Day Air Saver®",
            index: prefix + "next_day_air_saver",
            markup: prefix + "next_day_air_saver_mark",
        },
        {
            label: ups + "Next Day Air®",
            index: prefix + "next_day_air",
            markup: prefix + "next_day_air_mark",
        },
        {
            label: ups + "Standard®",
            index: prefix + "standard",
            markup: prefix + "standard_mark",
        },
        {
            label: ups + "Next Day Air® Early",
            index: prefix + "next_day_air_early_am",
            markup: prefix + "next_day_air_early_am_mark",
        },
        {
            label: ups + "2nd Day Air AM®",
            index: prefix + "2nd_day_air_am",
            markup: prefix + "2nd_day_air_am_mark",
        },
        {
            label: ups + "3 Day Select®",
            index: prefix + "3_day_select",
            markup: prefix + "3_day_select_mark",
        },
    ];

const DomesticServices = ({ state, setQuoteSettingsState }) => (
    <Service
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        service_type="Domestic"
        services={services}
        selectAll="domestic_select_all"
        selectAllText="Select all"
        showTitle={true}
    />
);

export default DomesticServices;
