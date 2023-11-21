import Service from "./Service";

const ups = "FedEx ",
    prefix = "shopify_fedex_chr_",
    services = [
        {
            label: ups + "International Economy",
            index: prefix + "international_economy",
            markup: prefix + "international_economy_mark",
        },
        {
            label: ups + "International First",
            index: prefix + "international_first",
            markup: prefix + "international_first_mark",
        },
        {
            label: ups + "International Priority",
            index: prefix + "international_priority",
            markup: prefix + "international_priority_mark",
        },
        {
            label: ups + "International Priority Express",
            index: prefix + "international_priority_express",
            markup: prefix + "international_priority_express_mark",
        },

        {
            label: ups + "International Ground",
            index: prefix + "international_ground",
            markup: prefix + "international_ground_mark",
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
