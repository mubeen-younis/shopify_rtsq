import Service from "./Service";

const ups = "UPS ",
    prefix = "shopify_wwex_",
    services = [
        {
            label: ups + "Standard",
            index: prefix + "03",
            markup: prefix + "03_mark",
        },
        {
            label: ups + "Worldwide Expedited",
            index: prefix + "05",
            markup: prefix + "05_mark",
        },
        {
            label: ups + "Worldwide Saver",
            index: prefix + "28",
            markup: prefix + "28_mark",
        },
        {
            label: ups + "Worldwide Express",
            index: prefix + "01",
            markup: prefix + "01_mark",
        },
        {
            label: ups + "Worldwide Express Plus",
            index: prefix + "21",
            markup: prefix + "21_mark",
        },
    ];

const InternationalServices = ({ state, setQuoteSettingsState }) => (
    <Service
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        service_type="International"
        selectAll="international_select_all"
        services={services}
        selectAllText="Select all"
        showTitle={true}
    />
);

export default InternationalServices;
