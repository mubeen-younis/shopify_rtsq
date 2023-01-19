import { Navigation } from "@shopify/polaris";
import {
    BlogMajor,
    CircleDownMajor,
    AttachmentMajor,
    NoteMajor,
    PackageMajor,
    SettingsMajor,
    ShipmentMajor,
    UpdateInventoryMajor,
    InventoryMajor,
    DomainNewMajor,
    AddProductMajor,
    AppExtensionMinor,
} from "@shopify/polaris-icons";
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";

const Sidebar = (props) => {
    const [state, setstate] = useState("/plans");
    const { installedProviders, activePlan, enitureAppsSync } = useSelector(
        (state) => state.app
    );
    const shopifyRequestParams = new URLSearchParams(
        props?.shopifyParams
    ).toString();

    useEffect(() => {
        setstate(activePlan ? "/providers" : "/plans");
    }, [activePlan, installedProviders]);

    const makeNavLinks = useCallback(() => {
        let navLinks = [
            {
                label: "Plans",
                url: "/plans?" + shopifyRequestParams,
                icon: BlogMajor,
            },
            {
                label: "Providers",
                url: "/providers?" + shopifyRequestParams,
                icon: CircleDownMajor,
            },
            {
                label: "Warehouses",
                url: "/locations?" + shopifyRequestParams,
                icon: InventoryMajor,
            },
            {
                label: "Address Type Settings",
                url: "/rad?" + shopifyRequestParams,
                icon: UpdateInventoryMajor,
            },
            {
                label: "Box Sizes",
                url: "/box_sizes?" + shopifyRequestParams,
                icon: PackageMajor,
            },
            {
                label: "Pallets",
                url: "/pallets?" + shopifyRequestParams,
                icon: AppExtensionMinor,
            },

            {
                label: "Sync Products",
                url: "/sync_products",
                icon: AddProductMajor,
            },
            {
                label: "Import CSV",
                url: "/import_csv?" + shopifyRequestParams,
                icon: AttachmentMajor,
            },
            {
                label: "FreightDesk Online",
                url: "/fdo?" + shopifyRequestParams,
                icon: DomainNewMajor,
            },
            {
                label: "User Guide",
                url: "/user_guide?" + shopifyRequestParams,
                icon: NoteMajor,
            },
            {
                label: "Support",
                url: "/support?" + shopifyRequestParams,
                icon: SettingsMajor,
            },
        ];

        const smallProviderInstalled = installedProviders.some(
            (ip) => ip.type == 1 && ip.status == 1
        );

        const ltlProviderInstalled = installedProviders.some(
            (ip) => ip.type == 2 && ip.status == 1
        );

        if (!smallProviderInstalled) {
            navLinks = navLinks.filter((navLink) => {
                return navLink.label != "Box Sizes";
            });
        }

        if (!ltlProviderInstalled) {
            navLinks = navLinks.filter((navLink) => {
                return navLink.label != "Pallets";
            });
        }

        if (!enitureAppsSync) {
            navLinks = navLinks.filter((navLink) => {
                return navLink.label != "Sync Products";
            });
        }

        return navLinks.map((link) => ({
            url: link.url,
            label: link.label,
            icon: link.icon,
            selected: state === link.url,
            onClick: () => {
                setstate(link.url);
            },
        }));
    }, [enitureAppsSync, installedProviders, state]);

    return (
        <div className={"side_menu"}>
            <Navigation location={window.location.pathname}>
                <Navigation.Section
                    items={
                        activePlan
                            ? makeNavLinks()
                            : [
                                  {
                                      url: "/plans",
                                      label: "Plans",
                                      icon: BlogMajor,
                                      selected: state === "/plans",
                                      onClick() {
                                          setstate("/plans");
                                      },
                                  },
                              ]
                    }
                />
                {activePlan &&
                    installedProviders &&
                    installedProviders?.length > 0 && (
                        <Navigation.Section
                            title="Enabled Providers"
                            items={installedProviders
                                ?.filter((ip) => ip?.status === 1)
                                ?.map(({ slug, nickname, uuid }) => ({
                                    url:
                                        `/quote_settings/${slug}/${uuid}?` +
                                        shopifyRequestParams,
                                    label: nickname,
                                    icon: ShipmentMajor,
                                    selected:
                                        state ===
                                        `/quote_settings/${slug}/${uuid}`,
                                    onClick() {
                                        setstate(
                                            `/quote_settings/${slug}/${uuid}`
                                        );
                                    },
                                    key: `${nickname}`,
                                }))}
                        />
                    )}
            </Navigation>
        </div>
    );
};

export default Sidebar;
