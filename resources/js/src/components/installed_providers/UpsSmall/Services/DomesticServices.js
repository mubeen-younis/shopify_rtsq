import Service from "./Service";

const ups = "UPS ",
    prefix = "shopify_UPS_",
    services = [
        {
            label: ups + "Ground",
            index: prefix + "Ground",
            markup: prefix + "Ground_mark",
        },
        {
            label: ups + "2nd Day Air",
            index: prefix + "2nd_Day_PM",
            markup: prefix + "2nd_Day_PM_mark",
        },
        {
            label: ups + "2nd Day Air A.M.",
            index: prefix + "2nd_Day_AM",
            markup: prefix + "2nd_Day_AM_mark",
        },
        {
            label: ups + "Next Day Air Saver",
            index: prefix + "Next_Day_Air_Saver",
            markup: prefix + "Next_Day_Air_Saver_mark",
        },
        {
            label: ups + "Next Day Air",
            index: prefix + "Next_Day_Air",
            markup: prefix + "Next_Day_Air_mark",
        },
        {
            label: ups + "Next Day Air Early",
            index: prefix + "Next_Day_Early_AM",
            markup: prefix + "Next_Day_Early_AM_mark",
        },
        {
            label: ups + "3 Day Select",
            index: prefix + "3_Day_Select",
            markup: prefix + "3_Day_Select_mark",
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
