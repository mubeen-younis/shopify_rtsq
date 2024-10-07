import { SaveBar } from "@shopify/app-bridge-react";

function AppBridgeSaveBarComponent({
    handleSubmit,
    initialFormState,
    setFormState,
    loading = false,
    open = false,
    id = "my-save-bar",
    buttonTile = "Save",
}) {
    const handleDiscard = () => {
        setFormState(initialFormState);
    };
    return (
        <SaveBar open={open} id={id}>
            <button variant="primary" onClick={handleSubmit} loading={loading}>
                {buttonTile}
            </button>
            <button onClick={handleDiscard}></button>
        </SaveBar>
    );
}

export default AppBridgeSaveBarComponent;
