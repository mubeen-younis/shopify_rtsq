import Service from "./Service";

const ups = "CANADA ",
    prefix = "shopify_UPS_",
    services = [
        {
            label: "Regular Parcel",
            index: prefix + "Ground",
            markup: prefix + "Ground_mark",
        },
        {
            label: "Expedited Parcel",
            index: prefix + "2nd_Day_PM",
            markup: prefix + "2nd_Day_PM_mark",
        },
        {
            label: "Xpresspost",
            index: prefix + "2nd_Day_AM",
            markup: prefix + "2nd_Day_AM_mark",
        },
        {
            label: "Xpresspost Certified",
            index: prefix + "Next_Day_Air_Saver",
            markup: prefix + "Next_Day_Air_Saver_mark",
        },
        {
            label: "Priority",
            index: prefix + "Next_Day_Air",
            markup: prefix + "Next_Day_Air_mark",
        },
        {
            label: "Library Materials",
            index: prefix + "Next_Day_Early_AM",
            markup: prefix + "Next_Day_Early_AM_mark",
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
