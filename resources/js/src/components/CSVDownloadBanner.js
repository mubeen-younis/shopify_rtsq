import { Banner, Page } from "@shopify/polaris";
import { downloadLatestCSV } from "../Actions/Actions";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

function CSVDownloadBanner() {
    const { shopOrigin, host, CSVDownloadLinkStatus } = useSelector(
        (state) => state.app
    );
    const dispatch = useDispatch();
    const downloadCSV = () => {
        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: false, loader: true },
        });
        dispatch(downloadLatestCSV(shopOrigin, host));
    };

    useEffect(() => {}, [
        CSVDownloadLinkStatus.status,
        CSVDownloadLinkStatus.loader,
    ]);
    return (
        <Page>
            <Banner
                title="The import CSV template has finished exporting."
                status="success"
                action={{
                    content: "Download",
                    onAction: () => {
                        downloadCSV();
                    },
                    loading: CSVDownloadLinkStatus?.loader || false,
                }}
            >
                <p>
                    Note! Download link will automatically disappear after 24
                    hours.
                </p>
            </Banner>
        </Page>
    );
}

export default CSVDownloadBanner;
