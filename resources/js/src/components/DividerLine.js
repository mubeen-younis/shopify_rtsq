import React from "react";

function DividerLine() {
    return (
        <hr
            className="Polaris-Divider"
            style={{
                borderBlockStart:
                    "var(--p-border-width-1) solid var(--p-color-border)",
                marginInlineStart: "1.4em",
            }}
        ></hr>
    );
}

export default DividerLine;
