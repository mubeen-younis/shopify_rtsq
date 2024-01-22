import { Banner, Page, ProgressBar } from "@shopify/polaris";
import { registerCarrierService } from "../Actions/Actions";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

function CSVDownloadBanner() {
    const { shopOrigin, CSVDownloadLinkStatus } = useSelector(
        (state) => state.app
    );
    const dispatch = useDispatch();
    const downloadCSV = () => {
        dispatch({
            type: "CSV_DOWNLOAD_LINK",
            payload: { status: false, loader: true },
        });
        dispatch(registerCarrierService(shopOrigin));
    };

    useEffect(() => {}, [
        CSVDownloadLinkStatus.status,
        CSVDownloadLinkStatus.loader,
    ]);
    return (
        <Page>
            (
            <Banner
                title="The import CSV template has finished exporting."
                status="success"
                action={{
                    content: "Download",
                    onAction: () => {
                        downloadCSV();
                    },
                    loading: CSVDownloadLinkStatus.loader,
                }}
            ></Banner>
            )
        </Page>
    );
}

export default CSVDownloadBanner;
