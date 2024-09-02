import Service from "./Service";

const ups = "UPS ",
    prefix = "shopify_wwex_",
    services = [
        {
            label: ups + "Ground",
            index: prefix + "GND",
            markup: prefix + "GND_mark",
        },
        {
            label: ups + "3 Day Select",
            index: prefix + "3DS",
            markup: prefix + "3DS_mark",
        },
        {
            label: ups + "2nd Day Air",
            index: prefix + "2DA",
            markup: prefix + "2DA_mark",
        },
        {
            label: ups + "2nd Day Air A.M.",
            index: prefix + "2DM",
            markup: prefix + "2DM_mark",
        },
        {
            label: ups + "Next Day Air Saver",
            index: prefix + "1DP",
            markup: prefix + "1DP_mark",
        },
        {
            label: ups + "Next Day Air",
            index: prefix + "1DA",
            markup: prefix + "1DA_mark",
        },
        {
            label: ups + "Next Day Air Early",
            index: prefix + "1DM",
            markup: prefix + "1DM_mark",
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
