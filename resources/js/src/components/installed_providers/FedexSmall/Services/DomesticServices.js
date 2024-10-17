import Service from "./merge_Service";

const fedex = "FedEx ",
    services = [
        {
            label: fedex + "Home Delivery",
            index: "GROUND_HOME_DELIVERY",
            markup: "GROUND_HOME_DELIVERY_mark",
            labels_as: "GROUND_HOME_DELIVERY_label",
        },
        {
            label: fedex + "Date Certain Home Delivery",
            index: "HOME_DELIVERY_DATE_CERTAIN",
            markup: "HOME_DELIVERY_DATE_CERTAIN_mark",
            labels_as: "HOME_DELIVERY_DATE_CERTAIN_label",
        },
        {
            label: fedex + "Evening Home Delivery",
            index: "HOME_DELIVERY_EVENING",
            markup: "HOME_DELIVERY_EVENING_mark",
            labels_as: "HOME_DELIVERY_EVENING_label",
        },
        {
            label: fedex + "Appointment Home Delivery",
            index: "HOME_DELIVERY_APPOINTMENT",
            markup: "HOME_DELIVERY_APPOINTMENT_mark",
            labels_as: "HOME_DELIVERY_APPOINTMENT_label",
        },
        {
            label: fedex + "Ground",
            index: "FEDEX_GROUND",
            markup: "FEDEX_GROUND_mark",
            labels_as: "FEDEX_GROUND_label",
        },
        {
            label: fedex + "Express Saver",
            index: "FEDEX_EXPRESS_SAVER",
            markup: "FEDEX_EXPRESS_SAVER_mark",
            labels_as: "FEDEX_EXPRESS_SAVER_label",
            have_one_service: true,
        },
        {
            label: fedex + "2 Day",
            index: "FEDEX_2_DAY",
            markup: "FEDEX_2_DAY_mark",
            labels_as: "FEDEX_2_DAY_label",
            have_one_service: true,
        },
        {
            label: fedex + "2 Day AM",
            index: "FEDEX_2_DAY_AM",
            markup: "FEDEX_2_DAY_AM_mark",
            labels_as: "FEDEX_2_DAY_AM_label",
            have_one_service: true,
        },
        {
            label: fedex + "Standard Overnight",
            index: "STANDARD_OVERNIGHT",
            markup: "STANDARD_OVERNIGHT_mark",
            labels_as: "STANDARD_OVERNIGHT_label",
            have_one_service: true,
        },
        {
            label: fedex + "Priority Overnight",
            index: "PRIORITY_OVERNIGHT",
            markup: "PRIORITY_OVERNIGHT_mark",
            labels_as: "PRIORITY_OVERNIGHT_label",
            have_one_service: true,
        },
        {
            label: fedex + "First Overnight",
            index: "FIRST_OVERNIGHT",
            markup: "FIRST_OVERNIGHT_mark",
            labels_as: "FIRST_OVERNIGHT_label",
            have_one_service: true,
        },
        {
            label: fedex + "SmartPost",
            index: "SMART_POST",
            markup: "SMART_POST_mark",
            labels_as: "SMART_POST_label",
        },
    ];

const DomesticServices = ({ state, setQuoteSettingsState }) => (
    <Service
        state={state}
        setQuoteSettingsState={setQuoteSettingsState}
        service_type="Domestic"
        services={services}
        selectAll="domestic_select_all"
    />
);

export default DomesticServices;
