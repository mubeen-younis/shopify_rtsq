import { Banner, Page } from "@shopify/polaris";
import { closeCSVDownloadAlert, downloadLatestCSV } from "../Actions/Actions";
import React from "react";
import { useDispatch, useSelector } from "react-redux";

function CSVDownloadBanner() {
    const { shopOrigin, host } = useSelector((state) => state.app);
    const dispatch = useDispatch();
    const downloadCSV = () => {
        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: true, loader: true },
        });
        dispatch(downloadLatestCSV(shopOrigin, host));
    };

    const closeCSVDownloadAction = () => {
        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: true, loader: true },
        });
        dispatch(closeCSVDownloadAlert(shopOrigin));
    };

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
                }}
                loader={true}
                onDismiss={() => closeCSVDownloadAction()}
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
