import {
    Card,
    Filters,
    DataTable,
    Pagination,
    LegacyCard,
} from "@shopify/polaris";
import { useState, useCallback, useEffect } from "react";
import axios from "axios";
//import { useLocation } from "react-router-dom";

export default function AppLogs() {
    const [queryValue, setQueryValue] = useState("");
    const [sortOrderCreated] = useState("descend");
    const [filteredLogs, setFilteredLogs] = useState([]);
    const [pagination, setPagination] = useState({
        current: 1,
        next_page_url: null,
        prev_page_url: null,
        pageSize: 50,
        pageSizeOptions: ["20", "30", "50", "100"],
    });

    const store = "kdkdkkdd";

    // const location = useLocation();
    // const params = new URLSearchParams(location.search);
    // const store = params.get("shop");

    const handleFiltersQueryChange = useCallback((value) => {
        setQueryValue(value);
    }, []);

    const handleQueryValueRemove = useCallback(() => setQueryValue(""), []);

    const handleFiltersClearAll = useCallback(() => {
        handleQueryValueRemove();
    }, [handleQueryValueRemove]);

    const fetchLogs = async (url = "") => {
        try {
            if (url === "") {
                const params =
                    `search=` +
                    queryValue +
                    `&page=` +
                    pagination.current +
                    `&page_size=` +
                    pagination.pageSize +
                    `&sort_order=` +
                    sortOrderCreated;
                url = `/api_logs?` + params;
            }
            const { data } = await axios.get(url);
            updateTableState(data);
        } catch (err) {}
    };

    useEffect(() => {
        if (store && (queryValue === "" || queryValue.length > 3)) {
            fetchLogs();
        }
    }, [sortOrderCreated, queryValue, pagination.current, pagination.pageSize]);

    const removeHttp = (url) => {
        let httpUrl = url.replace(/^https?:\/\//, "");
        return "https://" + httpUrl;
    };

    const updateTableState = (data) => {
        const filteredData = [];
        const logdata = data?.data?.data ?? [];
        let createdAtStyle = { whiteSpace: "nowrap" };
        let messageStyle = {};
        logdata?.map((log) => {
            if (log?.level_name !== "INFO") {
                createdAtStyle.color = "red";
                messageStyle.color = "red";
            }

            let createdAt = (
                <span style={createdAtStyle}>{log.created_at}</span>
            );
            let message = <span style={messageStyle}>{log.message}</span>;
            const arr = [createdAt, message];
            filteredData.push(arr);
        });

        setFilteredLogs(filteredData);
        setPagination({
            ...pagination,
            next_page_url: data?.data?.next_page_url,
            prev_page_url: data?.data?.prev_page_url,
            total: data?.data?.total,
        });
    };

    const filters = [];

    const appliedFilters = [];

    const paginate = (
        <div style={{ display: "flex", justifyContent: "center" }}>
            <Pagination
                hasPrevious
                onPrevious={() => {
                    if (pagination.prev_page_url) {
                        fetchLogs(removeHttp(pagination.prev_page_url));
                    }
                }}
                hasNext
                onNext={() => {
                    if (pagination.next_page_url) {
                        fetchLogs(removeHttp(pagination.next_page_url));
                    }
                }}
            />
        </div>
    );

    const headings = ["Created At", "Message"];

    return (
        <div>
            <LegacyCard>
                <LegacyCard.Section>
                    <Filters
                        queryValue={queryValue}
                        filters={filters}
                        appliedFilters={appliedFilters}
                        onQueryChange={handleFiltersQueryChange}
                        onQueryClear={handleQueryValueRemove}
                        onClearAll={handleFiltersClearAll}
                    />
                </LegacyCard.Section>
                <LegacyCard.Section>
                    <DataTable
                        columnContentTypes={["text", "text"]}
                        headings={headings}
                        rows={filteredLogs}
                        footerContent={paginate}
                        hasZebraStripingOnData
                        increasedTableDensity
                    />
                </LegacyCard.Section>
            </LegacyCard>
        </div>
    );
}
