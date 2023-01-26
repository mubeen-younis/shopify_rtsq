import Service from "./Service";

const ups = "CANADA ",
    prefix = "canada_",
    services = [
        {
            label: "Expedited Parcel USA",
            index: prefix + "expedited_parcel_usa",
            markup: prefix + "expedited_parcel_usa_mark",
        },
        {
            label: "Priority Worldwide Envelope",
            index: prefix + "priority_worldwide_envelope",
            markup: prefix + "priority_worldwide_envelope_mark",
        },
        {
            label: "Priority Worldwide pak USA",
            index: prefix + "priority_worldwide_pak_usa",
            markup: prefix + "priority_worldwide_pak_usa_mark",
        },
        {
            label: "Priority Worldwide Parcel USA",
            index: prefix + "priority_worldwide_parcel_usa",
            markup: prefix + "priority_worldwide_parcel_usa_mark",
        },
        {
            label: "Small Packet USA Air",
            index: prefix + "small_packet_usa_air",
            markup: prefix + "small_packet_usa_air_mark",
        },
        {
            label: "Tracked Packet – USA",
            index: prefix + "tracked_packet_usa",
            markup: prefix + "tracked_packet_usa_mark",
        },
        {
            label: "Tracked Packet – USA (LVM)",
            index: prefix + "tracked_packet_usa_lvm",
            markup: prefix + "tracked_packet_usa_lvm_mark",
        },
        {
            label: "Xpresspost USA",
            index: prefix + "xpresspost_usa",
            markup: prefix + "xpresspost_usa_mark",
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
