import { useState, useCallback, useEffect } from "react";
import { Tabs, Page, LegacyCard } from "@shopify/polaris";
import QuoteSettings from "../components/QuoteSettings";
import Carriers from "../components/Carriers";
import slugs from "../Constants/constants";
import "@shopify/polaris/build/esm/styles.css";

function TabsLayout({ slug, id }) {
    const [selected, setSelected] = useState(0);

    const handleTabChange = useCallback(
        (selectedTabIndex) => setSelected(selectedTabIndex),
        []
    );

    useEffect(() => {
        setSelected(0);
    }, [slug]);

    const tabs = [
        slugs.GC_SLUG,
        slugs.TQL_SLUG,
        slugs.FREIGHTQUOTE_SLUG,
        slugs.REDHAWK_SLUG,
        slugs.ECHO_SLUG,
        slugs.PRIORITY_SLUG,
        slugs.FREIGHTQUOTE_CHR_SLUG,
        slugs.UNISHIPPERS_LTL_SLUG,
    ].includes(slug)
        ? [
              {
                  id: "quote-settinngs-1",
                  content: "Quote Settings",
                  accessibilityLabel: "Quote Settinngs",
                  panelID: "quote-settinngs-content-1",
              },
              {
                  id: "carriers-1",
                  content: "Carriers",
                  accessibilityLabel: "Quote Settinngs",
                  panelID: "carriers-content-1",
              },
          ]
        : [
              {
                  id: "connection-settinngs-1",
                  content: "Quote Settings",
                  accessibilityLabel: "Quote Settinngs",
                  panelID: "quote-settinngs-content-1",
              },
          ];

    return (
        <Page>
            <LegacyCard>
                <Tabs
                    tabs={tabs}
                    selected={selected}
                    onSelect={handleTabChange}
                >
                    <LegacyCard.Section>
                        {selected === 0 && (
                            <QuoteSettings slug={slug} id={id} />
                        )}
                        {selected === 1 && <Carriers slug={slug} id={id} />}
                    </LegacyCard.Section>
                </Tabs>
            </LegacyCard>
        </Page>
    );
}

export default TabsLayout;
