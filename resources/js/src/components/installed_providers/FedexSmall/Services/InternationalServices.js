import Service from "./merge_Service";

const fedex = "FedEx ",
    services = [
        {
            label: fedex + "International Distribution Freight",
            index: "INTERNATIONAL_DISTRIBUTION_FREIGHT",
            markup: "INTERNATIONAL_DISTRIBUTION_FREIGHT_INT_mark",
            labels_as: "INTERNATIONAL_DISTRIBUTION_FREIGHT_INT_label",
        },
        {
            label: fedex + "International Economy",
            index: "INTERNATIONAL_ECONOMY",
            markup: "INTERNATIONAL_ECONOMY_INT_mark",
            labels_as: "INTERNATIONAL_ECONOMY_INT_label",
        },
        {
            label: fedex + "International Economy Distribution",
            index: "INTERNATIONAL_ECONOMY_DISTRIBUTION",
            markup: "INTERNATIONAL_ECONOMY_DISTRIBUTION_INT_mark",
            labels_as: "INTERNATIONAL_ECONOMY_DISTRIBUTION_INT_label",
        },
        {
            label: fedex + "International Economy Freight",
            index: "INTERNATIONAL_ECONOMY_FREIGHT",
            markup: "INTERNATIONAL_ECONOMY_FREIGHT_INT_mark",
            labels_as: "INTERNATIONAL_ECONOMY_FREIGHT_INT_label",
        },
        {
            label: fedex + "International First",
            index: "INTERNATIONAL_FIRST",
            markup: "INTERNATIONAL_FIRST_INT_mark",
            labels_as: "INTERNATIONAL_FIRST_INT_label",
        },
        {
            label: fedex + "International Priority",
            index: "INTERNATIONAL_PRIORITY",
            markup: "INTERNATIONAL_PRIORITY_INT_mark",
            labels_as: "INTERNATIONAL_PRIORITY_INT_label",
        },
        {
            label: fedex + "International Priority Distribution",
            index: "INTERNATIONAL_PRIORITY_DISTRIBUTION",
            markup: "INTERNATIONAL_PRIORITY_DISTRIBUTION_INT_mark",
            labels_as: "INTERNATIONAL_PRIORITY_DISTRIBUTION_INT_label",
        },
        {
            label: fedex + "International Priority Freight",
            index: "INTERNATIONAL_PRIORITY_FREIGHT",
            markup: "INTERNATIONAL_PRIORITY_FREIGHT_INT_mark",
            labels_as: "INTERNATIONAL_PRIORITY_FREIGHT_INT_label",
        },
        {
            label: fedex + "Priority Overnight",
            index: "PRIORITY_OVERNIGHT",
            markup: "PRIORITY_OVERNIGHT_INT_mark",
            labels_as: "PRIORITY_OVERNIGHT_INT_label",
        },
        {
            label: fedex + "Standard Overnight",
            index: "STANDARD_OVERNIGHT",
            markup: "STANDARD_OVERNIGHT_INT_mark",
            labels_as: "STANDARD_OVERNIGHT_INT_label",
        },
        {
            label: fedex + "International Ground",
            index: "FEDEX_GROUND",
            markup: "FEDEX_GROUND_INT_mark",
            labels_as: "FEDEX_GROUND_INT_label",
        },
    ];

const InternationalServices = ({ state, setQuoteSettingsState }) => (
    <Service
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        selectAll="international_select_all"
        service_type="International"
        services={services}
    />
);

export default InternationalServices;
