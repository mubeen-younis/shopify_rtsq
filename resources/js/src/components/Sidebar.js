import { Navigation } from '@shopify/polaris';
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
} from '@shopify/polaris-icons';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

const Sidebar = () => {
  const [state, setstate] = useState('/plans');
  const { installedProviders, activePlan, enitureAppsSync } = useSelector(
    (state) => state.app
  );

  useEffect(() => {
    setstate(activePlan ? '/providers' : '/plans');
  }, [activePlan, installedProviders]);

  const makeNavLinks = useCallback(() => {
    let navLinks = [
      { label: 'Plans', url: '/plans', icon: BlogMajor },
      { label: 'Providers', url: '/providers', icon: CircleDownMajor },
      { label: 'Warehouses', url: '/locations', icon: InventoryMajor },
      {
        label: 'Address Type Settings',
        url: '/rad',
        icon: UpdateInventoryMajor,
      },
      { label: 'Box Sizes', url: '/box_sizes', icon: PackageMajor },
      { label: 'Pallets', url: '/pallets', icon: AppExtensionMinor },

      { label: 'Sync Products', url: '/sync_products', icon: AddProductMajor },
      { label: 'Import CSV', url: '/import_csv', icon: AttachmentMajor },
      { label: 'FreightDesk Online', url: '/fdo', icon: DomainNewMajor },
      { label: 'User Guide', url: '/user_guide', icon: NoteMajor },
      { label: 'Support', url: '/support', icon: SettingsMajor },
    ];

    const smallProviderInstalled = installedProviders.some(
      (ip) => ip.type == 1 && ip.status == 1
    );

    const ltlProviderInstalled = installedProviders.some(
      (ip) => ip.type == 2 && ip.status == 1
    );

    if (!smallProviderInstalled) {
      navLinks = navLinks.filter((navLink) => {
        return navLink.label != 'Box Sizes';
      });
    }

    if (!ltlProviderInstalled) {
      navLinks = navLinks.filter((navLink) => {
        return navLink.label != 'Pallets';
      });
    }

    if (!enitureAppsSync) {
      navLinks = navLinks.filter((navLink) => {
        return navLink.label != 'Sync Products';
      });
    }

    return navLinks.map((link) => ({
      url: link.url,
      label: link.label,
      icon: link.icon,
      selected: state === link.url,
      onClick: () => setstate(link.url),
    }));
  }, [enitureAppsSync, installedProviders, state]);

  return (
    <div className={'side_menu'}>
      <Navigation location={window.location.pathname}>
        <Navigation.Section
          items={
            activePlan
              ? makeNavLinks()
              : [
                  {
                    url: '/plans',
                    label: 'Plans',
                    icon: BlogMajor,
                    selected: state === '/plans',
                    onClick() {
                      setstate('/plans');
                    },
                  },
                ]
          }
        />
        {activePlan && installedProviders && installedProviders?.length > 0 && (
          <Navigation.Section
            title='Enabled Providers'
            items={installedProviders
              ?.filter((ip) => ip?.status === 1)
              ?.map(({ slug, nickname, uuid }) => ({
                url: `/quote_settings/${slug}/${uuid}`,
                label: nickname,
                icon: ShipmentMajor,
                selected: state === `/quote_settings/${slug}/${uuid}`,
                onClick() {
                  setstate(`/quote_settings/${slug}/${uuid}`);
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
