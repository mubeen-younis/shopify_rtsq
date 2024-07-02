import Service from "./Service";

const ups = "UPS ",
    prefix = "shopify_WWEX_",
    services = [
        {
            label: ups + "Ground",
            index: prefix + "Ground",
            markup: prefix + "Ground_mark",
        },
        {
            label: ups + "3 Day Select",
            index: prefix + "3_Day_Select",
            markup: prefix + "3_Day_Select_mark",
        },
        {
            label: ups + "2nd Day Air",
            index: prefix + "2nd_Day_Air",
            markup: prefix + "2nd_Day_Air_mark",
        },
        {
            label: ups + "2nd Day Air Early",
            index: prefix + "2nd_Day_Air_Early",
            markup: prefix + "2nd_Day_Air_Early_mark",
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
    ];

const DomesticServices = ({ state, setQuoteSettingsState }) => (
    <Service
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        service_type="domestic"
        services={services}
        selectAll="domestic_select_all"
        selectAllText="Select all"
        showTitle={true}
    />
);

export default DomesticServices;
