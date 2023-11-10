import Service from "./Service";

const ups = "FedEx ",
    prefix = "shopify_fedex_chr_",
    services = [
        {
            label: ups + "Ground Home Delivery",
            index: prefix + "ground_home_delivery",
            markup: prefix + "ground_home_delivery_mark",
        },
        {
            label: ups + "Ground",
            index: prefix + "ground",
            markup: prefix + "ground_mark",
        },
        {
            label: ups + "Express Saver",
            index: prefix + "express_saver",
            markup: prefix + "express_saver_mark",
        },
        {
            label: ups + "2 Day",
            index: prefix + "2_day",
            markup: prefix + "2_day_mark",
        },
        {
            label: ups + "2 Day AM",
            index: prefix + "2_day_am",
            markup: prefix + "2_day_am_mark",
        },
        {
            label: ups + "Standard Overnight",
            index: prefix + "standard_overnight",
            markup: prefix + "standard_overnight_mark",
        },
        {
            label: ups + "Priority Overnight",
            index: prefix + "priority_overnight",
            markup: prefix + "priority_overnight_mark",
        },
        {
            label: ups + "First Overnight",
            index: prefix + "first_overnight",
            markup: prefix + "first_overnight_mark",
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
