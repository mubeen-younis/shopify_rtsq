import Service from "./Service";

const prefix = "canada_",
    services = [
        {
            label: "Regular Parcel",
            index: prefix + "regular_parcel",
            markup: prefix + "regular_parcel_mark",
        },
        {
            label: "Expedited Parcel",
            index: prefix + "expedited_parcel",
            markup: prefix + "expedited_parcel_mark",
        },
        {
            label: "Xpresspost",
            index: prefix + "xpresspost",
            markup: prefix + "xpresspost_mark",
        },
        {
            label: "Xpresspost Certified",
            index: prefix + "xpresspost_certified",
            markup: prefix + "xpresspost_certified_mark",
        },
        {
            label: "Priority",
            index: prefix + "priority",
            markup: prefix + "priority_mark",
        },
        {
            label: "Library Materials",
            index: prefix + "library_materials",
            markup: prefix + "library_materials_mark",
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
