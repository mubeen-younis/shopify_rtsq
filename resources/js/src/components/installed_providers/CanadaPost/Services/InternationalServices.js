import Service from "./Service";

const ups = "CANADA ",
    prefix = "canada_",
    services = [
        {
            label: "Expedited Parcel USA",
            index: prefix + "standard_to_canada",
            markup: prefix + "standard_to_canada_mark",
        },
        {
            label: "Priority Worldwide Envelope",
            index: prefix + "worldwide_expedited",
            markup: prefix + "worldwide_expedited_mark",
        },
        {
            label: "Priority Worldwide pak USA",
            index: prefix + "worldwide_saver",
            markup: prefix + "worldwide_saver_mark",
        },
        {
            label: "Priority Worldwide Parcel USA",
            index: prefix + "worldwide_express",
            markup: prefix + "worldwide_express_mar",
        },
        {
            label: "Small Packet USA Air",
            index: prefix + "worldwide_express_plus",
            markup: prefix + "worldwide_express_plus_mark",
        },
        {
            label: "Tracked Packet – USA",
            index: prefix + "worldwide_express_plus",
            markup: prefix + "worldwide_express_plus_mark",
        },
        {
            label: "Tracked Packet – USA (LVM)",
            index: prefix + "worldwide_express_plus",
            markup: prefix + "worldwide_express_plus_mark",
        },
        {
            label: "Xpresspost USA",
            index: prefix + "worldwide_express_plus",
            markup: prefix + "worldwide_express_plus_mark",
        },
    ];

const InternationalServices = ({ state, setQuoteSettingsState }) => (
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
