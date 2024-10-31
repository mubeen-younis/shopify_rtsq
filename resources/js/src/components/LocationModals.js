import { Fragment } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Modal } from "@shopify/polaris";
import { toggleModalDisplay } from "../Actions/Locations";
import { deleteLocation } from "../Actions/Locations";
import ModalWrapper from "../utils/ModalComponent";

const LocationModals = () => {
    const dispatch = useDispatch();
    const { shopOrigin, alertMessageType, alertMessage, modal, locationId } =
        useSelector((state) => state.app);

    return (
        <Fragment>
            <ModalWrapper
                title="Warning"
                open={modal.open && modal.type === "DROPSHIP_DELETE"}
                primaryAction={{
                    content: "OK",
                    onAction: () => {
                        dispatch(deleteLocation(locationId, shopOrigin));
                    },
                    loading: alertMessageType === "loading",
                }}
                type="DROPSHIP_DELETE"
            >
                <Modal.Section>
                    <p className="locatio_modal_p">{alertMessage}</p>
                </Modal.Section>
            </ModalWrapper>

            <ModalWrapper
                title="Delete location"
                open={modal.open && modal.type === "CONFIRM_DELETE"}
                primaryAction={{
                    content: "Confirm",
                    onAction: () => {
                        dispatch(deleteLocation(locationId, shopOrigin));
                    },
                    loading: alertMessageType === "loading",
                }}
                secondaryActions={[
                    {
                        content: "Cancel",
                        onAction: () => dispatch(toggleModalDisplay(false, "")),
                    },
                ]}
                type="CONFIRM_DELETE"
            >
                <Modal.Section>
                    <h3>Please confirm to delete location?</h3>
                </Modal.Section>
            </ModalWrapper>
        </Fragment>
    );
};

export default LocationModals;
